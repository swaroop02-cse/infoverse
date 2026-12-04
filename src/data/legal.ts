export interface LegalDocumentData {
  slug: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: Array<{ heading: string; body: string }>;
}

export const LEGAL_DOCUMENTS: Record<string, LegalDocumentData> = {
  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy Policy (DPDP Act Aligned)",
    subtitle: "How INFOVERSE collects, protects, and processes personal data under Indian data protection principles.",
    lastUpdated: "December 2026 (Configurable Draft for Legal Review)",
    sections: [
      {
        heading: "1. Data Minimization & Purpose Limitation",
        body: "INFOVERSE collects only personal information strictly necessary to create your account, prepare insurance discovery comparisons, process applications, organize policy records, facilitate claim documentation, and manage support requests.",
      },
      {
        heading: "2. Explicit Consent under the DPDP Act",
        body: "During registration and form submissions, you provide explicit, timestamped consent for processing your contact and policy details. You may update your notification preferences or request account review/erasure through Customer Support.",
      },
      {
        heading: "3. Private Storage & Row Level Security",
        body: "All customer records reside in Supabase PostgreSQL guarded by strict Row Level Security (RLS). Sensitive documents (KYC, medical bills, vehicle RC, policy files) are stored inside private Supabase Storage buckets accessible solely via short-lived signed URLs.",
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms and Conditions",
    subtitle: "Platform usage terms, non-intermediary disclosure, and workflow conditions.",
    lastUpdated: "December 2026 (Configurable Draft for Legal Review)",
    sections: [
      {
        heading: "1. Platform Role",
        body: "INFOVERSE provides software tools for discovering, comparing, calculating estimates for, and tracking insurance records. INFOVERSE is NOT an insurer, broker, or IRDAI-licensed entity unless explicitly authorized and disclosed.",
      },
      {
        heading: "2. Estimates & Demo Data",
        body: "Calculator outputs and plans labeled DEMO DATA are illustrative estimates only and never constitute binding insurer quotes or guaranteed acceptance.",
      },
      {
        heading: "3. Payment & Policy Issuance",
        body: "Payment confirmation does not automatically establish an Active insurance policy. Coverage begins strictly upon verified insurer underwriting acceptance and official policy issuance confirmation.",
      },
    ],
  },
  "insurance-disclaimer": {
    slug: "insurance-disclaimer",
    title: "Insurance & Regulatory Disclaimer",
    subtitle: "Important clarity on demo content, insurer authority, and financial guidance.",
    lastUpdated: "December 2026 (Configurable Draft for Legal Review)",
    sections: [
      {
        heading: "1. Not an Insurer or IRDAI-Authorized Intermediary",
        body: "INFOVERSE does not underwrite risk, issue insurance contracts, or adjudicate claims. All insurance agreements are entered into strictly between the policyholder and the respective authorized insurance provider.",
      },
      {
        heading: "2. Demo Data Disclosure",
        body: "Sample providers, plans, premiums, testimonials, and statistics displayed during evaluation are clearly labeled DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Do not treat sample values as market quotations.",
      },
      {
        heading: "3. Claim Decisions",
        body: "Claim approval, query escalation, rejection, and final settlement payouts are decided exclusively by the issuing insurer according to the policy contract.",
      },
    ],
  },
  "refund-policy": {
    slug: "refund-policy",
    title: "Refund and Cancellation Policy",
    subtitle: "How test/demo payments, cancellations, and free-look refunds operate.",
    lastUpdated: "December 2026 (Configurable Draft for Legal Review)",
    sections: [
      {
        heading: "1. Demo & Test Mode Transactions",
        body: "Direct UPI payments remain in Verification Pending until confirmed by an authorized administrator or bank-provided merchant UPI verification API. Refunds for eligible cancellations follow insurer-specific terms.",
      },
      {
        heading: "2. Policy Free-Look & Cancellation",
        body: "For live issued policies, free-look cancellations and pro-rata refunds are governed strictly by the issuing insurer's policy wording and statutory IRDAI free-look rules.",
      },
    ],
  },
  "grievance-redressal": {
    slug: "grievance-redressal",
    title: "Grievance Redressal Policy",
    subtitle: "Structured escalation channel for platform issues and data privacy complaints.",
    lastUpdated: "December 2026 (Configurable Draft for Legal Review)",
    sections: [
      {
        heading: "1. Platform Support Escalation",
        body: "Customers may submit support tickets from their dashboard or via the Contact page. Platform teams acknowledge tickets and track resolution updates transparently.",
      },
      {
        heading: "2. Insurer & Ombudsman Escalation",
        body: "Disputes regarding underwriting, claim settlement, or policy terms should be addressed to the issuing insurer's Grievance Redressal Officer and, if unresolved, the applicable Insurance Ombudsman.",
      },
    ],
  },
  "cookie-policy": {
    slug: "cookie-policy",
    title: "Cookie Policy",
    subtitle: "Session security cookies and preference storage details.",
    lastUpdated: "December 2026 (Configurable Draft for Legal Review)",
    sections: [
      {
        heading: "1. Strictly Necessary Authentication Cookies",
        body: "INFOVERSE uses HTTP session cookies managed via @supabase/ssr to preserve authenticated user sessions safely across server and browser navigation.",
      },
      {
        heading: "2. Local UI Preferences",
        body: "Theme mode (Light/Dark) and active policy comparison selections are saved locally in browser storage solely to improve usability.",
      },
    ],
  },
  "data-protection": {
    slug: "data-protection",
    title: "Data Protection Policy",
    subtitle: "Technical safeguards protecting customer, payment, and claim records.",
    lastUpdated: "December 2026 (Configurable Draft for Legal Review)",
    sections: [
      {
        heading: "1. Security Architecture",
        body: "Customer authentication relies on Supabase Auth with hashed credentials, strict server-side RBAC, PostgreSQL Row Level Security, private document storage buckets, and HMAC payment signature verification in isolated Edge Functions.",
      },
      {
        heading: "2. Card & UPI Confidentiality",
        body: "INFOVERSE never collects, logs, or stores payment card numbers, CVVs, or UPI PINs.",
      },
    ],
  },
};
