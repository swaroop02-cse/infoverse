import type { ApplicationStatus, ClaimStatus, UserRole } from "@/types/database";

export function isStaffRole(role: UserRole | null | undefined): boolean {
  return role === "ADMIN" || role === "SUPPORT_AGENT";
}

export function isAdminRole(role: UserRole | null | undefined): boolean {
  return role === "ADMIN";
}

export function canManageCatalog(role: UserRole | null | undefined): boolean {
  return role === "ADMIN";
}

export function canViewAuditLogs(role: UserRole | null | undefined): boolean {
  return role === "ADMIN";
}

export function canReviewClaims(role: UserRole | null | undefined): boolean {
  return role === "ADMIN" || role === "SUPPORT_AGENT";
}

export function canAccessRecordOwnerOrStaff(
  actorUserId: string | null | undefined,
  actorRole: UserRole | null | undefined,
  ownerUserId: string
): boolean {
  if (!actorUserId) return false;
  if (actorUserId === ownerUserId) return true;
  return isStaffRole(actorRole);
}

const VALID_APPLICATION_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  DRAFT: ["SUBMITTED", "PAYMENT_PENDING", "CANCELLED"],
  SUBMITTED: ["UNDER_REVIEW", "ADDITIONAL_INFO_REQUIRED", "PAYMENT_PENDING", "REJECTED", "CANCELLED"],
  UNDER_REVIEW: ["ADDITIONAL_INFO_REQUIRED", "PAYMENT_PENDING", "AWAITING_INSURER", "REJECTED", "CANCELLED"],
  ADDITIONAL_INFO_REQUIRED: ["SUBMITTED", "UNDER_REVIEW", "PAYMENT_PENDING", "CANCELLED"],
  PAYMENT_PENDING: ["PAYMENT_SUCCESSFUL", "AWAITING_INSURER", "CANCELLED"],
  PAYMENT_SUCCESSFUL: ["AWAITING_INSURER", "REJECTED"],
  AWAITING_INSURER: ["ISSUED", "ADDITIONAL_INFO_REQUIRED", "REJECTED"],
  ISSUED: [],
  REJECTED: [],
  CANCELLED: [],
};

export function isValidApplicationTransition(
  from: ApplicationStatus,
  to: ApplicationStatus
): boolean {
  return VALID_APPLICATION_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Enforces the critical insurance compliance rule:
 * Payment success alone MUST NEVER set a policy to Active.
 * Active status requires verified insurer issuance confirmation.
 */
export function canIssueActivePolicy(params: {
  applicationStatus: ApplicationStatus;
  insurerConfirmationRef: string | null | undefined;
  actorRole: UserRole;
}): { allowed: boolean; reason?: string } {
  if (params.actorRole !== "ADMIN") {
    return { allowed: false, reason: "Only authorized administrators may record policy issuance." };
  }
  if (!["PAYMENT_SUCCESSFUL", "AWAITING_INSURER"].includes(params.applicationStatus)) {
    return {
      allowed: false,
      reason: `Application must be in PAYMENT_SUCCESSFUL or AWAITING_INSURER state before issuance (current: ${params.applicationStatus}).`,
    };
  }
  if (!params.insurerConfirmationRef || params.insurerConfirmationRef.trim().length < 4) {
    return {
      allowed: false,
      reason: "A verified insurer confirmation reference is required to issue an Active policy.",
    };
  }
  return { allowed: true };
}

const VALID_CLAIM_TRANSITIONS: Record<ClaimStatus, ClaimStatus[]> = {
  SUBMITTED: ["UNDER_REVIEW", "DOCUMENTS_REQUIRED", "ADDITIONAL_INFO_REQUIRED", "REJECTED"],
  UNDER_REVIEW: ["DOCUMENTS_REQUIRED", "ADDITIONAL_INFO_REQUIRED", "FORWARDED_TO_INSURER", "APPROVED", "REJECTED"],
  DOCUMENTS_REQUIRED: ["UNDER_REVIEW", "ADDITIONAL_INFO_REQUIRED", "FORWARDED_TO_INSURER", "REJECTED"],
  ADDITIONAL_INFO_REQUIRED: ["UNDER_REVIEW", "DOCUMENTS_REQUIRED", "FORWARDED_TO_INSURER", "REJECTED"],
  FORWARDED_TO_INSURER: ["DOCUMENTS_REQUIRED", "ADDITIONAL_INFO_REQUIRED", "APPROVED", "REJECTED", "SETTLED"],
  APPROVED: ["SETTLED"],
  REJECTED: [],
  SETTLED: [],
};

export function isValidClaimTransition(from: ClaimStatus, to: ClaimStatus): boolean {
  if (from === to) return true;
  return VALID_CLAIM_TRANSITIONS[from]?.includes(to) ?? false;
}
