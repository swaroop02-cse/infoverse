export type UserRole = "CUSTOMER" | "SUPPORT_AGENT" | "ADMIN";

export type ProviderIntegrationStatus = "MANUAL" | "SANDBOX" | "LIVE_API" | "DISABLED";

export type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "DOCUMENTS_PENDING"
  | "KYC_PENDING"
  | "UNDER_REVIEW"
  | "ADDITIONAL_INFO_REQUIRED"
  | "APPROVED"
  | "PAYMENT_PENDING"
  | "PAYMENT_SUCCESSFUL"
  | "PAYMENT_COMPLETED"
  | "AWAITING_INSURER"
  | "ISSUED"
  | "POLICY_ISSUED"
  | "REJECTED"
  | "CANCELLED";

export type UserPolicyStatus =
  | "APPLICATION_PENDING"
  | "PAYMENT_PENDING"
  | "UNDER_REVIEW"
  | "AWAITING_PROVIDER"
  | "ACTIVE"
  | "EXPIRED"
  | "CANCELLED";

export type PaymentStatus =
  | "INITIATED"
  | "AWAITING_PAYMENT"
  | "VERIFICATION_PENDING"
  | "VERIFIED"
  | "REJECTED"
  | "CREATED"
  | "PENDING"
  | "SUCCESSFUL"
  | "FAILED"
  | "REFUNDED";

export type ClaimStatus =
  | "SUBMITTED"
  | "DOCUMENT_VERIFICATION"
  | "UNDER_REVIEW"
  | "DOCUMENTS_REQUIRED"
  | "ADDITIONAL_INFO_REQUIRED"
  | "INSURER_PROCESSING"
  | "FORWARDED_TO_INSURER"
  | "APPROVED"
  | "REJECTED"
  | "SETTLED";

export type RenewalStatus =
  | "UPCOMING"
  | "REMINDER_SENT"
  | "REQUESTED"
  | "PAYMENT_PENDING"
  | "COMPLETED"
  | "EXPIRED"
  | "CANCELLED";

export type DocumentType =
  | "POLICY_DOCUMENT"
  | "PAYMENT_RECEIPT"
  | "CLAIM_DOCUMENT"
  | "IDENTITY_VERIFICATION"
  | "RENEWAL_CERTIFICATE"
  | "SUPPORT_ATTACHMENT"
  | "OTHER";

export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_FOR_CUSTOMER"
  | "RESOLVED"
  | "CLOSED";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface Profile {
  id: string;
  customer_id: string | null;
  full_name: string;
  email: string;
  mobile: string | null;
  role: UserRole;
  is_active: boolean;
  date_of_birth: string | null;
  gender: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  address: string | null;
  dpdp_consent_at: string | null;
  dpdp_consent_version: string | null;
  preferred_language: string;
  created_at: string;
  updated_at: string;
}

