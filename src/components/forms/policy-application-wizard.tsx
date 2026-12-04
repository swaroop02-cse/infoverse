"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { AlertBox } from "@/components/ui/feedback";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { invokeEdgeFunction } from "@/lib/supabase/functions";
import { DirectUpiCheckout, type DirectUpiOrderPayload } from "@/components/payments/direct-upi-checkout";
import { formatInr, formatInrCompact } from "@/lib/utils";
import type { InsurancePolicy, Profile } from "@/types/database";

export function PolicyApplicationWizard({
  policies,
  profile,
  initialPolicyId,
}: {
  policies: InsurancePolicy[];
  profile: Profile;
  initialPolicyId?: string;
}) {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [selectedPolicyId, setSelectedPolicyId] = React.useState(
    initialPolicyId && policies.some((p) => p.id === initialPolicyId)
      ? initialPolicyId
      : policies[0]?.id ?? ""
  );

  // Step 2: Applicant details
  const [fullName, setFullName] = React.useState(profile.full_name || "");
  const [mobile, setMobile] = React.useState(profile.mobile || "");
  const [city, setCity] = React.useState(profile.city || "Bengaluru");
  const [dob, setDob] = React.useState(profile.date_of_birth || "1993-05-14");
  const [nomineeName, setNomineeName] = React.useState("");
  const [nomineeRelation, setNomineeRelation] = React.useState("Spouse");

  // Step 3: Category-specific details
  const [categoryFieldA, setCategoryFieldA] = React.useState("");
  const [categoryFieldB, setCategoryFieldB] = React.useState("");
  const [selectedAddons, setSelectedAddons] = React.useState<string[]>([]);

  // Step 5: Confirmation
  const [termsAccepted, setTermsAccepted] = React.useState(false);

  // Step 7-10: Payment & Edge Function result
  const [submitting, setSubmitting] = React.useState(false);
  const [applicationRecord, setApplicationRecord] = React.useState<{
    id: string;
    application_number: string;
  } | null>(null);
  const [paymentOrder, setPaymentOrder] = React.useState<
    (DirectUpiOrderPayload & { notice: string }) | null
  >(null);
  const [completed, setCompleted] = React.useState(false);

  const selectedPolicy = policies.find((p) => p.id === selectedPolicyId);

  function toggleAddon(addon: string) {
    setSelectedAddons((prev) =>
      prev.includes(addon) ? prev.filter((a) => a !== addon) : [...prev, addon]
    );
  }

  async function handleConfirmApplication() {
    if (!selectedPolicy) return;
    if (!termsAccepted) {
      toast.error("Please accept the policy terms, exclusions, and demo disclosure.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const appNumber = `APP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      const { data: createdApp, error: appErr } = await supabase
        .from("policy_applications")
        .insert({
          application_number: appNumber,
          user_id: profile.id,
          policy_id: selectedPolicy.id,
          provider_id: selectedPolicy.provider_id,
          category_id: selectedPolicy.category_id,
          status: "SUBMITTED",
          applicant_details: {
            fullName,
            email: profile.email,
            mobile,
            city,
            dob,
            nomineeName,
            nomineeRelation,
          },
          category_specific_details: {
            primaryDetail: categoryFieldA,
            secondaryDetail: categoryFieldB,
          },
          selected_addons: selectedAddons,
          quoted_premium_inr: selectedPolicy.annual_premium_inr,
          sum_insured_inr: selectedPolicy.sum_insured_inr,
          terms_accepted: true,
          terms_accepted_at: new Date().toISOString(),
          is_demo: selectedPolicy.is_demo,
          submitted_at: new Date().toISOString(),
        })
        .select("id, application_number")
        .single();

      if (appErr || !createdApp) {
        throw new Error(appErr?.message ?? "Failed to create policy application.");
      }

      setApplicationRecord(createdApp);

      // Step 7: Create Direct UPI Payment Order via trusted Supabase Edge Function
      const { data: orderData, error: fnErr } = await invokeEdgeFunction<
        DirectUpiOrderPayload & { notice: string }
      >("payment-create-order", { applicationId: createdApp.id });

      if (fnErr || !orderData?.payment) {
        throw new Error(
          fnErr ||
            "Payment Edge Function error. Ensure Supabase Edge Functions are deployed (payment-create-order)."
        );
      }

      setPaymentOrder(orderData);
      setStep(5);
      toast.success(`Application ${createdApp.application_number} submitted. Ready for Direct UPI payment.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitUtr(payload: {
    paymentId: string;
    utrNumber: string;
    upiApp: string;
    payerUpiId?: string;
    receiptDocumentId?: string;
  }) {
    setSubmitting(true);
    try {
      const { error } = await invokeEdgeFunction("payment-verify", {
        action: "submit_utr",
        ...payload,
      });
      if (error) {
        throw new Error(error);
      }
      setCompleted(true);
      setStep(6);
      toast.success("UTR submitted. Payment status is now Verification Pending.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit UTR.");
    } finally {
      setSubmitting(false);
    }
  }

  if (policies.length === 0) {
    return (
      <AlertBox variant="warning" title="No Published Policies Found">
        Publish at least one policy in Supabase (`supabase/seed.sql`) before creating an application.
      </AlertBox>
    );
  }

  const categorySlug = selectedPolicy?.category?.slug ?? "health";

  return (
    <div className="space-y-6">
      {/* Stepper Indicator */}
      <div className="flex flex-wrap gap-2">
        {[
          "1. Select Product",
          "2. Applicant Details",
          "3. Risk & Add-ons",
          "4. Review & Terms",
          "5. Payment",
          "6. Awaiting Insurer",
        ].map((label, idx) => (
          <div
            key={label}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              step === idx + 1
                ? "bg-[#1746A2] text-white"
                : step > idx + 1
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "bg-white border border-[#dbe4f8] text-slate-500 dark:bg-[#111b33] dark:border-slate-800"
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Select Insurance Product</CardTitle>
            <CardDescription>
              Choose a policy from the Supabase catalog to apply for.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="app-policy">Insurance Plan</Label>
              <SelectNative
                id="app-policy"
                className="mt-1.5"
                value={selectedPolicyId}
                onChange={(e) => setSelectedPolicyId(e.target.value)}
              >
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatInr(p.annual_premium_inr)}/{p.payment_frequency} (Cover {formatInrCompact(p.sum_insured_inr)})
                  </option>
                ))}
              </SelectNative>
            </div>

            {selectedPolicy && (
              <div className="rounded-xl border border-[#dbe4f8] bg-[#F5F8FF] p-4 space-y-2 text-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">{selectedPolicy.name}</span>
                  {selectedPolicy.is_demo && <DemoDataBadge label="DEMO DATA" />}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {selectedPolicy.description}
                </p>
                <p className="text-xs">
                  <strong>Provider:</strong> {selectedPolicy.provider?.name} •{" "}
                  <strong>Duration:</strong> {selectedPolicy.duration_months} month(s)
                </p>
              </div>
            )}

            <Button type="button" onClick={() => setStep(2)}>
              Continue to Applicant Details
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Enter Applicant &amp; Nominee Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Full Legal Name</Label>
                <Input className="mt-1.5" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div>
                <Label>Mobile Number</Label>
                <Input className="mt-1.5" value={mobile} onChange={(e) => setMobile(e.target.value)} required />
              </div>
              <div>
                <Label>Date of Birth</Label>
                <Input type="date" className="mt-1.5" value={dob} onChange={(e) => setDob(e.target.value)} />
              </div>
              <div>
                <Label>City</Label>
                <Input className="mt-1.5" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <Label>Nominee Name</Label>
                <Input
                  className="mt-1.5"
                  placeholder="Nominee full name"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                />
              </div>
              <div>
                <Label>Nominee Relationship</Label>
                <SelectNative
                  className="mt-1.5"
                  value={nomineeRelation}
                  onChange={(e) => setNomineeRelation(e.target.value)}
                >
                  <option value="Spouse">Spouse</option>
                  <option value="Parent">Parent</option>
                  <option value="Child">Child</option>
                  <option value="Sibling">Sibling</option>
                </SelectNative>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button type="button" onClick={() => setStep(3)}>
                Continue to Risk Details <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Category-Specific Underwriting Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>
                {categorySlug === "car" || categorySlug === "bike"
                  ? "Vehicle Registration Number & Model"
                  : categorySlug === "travel"
                  ? "Passport Number & Destination Country"
                  : categorySlug === "home"
                  ? "Property Address & Construction Type"
                  : categorySlug === "business"
                  ? "Company Registered Name & GSTIN"
                  : "Insured Members / Pre-existing Declarations"}
              </Label>
              <Input
                className="mt-1.5"
                placeholder="Enter required category disclosure..."
                value={categoryFieldA}
                onChange={(e) => setCategoryFieldA(e.target.value)}
              />
            </div>

            <div>
              <Label>Additional Disclosure Notes</Label>
              <Textarea
                className="mt-1.5"
                placeholder="Any prior claims, medical history, or policy schedule preferences..."
                value={categoryFieldB}
                onChange={(e) => setCategoryFieldB(e.target.value)}
              />
            </div>

            {selectedPolicy && selectedPolicy.addons_available.length > 0 && (
              <div className="space-y-2">
                <Label>Optional Add-ons / Riders</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedPolicy.addons_available.map((addon) => (
                    <label
                      key={addon}
                      className="flex items-center gap-2 rounded-lg border border-[#dbe4f8] px-3 py-1.5 text-xs cursor-pointer dark:border-slate-800"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAddons.includes(addon)}
                        onChange={() => toggleAddon(addon)}
                      />
                      {addon}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button type="button" onClick={() => setStep(4)}>
                Review Eligibility &amp; Terms <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && selectedPolicy && (
        <Card>
          <CardHeader>
            <CardTitle>Steps 4–6: Review Eligibility, Benefits, Exclusions &amp; Confirm</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-xl bg-[#F5F8FF] p-4 space-y-2 dark:bg-slate-900">
              <p><strong>Selected Plan:</strong> {selectedPolicy.name}</p>
              <p><strong>Quoted Premium:</strong> {formatInr(selectedPolicy.annual_premium_inr)} ({selectedPolicy.payment_frequency})</p>
              <p><strong>Sum Insured:</strong> {formatInrCompact(selectedPolicy.sum_insured_inr)}</p>
              <p><strong>Eligibility:</strong> {selectedPolicy.eligibility_summary}</p>
              <p><strong>Waiting Periods:</strong> {selectedPolicy.waiting_period_text}</p>
              <p><strong>Important Terms:</strong> {selectedPolicy.important_terms}</p>
            </div>

            <AlertBox variant="warning" title="Important Issuance Rule">
              Completing payment records your application payment and sends it to{" "}
              <strong>Awaiting Insurer</strong>. Your policy is set to <strong>Active</strong>{" "}
              only after verified insurer processing and issuance confirmation.
            </AlertBox>

            <label className="flex items-start gap-2.5 rounded-xl border border-[#dbe4f8] p-3 text-xs cursor-pointer dark:border-slate-800">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm the entered details are accurate, I have read the policy benefits, waiting periods, exclusions, and understand this is subject to insurer underwriting acceptance.
              </span>
            </label>

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(3)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button type="button" onClick={handleConfirmApplication} disabled={submitting}>
                {submitting ? "Creating Order..." : "Confirm Application & Proceed to Payment"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 5 && paymentOrder && applicationRecord && (
        <Card className="border-[#2563EB]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#2563EB]" />
              Steps 7–8: Direct UPI Payment &amp; UTR Submission
            </CardTitle>
            <CardDescription>
              Application {applicationRecord.application_number} • Payment{" "}
              {paymentOrder.payment.payment_code || paymentOrder.payment.receipt_number}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <DirectUpiCheckout
              order={paymentOrder}
              referenceLabel={`Application ${applicationRecord.application_number}`}
              submitting={submitting}
              onSubmitUtr={handleSubmitUtr}
            />
          </CardContent>
        </Card>
      )}

      {step === 6 && completed && applicationRecord && (
        <Card className="border-emerald-300 dark:border-emerald-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
              Steps 9–10: UTR Submitted — Verification Pending
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>
              Application <strong>{applicationRecord.application_number}</strong> has recorded your UTR for payment{" "}
              <strong>{paymentOrder?.payment.payment_code || paymentOrder?.payment.receipt_number}</strong>. Payment status is{" "}
              <strong>Verification Pending</strong> until verified by Admin or bank API.
            </p>
            <AlertBox variant="warning" title="Verification &amp; Insurer Issuance Pending">
              <ShieldAlert className="h-4 w-4 inline mr-1" />
              Your policy is not active yet. Once payment is verified and the insurer issues confirmation, your policy will move to{" "}
              <strong>Active</strong>.
            </AlertBox>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => router.push("/dashboard/applications")}>
                View My Applications
              </Button>
              <Button variant="outline" onClick={() => router.push("/dashboard/policies")}>
                View My Policies
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
