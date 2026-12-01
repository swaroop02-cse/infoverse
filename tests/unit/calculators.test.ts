import { describe, expect, it } from "vitest";
import {
  calculateBikeEstimate,
  calculateBusinessEstimate,
  calculateCarEstimate,
  calculateCropEstimate,
  calculateEducationEstimate,
  calculateHealthEstimate,
  calculateHomeEstimate,
  calculateLifeEstimate,
  calculatePensionEstimate,
  calculatePersonalAccidentEstimate,
  calculateTravelEstimate,
} from "@/lib/calculators/engine";
import {
  healthCalculatorSchema,
  lifeCalculatorSchema,
  registerSchema,
} from "@/lib/validation/schemas";

describe("INFOVERSE Premium Calculators", () => {
  it("calculates family floater health estimate with demo disclaimer", () => {
    const res = calculateHealthEstimate({
      planStructure: "family_floater",
      age: 35,
      familyMembers: 3,
      cityTier: "metro",
      sumInsuredInr: 1000000,
      durationYears: 1,
      preExistingCondition: false,
      addons: ["Critical Illness"],
    });
    expect(res.isDemoEstimate).toBe(true);
    expect(res.disclaimer).toContain("DEMO ESTIMATE");
    expect(res.estimatedAnnualPremiumInr).toBeGreaterThan(10000);
    expect(res.breakdown.length).toBeGreaterThanOrEqual(3);
  });

  it("applies smoker surcharge in life calculator", () => {
    const nonSmoker = calculateLifeEstimate({
      age: 30,
      annualIncomeInr: 1200000,
      sumAssuredInr: 10000000,
      policyTermYears: 25,
      occupation: "salaried",
      smoker: false,
      frequency: "Annual",
      riders: [],
    });
    const smoker = calculateLifeEstimate({
      age: 30,
      annualIncomeInr: 1200000,
      sumAssuredInr: 10000000,
      policyTermYears: 25,
      occupation: "salaried",
      smoker: true,
      frequency: "Annual",
      riders: [],
    });
    expect(smoker.estimatedAnnualPremiumInr).toBeGreaterThan(nonSmoker.estimatedAnnualPremiumInr);
  });

  it("calculates car, bike, travel, home, business & specialty estimates", () => {
    const car = calculateCarEstimate({
      manufacturer: "Hyundai",
      model: "Creta",
      registrationYear: 2023,
      fuelType: "Petrol",
      zone: "Zone A (Metro)",
      idvInr: 1000000,
      coverType: "comprehensive",
      ncbPercent: 20,
      addons: ["Zero Depreciation"],
    });
    expect(car.estimatedAnnualPremiumInr).toBeGreaterThan(5000);

    const bike = calculateBikeEstimate({
      manufacturer: "Honda",
      model: "Activa",
      registrationYear: 2024,
      engineCc: "up_to_150cc",
      location: "Pune",
      idvInr: 75000,
      coverType: "comprehensive",
      addons: [],
    });
    expect(bike.estimatedAnnualPremiumInr).toBeGreaterThan(1500);

    const travel = calculateTravelEstimate({
      travelType: "international",
      destination: "France",
      startDate: "2027-01-01",
      endDate: "2027-01-10",
      travellersCount: 2,
      oldestTravellerAge: 34,
      coverageLevel: "enhanced",
    });
    expect(travel.estimatedAnnualPremiumInr).toBeGreaterThan(1000);

    const home = calculateHomeEstimate({
      location: "Bengaluru",
      propertyType: "apartment",
      buildingValueInr: 4000000,
      contentsValueInr: 500000,
      constructionType: "pucca_rcc",
      durationYears: 1,
      protections: ["Burglary"],
    });
    expect(home.coverageAmountInr).toBe(4500000);

    const business = calculateBusinessEstimate({
      businessCategory: "it_saas",
      location: "Mumbai",
      annualTurnoverInr: 20000000,
      assetValueInr: 3000000,
      employeeCount: 40,
      requiredCoverage: "cyber",
    });
    expect(business.estimatedAnnualPremiumInr).toBeGreaterThan(7500);

    const pa = calculatePersonalAccidentEstimate({
      age: 30,
      occupationClass: "class_1_desk",
      sumInsuredInr: 2000000,
      includeTemporaryDisability: true,
    });
    expect(pa.estimatedAnnualPremiumInr).toBeGreaterThan(1000);

    const edu = calculateEducationEstimate({
      childAge: 5,
      targetCollegeAge: 18,
      targetCorpusInr: 2500000,
      parentAge: 34,
    });
    expect(edu.estimatedAnnualPremiumInr).toBeGreaterThan(100000);

    const pension = calculatePensionEstimate({
      currentAge: 40,
      retirementAge: 60,
      desiredMonthlyPensionInr: 50000,
      annuityType: "joint_life",
    });
    expect(pension.estimatedAnnualPremiumInr).toBeGreaterThan(100000);

    const crop = calculateCropEstimate({
      state: "Maharashtra",
      season: "Kharif",
      sumInsuredInr: 100000,
      hectares: 2,
    });
    expect(crop.estimatedAnnualPremiumInr).toBe(2000);
  });

  it("enforces Zod validation for calculator and registration schemas", () => {
    expect(healthCalculatorSchema.safeParse({ age: 10 }).success).toBe(false);
    expect(lifeCalculatorSchema.safeParse({ age: 30, annualIncomeInr: 500000, sumAssuredInr: 5000000, policyTermYears: 20, occupation: "salaried" }).success).toBe(true);
    expect(
      registerSchema.safeParse({
        fullName: "Aarav",
        email: "aarav@example.com",
        mobile: "9876543210",
        password: "Password1",
        confirmPassword: "Password1",
        dpdpConsent: false,
      }).success
    ).toBe(false);
  });
});
