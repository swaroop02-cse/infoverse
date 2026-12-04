"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { QrCode, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { AlertBox } from "@/components/ui/feedback";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { recordAdminAuditLog } from "@/lib/admin/audit";
import { isValidUpiId } from "@/lib/payments/upi";
import type { UpiMerchantConfig, UserRole } from "@/types/database";

const ALL_UPI_APPS = ["Google Pay", "PhonePe", "Paytm", "BHIM UPI", "Amazon Pay UPI"];

export function UpiMerchantSettings({
  actorId,
  actorRole,
  initialConfig,
}: {
  actorId: string;
  actorRole: UserRole;
  initialConfig: UpiMerchantConfig;
}) {
  const router = useRouter();
  const [merchantUpiId, setMerchantUpiId] = React.useState(initialConfig.merchant_upi_id);
  const [merchantDisplayName, setMerchantDisplayName] = React.useState(
    initialConfig.merchant_display_name
  );
  const [merchantQrUrl, setMerchantQrUrl] = React.useState(initialConfig.merchant_qr_url ?? "");
  const [supportedApps, setSupportedApps] = React.useState<string[]>(
    initialConfig.supported_apps ?? ["Google Pay", "PhonePe", "Paytm", "BHIM UPI"]
  );
  const [instructions, setInstructions] = React.useState(initialConfig.payment_instructions);
  const [bankEnabled, setBankEnabled] = React.useState(initialConfig.bank_verification_enabled);
  const [bankProvider, setBankProvider] = React.useState(initialConfig.bank_api_provider ?? "");
  const [saving, setSaving] = React.useState(false);

  function toggleApp(app: string) {
    setSupportedApps((prev) =>
      prev.includes(app) ? prev.filter((a) => a !== app) : [...prev, app]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (actorRole !== "ADMIN") {
      toast.error("Only ADMIN can update merchant UPI configuration.");
      return;
    }
    if (!isValidUpiId(merchantUpiId)) {
      toast.error("Enter a valid UPI ID format (e.g. merchant@bank).");
      return;
    }

    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const isPlaceholder = merchantUpiId.trim().toLowerCase() === "configure-merchant@upi";

      const { error } = await supabase
        .from("upi_merchant_configs")
        .upsert({
          id: 1,
          merchant_upi_id: merchantUpiId.trim(),
          merchant_display_name: merchantDisplayName.trim(),
          merchant_qr_url: merchantQrUrl.trim() || null,
          supported_apps: supportedApps,
          payment_instructions: instructions.trim(),
          bank_verification_enabled: bankEnabled,
          bank_api_provider: bankProvider.trim() || null,
          is_placeholder: isPlaceholder,
          updated_by: actorId,
          updated_at: new Date().toISOString(),
        });

      if (error) throw new Error(error.message);

      await recordAdminAuditLog({
        actorId,
        actorRole,
        action: "UPI_MERCHANT_CONFIG_UPDATED",
        entityType: "upi_merchant_configs",
        entityId: "1",
        newState: {
          merchant_upi_id: merchantUpiId.trim(),
          is_placeholder: isPlaceholder,
          bank_verification_enabled: bankEnabled,
        },
      });

      toast.success("Merchant UPI configuration saved.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save merchant UPI config.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <QrCode className="h-5 w-5 text-[#9E0B22]" />
          Direct UPI Merchant Configuration
        </CardTitle>
        <CardDescription>
          Configure the merchant UPI ID, display name, supported apps, and bank verification settings stored in Supabase.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {initialConfig.is_placeholder && (
          <AlertBox variant="warning" title="Placeholder Merchant UPI Active">
            Replace <code className="font-mono">configure-merchant@upi</code> with your actual verified merchant UPI ID before accepting live customer payments.
          </AlertBox>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="merchant-upi-id">Merchant UPI ID</Label>
              <Input
                id="merchant-upi-id"
                className="mt-1 font-mono"
                value={merchantUpiId}
                onChange={(e) => setMerchantUpiId(e.target.value)}
                placeholder="merchant@bank"
                required
              />
            </div>
            <div>
              <Label htmlFor="merchant-display-name">Merchant Display Name</Label>
              <Input
                id="merchant-display-name"
                className="mt-1"
                value={merchantDisplayName}
                onChange={(e) => setMerchantDisplayName(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="merchant-qr-url">Static Merchant QR Image URL (Optional Fallback)</Label>
            <Input
              id="merchant-qr-url"
              className="mt-1"
              value={merchantQrUrl}
              onChange={(e) => setMerchantQrUrl(e.target.value)}
              placeholder="https://... (Dynamic QR is generated automatically per transaction)"
            />
          </div>

          <div className="space-y-2">
            <Label>Supported UPI Applications</Label>
            <div className="flex flex-wrap gap-2">
              {ALL_UPI_APPS.map((app) => {
                const active = supportedApps.includes(app);
                return (
                  <button
                    key={app}
                    type="button"
                    onClick={() => toggleApp(app)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      active
                        ? "border-[#9E0B22] bg-blue-50 text-[#9E0B22] dark:bg-blue-950/40 dark:text-blue-300"
                        : "border-[#EFE6E2] text-slate-500 dark:border-slate-800"
                    }`}
                  >
                    {app}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <Label htmlFor="payment-instructions">Customer Payment Instructions</Label>
            <Textarea
              id="payment-instructions"
              rows={3}
              className="mt-1"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-[#EFE6E2] p-4 space-y-3 dark:border-slate-800">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={bankEnabled}
                onChange={(e) => setBankEnabled(e.target.checked)}
              />
              Enable Bank-Provided Merchant UPI Verification API (Requires Edge Function secrets)
            </label>
            <div>
              <Label htmlFor="bank-provider" className="text-xs">
                Bank / NPCI Merchant API Provider Name (Never store API keys here)
              </Label>
              <Input
                id="bank-provider"
                className="mt-1"
                value={bankProvider}
                onChange={(e) => setBankProvider(e.target.value)}
                placeholder="e.g. HDFC Merchant UPI / ICICI Collect API (secrets go in Supabase Edge Function Secrets)"
              />
            </div>
          </div>

          <Button type="submit" disabled={saving || actorRole !== "ADMIN"}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Merchant UPI Configuration"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
