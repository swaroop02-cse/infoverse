import type { z } from "zod";
import {
  bikeCalculatorSchema,
  businessCalculatorSchema,
  carCalculatorSchema,
  cropCalculatorSchema,
  educationCalculatorSchema,
  healthCalculatorSchema,
  homeCalculatorSchema,
  lifeCalculatorSchema,
  pensionCalculatorSchema,
  personalAccidentCalculatorSchema,
  travelCalculatorSchema,
} from "@/lib/validation/schemas";

export interface PremiumBreakdownItem {
  label: string;
  amountInr: number;
  note: string;
}

export interface CalculatorResult {
  categorySlug: string;
  estimatedAnnualPremiumInr: number;
  estimatedPeriodicPremiumInr: number;
  paymentFrequency: string;
  coverageAmountInr: number;
  selectedAddons: string[];
  breakdown: PremiumBreakdownItem[];
  explanation: string;
  isDemoEstimate: true;
  disclaimer: string;
}

const DEMO_DISCLAIMER =
  "DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION OR BINDING OFFER. Final premiums require verified insurer pricing and underwriting.";

export function calculateHealthEstimate(
  input: z.infer<typeof healthCalculatorSchema>
): CalculatorResult {
  const ageFactor = input.age <= 30 ? 0.85 : input.age <= 45 ? 1.15 : input.age <= 60 ? 1.65 : 2.35;
  const cityFactor = input.cityTier === "metro" ? 1.15 : input.cityTier === "tier1" ? 1.05 : 0.95;
  const memberFactor =
    input.planStructure === "family_floater" ? 1 + Math.max(0, input.familyMembers - 1) * 0.36 : 1;
  const pedFactor = input.preExistingCondition ? 1.18 : 1;
  const durationDiscount = input.durationYears === 2 ? 0.94 : input.durationYears === 3 ? 0.9 : 1;

  const basePremium = Math.round(input.sumInsuredInr * 0.0115 * ageFactor * cityFactor * memberFactor * pedFactor);
  const addonsCost = input.addons.length * 1450;
  const multiYearDiscount = Math.round((basePremium + addonsCost) * (1 - durationDiscount));
  const netBeforeTax = Math.max(2500, basePremium + addonsCost - multiYearDiscount);
  const gst = Math.round(netBeforeTax * 0.18);
  const annualTotal = netBeforeTax + gst;

  return {
    categorySlug: "health",
    estimatedAnnualPremiumInr: annualTotal,
    estimatedPeriodicPremiumInr: annualTotal * input.durationYears,
    paymentFrequency: input.durationYears > 1 ? `${input.durationYears}-Year Upfront` : "Annual",
    coverageAmountInr: input.sumInsuredInr,
    selectedAddons: input.addons,
    breakdown: [
      { label: "Base Medical Cover (Age & City Adjusted)", amountInr: basePremium, note: `${input.planStructure.replace("_", " ")} factor applied` },
      { label: "Selected Riders & Add-ons", amountInr: addonsCost, note: `${input.addons.length} optional add-on(s)` },
      ...(multiYearDiscount > 0
        ? [{ label: "Multi-Year Tenure Adjustment", amountInr: -multiYearDiscount, note: `${input.durationYears}-year demo discount` }]
        : []),
      { label: "Estimated GST (18%)", amountInr: gst, note: "Standard tax illustration" },
    ],
    explanation: `Calculated using sample Indian health risk bands for age ${input.age}, ${input.familyMembers} member(s), ${input.cityTier.toUpperCase()} zone, and ₹${input.sumInsuredInr.toLocaleString("en-IN")} sum insured.`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateLifeEstimate(
  input: z.infer<typeof lifeCalculatorSchema>
): CalculatorResult {
  const ageMultiplier = input.age <= 28 ? 0.78 : input.age <= 38 ? 1.05 : input.age <= 50 ? 1.65 : 2.6;
  const smokerMultiplier = input.smoker ? 1.48 : 1;
  const occupationMultiplier = input.occupation === "hazardous" ? 1.25 : 1;
  const termFactor = 1 + (input.policyTermYears - 15) * 0.012;

  const baseAnnual = Math.round(
    (input.sumAssuredInr / 100000) * 105 * ageMultiplier * smokerMultiplier * occupationMultiplier * Math.max(0.85, termFactor)
  );
  const ridersCost = input.riders.length * 1200;
  const gst = Math.round((baseAnnual + ridersCost) * 0.18);
  const annualTotal = baseAnnual + ridersCost + gst;

  const periodic =
    input.frequency === "Monthly"
      ? Math.round(annualTotal / 11.5)
      : input.frequency === "Half-Yearly"
      ? Math.round(annualTotal * 0.51)
      : annualTotal;

  return {
    categorySlug: "life",
    estimatedAnnualPremiumInr: annualTotal,
    estimatedPeriodicPremiumInr: periodic,
    paymentFrequency: input.frequency,
    coverageAmountInr: input.sumAssuredInr,
    selectedAddons: input.riders,
    breakdown: [
      { label: "Base Mortality & Term Protection", amountInr: baseAnnual, note: `${input.policyTermYears}-year term, ${input.smoker ? "smoker" : "non-smoker"}` },
      { label: "Optional Term Riders", amountInr: ridersCost, note: `${input.riders.length} rider(s)` },
      { label: "Estimated GST (18%)", amountInr: gst, note: "Illustrative tax component" },
    ],
    explanation: `Estimated for ₹${input.sumAssuredInr.toLocaleString("en-IN")} sum assured (recommended range 10–15x annual income of ₹${input.annualIncomeInr.toLocaleString("en-IN")}).`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateCarEstimate(
  input: z.infer<typeof carCalculatorSchema>
): CalculatorResult {
  const vehicleAge = Math.max(0, new Date().getFullYear() - input.registrationYear);
  const zoneRate = input.zone.startsWith("Zone A") ? 1.12 : 1.0;
  const fuelFactor = input.fuelType === "Electric" ? 0.92 : input.fuelType === "Diesel" || input.fuelType === "CNG" ? 1.08 : 1.0;
  const thirdPartyComponent = input.coverType === "own_damage" ? 0 : 3416;
  const ownDamageGross =
    input.coverType === "third_party"
      ? 0
      : Math.round(input.idvInr * (0.019 + Math.min(vehicleAge, 10) * 0.0012) * zoneRate * fuelFactor);
  const ncbDiscount = Math.round(ownDamageGross * (input.ncbPercent / 100));
  const addonsCost = input.coverType === "third_party" ? 0 : input.addons.length * 1350;
  const netPremium = Math.max(1500, thirdPartyComponent + ownDamageGross - ncbDiscount + addonsCost);
  const gst = Math.round(netPremium * 0.18);
  const annualTotal = netPremium + gst;

  return {
    categorySlug: "car",
    estimatedAnnualPremiumInr: annualTotal,
    estimatedPeriodicPremiumInr: annualTotal,
    paymentFrequency: "Annual",
    coverageAmountInr: input.coverType === "third_party" ? 750000 : input.idvInr,
    selectedAddons: input.addons,
    breakdown: [
      { label: "Third-Party Statutory Liability", amountInr: thirdPartyComponent, note: input.coverType === "own_damage" ? "Excluded in standalone OD" : "Sample TP component" },
      { label: "Own-Damage (IDV & Zone Adjusted)", amountInr: ownDamageGross, note: `IDV ₹${input.idvInr.toLocaleString("en-IN")}` },
      ...(ncbDiscount > 0 ? [{ label: `No-Claim Bonus (${input.ncbPercent}%)`, amountInr: -ncbDiscount, note: "Applied to own-damage portion" }] : []),
      { label: "Motor Add-ons", amountInr: addonsCost, note: `${input.addons.length} add-on(s)` },
      { label: "Estimated GST (18%)", amountInr: gst, note: "Tax illustration" },
    ],
    explanation: `Sample motor calculation for ${input.manufacturer} ${input.model} (${input.registrationYear}, ${input.fuelType}) under ${input.coverType.replace("_", " ")} cover.`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateBikeEstimate(
  input: z.infer<typeof bikeCalculatorSchema>
): CalculatorResult {
  const tpMap = { up_to_150cc: 714, "150_to_350cc": 1366, above_350cc: 2804 };
  const thirdParty = input.coverType === "own_damage" ? 0 : tpMap[input.engineCc];
  const ownDamage =
    input.coverType === "third_party" ? 0 : Math.round(input.idvInr * 0.0175);
  const addonsCost = input.coverType === "third_party" ? 0 : input.addons.length * 350;
  const subtotal = Math.max(700, thirdParty + ownDamage + addonsCost);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return {
    categorySlug: "bike",
    estimatedAnnualPremiumInr: total,
    estimatedPeriodicPremiumInr: total,
    paymentFrequency: "Annual",
    coverageAmountInr: input.coverType === "third_party" ? 750000 : input.idvInr,
    selectedAddons: input.addons,
    breakdown: [
      { label: "Two-Wheeler Third-Party Liability", amountInr: thirdParty, note: input.engineCc.replace(/_/g, " ") },
      { label: "Own-Damage Protection", amountInr: ownDamage, note: `IDV ₹${input.idvInr.toLocaleString("en-IN")}` },
      { label: "Selected Add-ons", amountInr: addonsCost, note: `${input.addons.length} add-on(s)` },
      { label: "Estimated GST (18%)", amountInr: gst, note: "Tax illustration" },
    ],
    explanation: `Sample two-wheeler estimate for ${input.manufacturer} ${input.model} (${input.registrationYear}) in ${input.location}.`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateTravelEstimate(
  input: z.infer<typeof travelCalculatorSchema>
): CalculatorResult {
  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  const rawDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const tripDays = Number.isFinite(rawDays) && rawDays > 0 ? Math.min(rawDays, 365) : 7;

  const perDayBase = input.travelType === "domestic" ? 45 : input.travelType === "student" ? 110 : 145;
  const ageFactor = input.oldestTravellerAge >= 61 ? 1.65 : input.oldestTravellerAge >= 45 ? 1.2 : 1.0;
  const tierFactor = input.coverageLevel === "comprehensive" ? 1.45 : input.coverageLevel === "enhanced" ? 1.2 : 1.0;
  const coverageAmount =
    input.travelType === "domestic"
      ? 500000
      : input.coverageLevel === "comprehensive"
      ? 8000000
      : input.coverageLevel === "enhanced"
      ? 4000000
      : 2000000;

  const baseCost = Math.round(tripDays * perDayBase * input.travellersCount * ageFactor * tierFactor);
  const gst = Math.round(baseCost * 0.18);
  const total = baseCost + gst;

  return {
    categorySlug: "travel",
    estimatedAnnualPremiumInr: total,
    estimatedPeriodicPremiumInr: total,
    paymentFrequency: input.travelType === "multi_trip" ? "Annual Multi-Trip" : `${tripDays}-Day Trip`,
    coverageAmountInr: coverageAmount,
    selectedAddons: [input.coverageLevel],
    breakdown: [
      { label: "Trip & Emergency Medical Cover", amountInr: baseCost, note: `${tripDays} days × ${input.travellersCount} traveller(s)` },
      { label: "Estimated GST (18%)", amountInr: gst, note: "Tax illustration" },
    ],
    explanation: `Sample ${input.travelType.replace("_", " ")} travel calculation to ${input.destination} for ${tripDays} day(s) and ${input.travellersCount} traveller(s).`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateHomeEstimate(
  input: z.infer<typeof homeCalculatorSchema>
): CalculatorResult {
  const buildingCost = Math.round(input.buildingValueInr * 0.00065);
  const contentsCost = Math.round(input.contentsValueInr * 0.0018);
  const constructionMultiplier = input.constructionType === "semi_pucca" ? 1.35 : 1.0;
  const addonCost = input.protections.length * 450;
  const annualNet = Math.round((buildingCost + contentsCost) * constructionMultiplier + addonCost);
  const tenureDiscount = input.durationYears >= 3 ? 0.9 : 1.0;
  const net = Math.max(950, Math.round(annualNet * tenureDiscount));
  const gst = Math.round(net * 0.18);
  const annualTotal = net + gst;

  return {
    categorySlug: "home",
    estimatedAnnualPremiumInr: annualTotal,
    estimatedPeriodicPremiumInr: annualTotal * input.durationYears,
    paymentFrequency: input.durationYears > 1 ? `${input.durationYears}-Year Policy` : "Annual",
    coverageAmountInr: input.buildingValueInr + input.contentsValueInr,
    selectedAddons: input.protections,
    breakdown: [
      { label: "Building Structure Protection", amountInr: buildingCost, note: input.propertyType.replace("_", " ") },
      { label: "Household Contents Cover", amountInr: contentsCost, note: `Contents ₹${input.contentsValueInr.toLocaleString("en-IN")}` },
      { label: "Selected Peril Protections", amountInr: addonCost, note: `${input.protections.length} protection(s)` },
      { label: "Estimated GST (18%)", amountInr: gst, note: "Tax illustration" },
    ],
    explanation: `Sample home protection calculation for ${input.location} (${input.constructionType.replace("_", " ")}) across ${input.durationYears} year(s).`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateBusinessEstimate(
  input: z.infer<typeof businessCalculatorSchema>
): CalculatorResult {
  const riskWeights: Record<string, number> = {
    it_saas: 1.0,
    consulting: 0.95,
    retail_trade: 1.15,
    healthcare_clinic: 1.3,
    manufacturing: 1.45,
  };
  const weight = riskWeights[input.businessCategory] ?? 1.0;
  const assetCharge = Math.round(input.assetValueInr * 0.0019 * weight);
  const turnoverCharge = Math.round(input.annualTurnoverInr * 0.0005 * weight);
  const employeeCharge = input.requiredCoverage === "employee_health" ? input.employeeCount * 3800 : input.employeeCount * 220;
  const net = Math.max(7500, assetCharge + turnoverCharge + employeeCharge);
  const gst = Math.round(net * 0.18);
  const total = net + gst;

  return {
    categorySlug: "business",
    estimatedAnnualPremiumInr: total,
    estimatedPeriodicPremiumInr: total,
    paymentFrequency: "Annual",
    coverageAmountInr: Math.max(input.assetValueInr, Math.round(input.annualTurnoverInr * 0.25)),
    selectedAddons: [input.requiredCoverage],
    breakdown: [
      { label: "Property & Asset Exposure", amountInr: assetCharge, note: input.businessCategory.replace("_", " ") },
      { label: "Liability & Turnover Exposure", amountInr: turnoverCharge, note: `Turnover ₹${input.annualTurnoverInr.toLocaleString("en-IN")}` },
      { label: "Headcount Exposure", amountInr: employeeCharge, note: `${input.employeeCount} employee(s)` },
      { label: "Estimated GST (18%)", amountInr: gst, note: "Tax illustration" },
    ],
    explanation: `Sample commercial estimate for ${input.requiredCoverage.replace(/_/g, " ")} in ${input.location}. Formal commercial quotations require insurer underwriting.`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculatePersonalAccidentEstimate(
  input: z.infer<typeof personalAccidentCalculatorSchema>
): CalculatorResult {
  const occRate = input.occupationClass === "class_1_desk" ? 0.0008 : input.occupationClass === "class_2_field" ? 0.0012 : 0.0018;
  const base = Math.round(input.sumInsuredInr * occRate);
  const disabilityAddon = input.includeTemporaryDisability ? Math.round(base * 0.25) : 0;
  const gst = Math.round((base + disabilityAddon) * 0.18);
  const total = base + disabilityAddon + gst;

  return {
    categorySlug: "additional",
    estimatedAnnualPremiumInr: total,
    estimatedPeriodicPremiumInr: total,
    paymentFrequency: "Annual",
    coverageAmountInr: input.sumInsuredInr,
    selectedAddons: input.includeTemporaryDisability ? ["Temporary Total Disability Weekly Benefit"] : [],
    breakdown: [
      { label: "Accidental Death & Permanent Disability", amountInr: base, note: input.occupationClass.replace(/_/g, " ") },
      { label: "Weekly Temporary Disability Rider", amountInr: disabilityAddon, note: input.includeTemporaryDisability ? "Included" : "Not selected" },
      { label: "Estimated GST (18%)", amountInr: gst, note: "Tax illustration" },
    ],
    explanation: `Sample personal accident estimate for age ${input.age} and ₹${input.sumInsuredInr.toLocaleString("en-IN")} capital sum insured.`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateEducationEstimate(
  input: z.infer<typeof educationCalculatorSchema>
): CalculatorResult {
  const yearsRemaining = Math.max(3, input.targetCollegeAge - input.childAge);
  const annualSavingNeed = Math.round(input.targetCorpusInr / (yearsRemaining * 1.18));
  const waiverProtection = Math.round(annualSavingNeed * 0.075);
  const total = annualSavingNeed + waiverProtection;

  return {
    categorySlug: "additional",
    estimatedAnnualPremiumInr: total,
    estimatedPeriodicPremiumInr: total,
    paymentFrequency: "Annual",
    coverageAmountInr: input.targetCorpusInr,
    selectedAddons: ["Waiver of Premium Benefit"],
    breakdown: [
      { label: "Annual Education Goal Allocation", amountInr: annualSavingNeed, note: `${yearsRemaining}-year horizon` },
      { label: "Parent Life & Premium Waiver Cover", amountInr: waiverProtection, note: `Parent age ${input.parentAge}` },
    ],
    explanation: `Sample education goal illustration targeting ₹${input.targetCorpusInr.toLocaleString("en-IN")} over ${yearsRemaining} years.`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculatePensionEstimate(
  input: z.infer<typeof pensionCalculatorSchema>
): CalculatorResult {
  const accumulationYears = Math.max(5, input.retirementAge - input.currentAge);
  const targetAnnuityCorpus = input.desiredMonthlyPensionInr * 12 * 16;
  const multiplier = input.annuityType === "return_of_purchase_price" ? 1.15 : input.annuityType === "joint_life" ? 1.08 : 1.0;
  const annualContribution = Math.round((targetAnnuityCorpus / (accumulationYears * 1.35)) * multiplier);

  return {
    categorySlug: "additional",
    estimatedAnnualPremiumInr: annualContribution,
    estimatedPeriodicPremiumInr: annualContribution,
    paymentFrequency: "Annual",
    coverageAmountInr: targetAnnuityCorpus,
    selectedAddons: [input.annuityType.replace(/_/g, " ")],
    breakdown: [
      { label: "Annual Retirement Accumulation", amountInr: annualContribution, note: `${accumulationYears} years until age ${input.retirementAge}` },
    ],
    explanation: `Illustrative annuity accumulation aiming for ~₹${input.desiredMonthlyPensionInr.toLocaleString("en-IN")}/month post-retirement (subject to prevailing insurer annuity rates).`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}

export function calculateCropEstimate(
  input: z.infer<typeof cropCalculatorSchema>
): CalculatorResult {
  const rate = input.season === "Kharif" ? 0.02 : input.season === "Rabi" ? 0.015 : 0.05;
  const farmerShare = Math.round(input.sumInsuredInr * rate);

  return {
    categorySlug: "additional",
    estimatedAnnualPremiumInr: farmerShare,
    estimatedPeriodicPremiumInr: farmerShare,
    paymentFrequency: `${input.season} Season`,
    coverageAmountInr: input.sumInsuredInr,
    selectedAddons: [`${input.hectares} Hectares`],
    breakdown: [
      { label: "Indicative Farmer Premium Share", amountInr: farmerShare, note: `${(rate * 100).toFixed(1)}% season cap illustration in ${input.state}` },
    ],
    explanation: `Illustrative seasonal crop insurance share for ${input.hectares} hectare(s) in ${input.state} (${input.season}). Actual notified crop rates depend on state government tenders.`,
    isDemoEstimate: true,
    disclaimer: DEMO_DISCLAIMER,
  };
}
