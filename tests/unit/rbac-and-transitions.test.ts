import { describe, expect, it } from "vitest";
import {
  canAccessRecordOwnerOrStaff,
  canIssueActivePolicy,
  canManageCatalog,
  isStaffRole,
  isValidApplicationTransition,
  isValidClaimTransition,
} from "@/lib/permissions/rbac";

describe("INFOVERSE RBAC & Workflow State Machines", () => {
  it("isolates customer records and restricts admin catalog permissions", () => {
    expect(isStaffRole("CUSTOMER")).toBe(false);
    expect(isStaffRole("SUPPORT_AGENT")).toBe(true);
    expect(isStaffRole("ADMIN")).toBe(true);

    expect(canManageCatalog("CUSTOMER")).toBe(false);
    expect(canManageCatalog("SUPPORT_AGENT")).toBe(false);
    expect(canManageCatalog("ADMIN")).toBe(true);

    expect(canAccessRecordOwnerOrStaff("user-1", "CUSTOMER", "user-1")).toBe(true);
    expect(canAccessRecordOwnerOrStaff("user-1", "CUSTOMER", "user-2")).toBe(false);
    expect(canAccessRecordOwnerOrStaff("staff-1", "SUPPORT_AGENT", "user-2")).toBe(true);
  });

  it("never permits issuing an Active policy without verified insurer reference", () => {
    expect(
      canIssueActivePolicy({
        applicationStatus: "PAYMENT_PENDING",
        insurerConfirmationRef: "INS-12345",
        actorRole: "ADMIN",
      }).allowed
    ).toBe(false);

    expect(
      canIssueActivePolicy({
        applicationStatus: "AWAITING_INSURER",
        insurerConfirmationRef: "",
        actorRole: "ADMIN",
      }).allowed
    ).toBe(false);

    expect(
      canIssueActivePolicy({
        applicationStatus: "AWAITING_INSURER",
        insurerConfirmationRef: "INS-CONF-9876",
        actorRole: "CUSTOMER",
      }).allowed
    ).toBe(false);

    expect(
      canIssueActivePolicy({
        applicationStatus: "AWAITING_INSURER",
        insurerConfirmationRef: "INS-CONF-9876",
        actorRole: "ADMIN",
      }).allowed
    ).toBe(true);
  });

  it("enforces valid application and claim status transitions", () => {
    expect(isValidApplicationTransition("SUBMITTED", "AWAITING_INSURER")).toBe(false);
    expect(isValidApplicationTransition("PAYMENT_PENDING", "AWAITING_INSURER")).toBe(true);
    expect(isValidApplicationTransition("ISSUED", "CANCELLED")).toBe(false);

    expect(isValidClaimTransition("SUBMITTED", "UNDER_REVIEW")).toBe(true);
    expect(isValidClaimTransition("SUBMITTED", "SETTLED")).toBe(false);
    expect(isValidClaimTransition("FORWARDED_TO_INSURER", "APPROVED")).toBe(true);
    expect(isValidClaimTransition("REJECTED", "APPROVED")).toBe(false);
  });
});
