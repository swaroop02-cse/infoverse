import { z } from "zod";

export const indianMobileRegex = /^(?:\+91[\-\s]?)?[6-9]\d{9}$/;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
    email: z.string().trim().email("Enter a valid email address"),
    mobile: z
      .string()
      .trim()
      .regex(indianMobileRegex, "Enter a valid 10-digit Indian mobile number"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
    dpdpConsent: z.literal(true, {
      errorMap: () => ({ message: "DPDP data processing consent is required" }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  mobile: z.string().trim().regex(indianMobileRegex, "Enter a valid Indian mobile number"),
  dateOfBirth: z.string().optional().nullable(),
  gender: z.enum(["Male", "Female", "Other", "Prefer not to say"]).optional().nullable(),
  city: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(300).optional().nullable(),
});

export const claimSubmissionSchema = z.object({
  userPolicyId: z.string().uuid("Select a valid customer policy"),
  claimType: z.string().trim().min(2, "Select a claim type").max(80),
  incidentDate: z
    .string()
    .min(1, "Incident date is required")
    .refine((val) => new Date(val) <= new Date(), "Incident date cannot be in the future"),
  incidentLocation: z.string().trim().max(150).optional().default(""),
  incidentDescription: z
    .string()
    .trim()
    .min(20, "Provide at least 20 characters describing the incident")
    .max(2000),
  requestedAmountInr: z.coerce
    .number()
    .min(0, "Amount cannot be negative")
    .max(100000000, "Requested amount exceeds maximum limit"),
  contactName: z.string().trim().min(2).max(100),
  contactEmail: z.string().trim().email(),
  contactMobile: z.string().trim().regex(indianMobileRegex, "Enter a valid Indian mobile number"),
});

export const contactTicketSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email required"),
  mobile: z
    .string()
    .trim()
    .regex(indianMobileRegex, "Enter a valid Indian mobile number")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().min(4, "Subject must be at least 4 characters").max(150),
  category: z.string().trim().min(2).max(60).default("General"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
});

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateUploadFile(file: { type: string; size: number; name: string }) {
  if (!ALLOWED_DOCUMENT_MIME_TYPES.includes(file.type as (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number])) {
    return { valid: false, error: "Only PDF, JPEG, PNG, and WebP files are permitted." };
  }
  if (file.size <= 0 || file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return { valid: false, error: "File size must be between 1 byte and 10 MB." };
  }
  return { valid: true, error: null };
}

// Calculator Schemas
export const healthCalculatorSchema = z.object({
  planStructure: z.enum(["individual", "family_floater"]),
  age: z.coerce.number().int().min(18).max(85),
  familyMembers: z.coerce.number().int().min(1).max(8),
  cityTier: z.enum(["metro", "tier1", "tier2"]),
  sumInsuredInr: z.coerce.number().min(300000).max(10000000),
  durationYears: z.coerce.number().int().min(1).max(3),
  preExistingCondition: z.boolean().default(false),
  addons: z.array(z.string()).default([]),
});

export const lifeCalculatorSchema = z.object({
  age: z.coerce.number().int().min(18).max(65),
  annualIncomeInr: z.coerce.number().min(150000).max(100000000),
  sumAssuredInr: z.coerce.number().min(500000).max(50000000),
  policyTermYears: z.coerce.number().int().min(5).max(40),
  occupation: z.enum(["salaried", "self_employed", "hazardous"]),
  smoker: z.boolean().default(false),
  frequency: z.enum(["Annual", "Half-Yearly", "Monthly"]).default("Annual"),
  riders: z.array(z.string()).default([]),
});

export const carCalculatorSchema = z.object({
  manufacturer: z.string().trim().min(2),
  model: z.string().trim().min(1),
  registrationYear: z.coerce.number().int().min(2005).max(2027),
  fuelType: z.enum(["Petrol", "Diesel", "CNG", "Electric"]),
  zone: z.enum(["Zone A (Metro)", "Zone B (Rest of India)"]),
  idvInr: z.coerce.number().min(100000).max(15000000),
  coverType: z.enum(["comprehensive", "own_damage", "third_party"]),
  ncbPercent: z.coerce.number().int().min(0).max(50).default(0),
  addons: z.array(z.string()).default([]),
});

export const bikeCalculatorSchema = z.object({
  manufacturer: z.string().trim().min(2),
  model: z.string().trim().min(1),
  registrationYear: z.coerce.number().int().min(2005).max(2027),
  engineCc: z.enum(["up_to_150cc", "150_to_350cc", "above_350cc"]),
  location: z.string().trim().min(2),
  idvInr: z.coerce.number().min(15000).max(2500000),
  coverType: z.enum(["comprehensive", "own_damage", "third_party"]),
  addons: z.array(z.string()).default([]),
});

export const travelCalculatorSchema = z.object({
  travelType: z.enum(["domestic", "international", "student", "multi_trip"]),
  destination: z.string().trim().min(2),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  travellersCount: z.coerce.number().int().min(1).max(10),
  oldestTravellerAge: z.coerce.number().int().min(1).max(85),
  coverageLevel: z.enum(["standard", "enhanced", "comprehensive"]).default("standard"),
});

export const homeCalculatorSchema = z.object({
  location: z.string().trim().min(2),
  propertyType: z.enum(["apartment", "independent_house", "tenant"]),
  buildingValueInr: z.coerce.number().min(0).max(100000000),
  contentsValueInr: z.coerce.number().min(50000).max(25000000),
  constructionType: z.enum(["pucca_rcc", "semi_pucca"]),
  durationYears: z.coerce.number().int().min(1).max(5),
  protections: z.array(z.string()).default([]),
});

export const businessCalculatorSchema = z.object({
  businessCategory: z.enum(["it_saas", "retail_trade", "manufacturing", "healthcare_clinic", "consulting"]),
  location: z.string().trim().min(2),
  annualTurnoverInr: z.coerce.number().min(500000).max(1000000000),
  assetValueInr: z.coerce.number().min(100000).max(500000000),
  employeeCount: z.coerce.number().int().min(1).max(5000),
  requiredCoverage: z.enum(["cyber", "public_liability", "commercial_property", "employee_health", "professional_indemnity"]),
});

export const personalAccidentCalculatorSchema = z.object({
  age: z.coerce.number().int().min(18).max(70),
  occupationClass: z.enum(["class_1_desk", "class_2_field", "class_3_industrial"]),
  sumInsuredInr: z.coerce.number().min(500000).max(25000000),
  includeTemporaryDisability: z.boolean().default(true),
});

export const educationCalculatorSchema = z.object({
  childAge: z.coerce.number().int().min(0).max(17),
  targetCollegeAge: z.coerce.number().int().min(16).max(25),
  targetCorpusInr: z.coerce.number().min(500000).max(50000000),
  parentAge: z.coerce.number().int().min(21).max(60),
});

export const pensionCalculatorSchema = z.object({
  currentAge: z.coerce.number().int().min(22).max(65),
  retirementAge: z.coerce.number().int().min(50).max(75),
  desiredMonthlyPensionInr: z.coerce.number().min(10000).max(500000),
  annuityType: z.enum(["life_annuity", "joint_life", "return_of_purchase_price"]),
});

export const cropCalculatorSchema = z.object({
  state: z.string().trim().min(2),
  season: z.enum(["Kharif", "Rabi", "Commercial_Horticulture"]),
  sumInsuredInr: z.coerce.number().min(10000).max(5000000),
  hectares: z.coerce.number().min(0.5).max(100),
});