export interface InsuranceProvider {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  support_email: string | null;
  support_phone: string | null;
  website_url: string | null;
  irdai_reg_note: string | null;
  integration_status: ProviderIntegrationStatus;
  is_demo: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InsuranceCategory {
  id: string;
  slug: string;
  name: string;
  route_slug: string;
  tagline: string;
  description: string;
  hero_image: string;
  hero_image_alt: string;
  icon_name: string;
  display_order: number;
  is_active: boolean;
}

export interface InsurancePolicy {
  id: string;
  provider_id: string;
  category_id: string;
  product_id: string | null;
  plan_code: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  annual_premium_inr: number;
  payment_frequency: string;
  sum_insured_inr: number;
  duration_months: number;
  eligibility_summary: string;
  waiting_period_text: string;
  deductible_text: string;
  copayment_text: string;
  sub_limits_text: string;
  room_rent_limit_text: string;
  renewal_terms: string;
  claim_process_summary: string;
  important_terms: string;
  coverage_highlights: string[];
  addons_available: string[];
  is_demo: boolean;
  demo_label: string;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  provider?: InsuranceProvider | null;
  category?: InsuranceCategory | null;
  benefits?: Array<{ id: string; title: string; description: string | null }>;
  exclusions?: Array<{ id: string; title: string; description: string | null }>;
}

export interface PolicyApplication {
  id: string;
  application_number: string;
  user_id: string;
  policy_id: string;
  provider_id: string;
  category_id: string;
  status: ApplicationStatus;
  applicant_details: Record<string, unknown>;
  category_specific_details: Record<string, unknown>;
  selected_addons: string[];
  quoted_premium_inr: number;
  sum_insured_inr: number;
  terms_accepted: boolean;
  terms_accepted_at: string | null;
  insurer_reference_number: string | null;
  reviewer_notes: string | null;
  is_demo: boolean;
  submitted_at: string | null;
  reviewed_at: string | null;
  issued_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserPolicy {
  id: string;
  infoverse_policy_id: string | null;
  user_id: string;
  application_id: string | null;
  policy_id: string;
  provider_id: string;
  category_id: string;
  policy_number: string;
  status: UserPolicyStatus;
  start_date: string | null;
  expiry_date: string | null;
  premium_inr: number;
  coverage_inr: number;
  insurer_confirmation_ref: string | null;
  cancellation_requested: boolean;
  cancellation_reason: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClaimRecord {
  id: string;
  claim_number: string;
  user_id: string;
  user_policy_id: string;
  category_id: string;
  claim_type: string;
  incident_date: string;
  incident_location: string | null;
  incident_description: string;
  requested_amount_inr: number | null;
  approved_amount_inr: number | null;
  contact_name: string;
  contact_email: string;
  contact_mobile: string;
  status: ClaimStatus;
  insurer_decision_status: string | null;
  insurer_decision_reference: string | null;
  insurer_settlement_notes: string | null;
  customer_remarks: string | null;
  internal_notes: string | null;
  is_demo: boolean;
  submitted_at: string;
  updated_at: string;
}

export interface UpiMerchantConfig {
  id: number;
  merchant_upi_id: string;
  merchant_display_name: string;
  merchant_qr_url: string | null;
  supported_apps: string[];
  payment_instructions: string;
  bank_verification_enabled: boolean;
  bank_api_provider: string | null;
  is_placeholder: boolean;
  updated_by: string | null;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  payment_code: string | null;
  user_id: string;
  application_id: string | null;
  user_policy_id: string | null;
  renewal_id: string | null;
  receipt_number: string;
  gateway: string;
  upi_app: string | null;
  payer_upi_id: string | null;
  utr_number: string | null;
  upi_intent_uri: string | null;
  receipt_document_id: string | null;
  base_premium_inr: number | null;
  gst_inr: number | null;
  amount_inr: number;
  currency: string;
  status: PaymentStatus;
  verified_by: string | null;
  verified_at: string | null;
  verification_notes: string | null;
  bank_verification_status: string;
  refund_reference: string | null;
  refund_amount_inr: number | null;
  is_demo: boolean;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RefundRequest {
  id: string;
  refund_code: string;
  payment_id: string;
  user_id: string;
  amount_inr: number;
  reason: string;
  status: "REQUESTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "PROCESSED";
  reviewed_by: string | null;
  review_notes: string | null;
  refund_utr: string | null;
  created_at: string;
  updated_at: string;
}

export interface FamilyMember {
  id: string;
  user_id: string;
  full_name: string;
  relationship: string;
  date_of_birth: string | null;
  gender: string | null;
  is_nominee: boolean;
  nominee_share_pct: number;
  created_at: string;
  updated_at: string;
}

export interface KycSubmission {
  id: string;
  user_id: string;
  pan_masked: string;
  aadhaar_last4: string | null;
  document_id: string | null;
  status: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED";
  reviewer_notes: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedQuote {
  id: string;
  user_id: string;
  category_slug: string;
  title: string;
  inputs_json: Record<string, unknown>;
  estimated_premium_inr: number;
  assumptions: string | null;
  created_at: string;
}

export interface PolicyServiceRequest {
  id: string;
  user_id: string;
  user_policy_id: string;
  request_type: "NOMINEE_UPDATE" | "PERSONAL_DETAILS" | "POLICY_CORRECTION" | "CANCELLATION";
  details: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}
