/**
 * INFOVERSE — Development Demo User & Sample Workflow Seeder
 *
 * Uses environment variables ONLY (never hardcodes production passwords in source code).
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 *
 * Run via: npm run seed:users
 */
import { createClient } from "@supabase/supabase-js";
import * as fs from "node:fs";
import * as path from "node:path";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Configure .env.local first."
  );
  process.exit(1);
}

const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@infoverse.demo";
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const supportEmail = process.env.SEED_SUPPORT_EMAIL || "support@infoverse.demo";
const supportPassword = process.env.SEED_SUPPORT_PASSWORD;
const customerEmail = process.env.SEED_CUSTOMER_EMAIL || "customer@infoverse.demo";
const customerPassword = process.env.SEED_CUSTOMER_PASSWORD;

if (!adminPassword || !supportPassword || !customerPassword) {
  console.error(
    "Missing SEED_ADMIN_PASSWORD, SEED_SUPPORT_PASSWORD, or SEED_CUSTOMER_PASSWORD in environment."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function ensureUser(params: {
  email: string;
  password: string;
  fullName: string;
  mobile: string;
  role: "CUSTOMER" | "SUPPORT_AGENT" | "ADMIN";
}) {
  const { data: existingList } = await supabase.auth.admin.listUsers();
  const existing = existingList?.users?.find(
    (u) => u.email?.toLowerCase() === params.email.toLowerCase()
  );

  let userId = existing?.id;

  if (!userId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: params.email,
      password: params.password,
      email_confirm: true,
      user_metadata: {
        full_name: params.fullName,
        mobile: params.mobile,
        dpdp_consent: "true",
      },
    });
    if (error || !data.user) {
      throw new Error(`Failed creating ${params.email}: ${error?.message}`);
    }
    userId = data.user.id;
  }

  const { error: profileErr } = await supabase
    .from("profiles")
    .update({
      full_name: params.fullName,
      mobile: params.mobile,
      role: params.role,
      is_active: true,
    })
    .eq("id", userId);

  if (profileErr) {
    throw new Error(`Failed updating profile role for ${params.email}: ${profileErr.message}`);
  }

  console.log(`Seeded ${params.role}: ${params.email} (${userId})`);
  return userId;
}

async function main() {
  await ensureUser({
    email: adminEmail,
    password: adminPassword!,
    fullName: "Infoverse Demo Admin",
    mobile: "+919000000001",
    role: "ADMIN",
  });

  await ensureUser({
    email: supportEmail,
    password: supportPassword!,
    fullName: "Infoverse Support Agent",
    mobile: "+919000000002",
    role: "SUPPORT_AGENT",
  });

  const customerId = await ensureUser({
    email: customerEmail,
    password: customerPassword!,
    fullName: "Aarav Sharma (Demo Customer)",
    mobile: "+919000000003",
    role: "CUSTOMER",
  });

  // Seed sample demo customer records if none exist yet
  const { data: existingApps } = await supabase
    .from("policy_applications")
    .select("id")
    .eq("user_id", customerId)
    .limit(1);

  if (!existingApps || existingApps.length === 0) {
    const appId = crypto.randomUUID();
    const policyRecordId = crypto.randomUUID();

    await supabase.from("policy_applications").insert({
      id: appId,
      application_number: "APP-DEMO-2026-001",
      user_id: customerId,
      policy_id: "33333333-3333-4333-8333-333333333302",
      provider_id: "11111111-1111-4111-8111-111111111101",
      category_id: "22222222-2222-4222-8222-222222222201",
      status: "ISSUED",
      applicant_details: {
        fullName: "Aarav Sharma (Demo Customer)",
        city: "Bengaluru",
        members: 3,
      },
      category_specific_details: {
        planType: "Family Floater",
        preExistingConditions: "None declared (Demo)",
      },
      quoted_premium_inr: 16900,
      sum_insured_inr: 1000000,
      terms_accepted: true,
      terms_accepted_at: new Date().toISOString(),
      insurer_reference_number: "INS-DEMO-REF-901",
      is_demo: true,
      submitted_at: new Date().toISOString(),
      issued_at: new Date().toISOString(),
    });

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 340);
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 25);

    await supabase.from("user_policies").insert({
      id: policyRecordId,
      user_id: customerId,
      application_id: appId,
      policy_id: "33333333-3333-4333-8333-333333333302",
      provider_id: "11111111-1111-4111-8111-111111111101",
      category_id: "22222222-2222-4222-8222-222222222201",
      policy_number: "INFV-HLTH-DEMO-001",
      status: "ACTIVE",
      start_date: startDate.toISOString().slice(0, 10),
      expiry_date: expiryDate.toISOString().slice(0, 10),
      premium_inr: 16900,
      coverage_inr: 1000000,
      insurer_confirmation_ref: "INS-DEMO-REF-901",
      is_demo: true,
    });

    await supabase.from("renewals").insert({
      user_id: customerId,
      user_policy_id: policyRecordId,
      renewal_number: "REN-DEMO-2026-001",
      due_date: expiryDate.toISOString().slice(0, 10),
      renewal_premium_inr: 16900,
      status: "UPCOMING",
    });

    await supabase.from("payments").insert({
      user_id: customerId,
      application_id: appId,
      user_policy_id: policyRecordId,
      receipt_number: "RCPT-DEMO-2026-001",
      gateway: "DEMO_TEST",
      razorpay_order_id: "order_demo_seed_001",
      razorpay_payment_id: "pay_demo_seed_001",
      amount_inr: 16900,
      currency: "INR",
      status: "SUCCESSFUL",
      is_demo: true,
      paid_at: startDate.toISOString(),
    });

    console.log("Seeded demo policy, renewal, and payment for demo customer.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
