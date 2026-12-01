export interface CategoryDefinition {
  slug: string;
  routeSlug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  overview: string;
  heroImage: string;
  heroImageAlt: string;
  iconName: string;
  calculatorSlug: string;
  benefits: string[];
  coverageScope: string[];
  eligibility: string;
  exclusions: string[];
  documentChecklist: Array<{ name: string; description: string; required: boolean }>;
  faqs: Array<{ question: string; answer: string }>;
}

export const CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    slug: "health",
    routeSlug: "health-insurance",
    name: "Health Insurance",
    shortName: "Health",
    tagline: "Hospitalization, family floater & critical illness cover",
    description:
      "Compare individual, family floater, senior citizen, critical illness, top-up, super top-up, and group health plans with transparent waiting periods and sub-limits.",
    overview:
      "Health insurance protects individuals and families against rising medical and hospitalization expenses in India. Policies typically cover in-patient hospitalization, daycare procedures, pre- and post-hospitalization costs, and emergency ambulance charges, subject to policy terms, waiting periods, and sub-limits.",
    heroImage: "/images/categories/health.svg",
    heroImageAlt: "Medical shield and healthcare protection illustration",
    iconName: "HeartPulse",
    calculatorSlug: "health",
    benefits: [
      "Cashless hospitalization across insurer-empaneled network hospitals",
      "Pre-hospitalization (typically 30–60 days) and post-hospitalization (60–180 days) expenses",
      "Daycare procedures requiring less than 24-hour admission",
      "Optional sum insured restoration and annual preventive health check-ups",
    ],
    coverageScope: [
      "Room rent, ICU charges, surgeon & doctor fees, diagnostics, and medicines",
      "Individual and family floater variants sharing one collective sum insured",
      "Senior citizen plans, lump-sum critical illness covers, and deductible top-up layers",
      "AYUSH inpatient hospitalization where specified by policy wording",
    ],
    eligibility:
      "Typically entry ages 18–65 years for adults (senior plans up to 75–80+ years) and dependent children from 91 days to 25 years. Medical screening may apply depending on age and sum insured.",
    exclusions: [
      "Initial 30-day waiting period (except accidental injuries)",
      "Specific illness waiting period (commonly 24 months) and pre-existing disease wait (24–48 months)",
      "Elective cosmetic surgery, experimental treatments, and non-medical consumables unless covered by rider",
      "Treatment outside India unless an international rider/plan applies",
    ],
    documentChecklist: [
      { name: "Hospital Bills & Final Breakup", description: "Itemized hospital invoice and payment receipts", required: true },
      { name: "Discharge Summary", description: "Signed summary stating diagnosis, admission dates, and clinical course", required: true },
      { name: "Medical & Lab Investigation Reports", description: "Pathology, radiology, and diagnostic reports", required: true },
      { name: "Doctor Prescriptions & Pharmacy Bills", description: "Treating doctor prescriptions supporting pharmacy invoices", required: true },
      { name: "Insurer-Specific Claim Form & KYC", description: "Duly signed claim form and policyholder/patient ID", required: false },
    ],
    faqs: [
      {
        question: "What is the difference between a top-up and super top-up plan?",
        answer:
          "A regular top-up applies the deductible separately to each individual hospitalization claim, whereas a super top-up considers cumulative medical bills across the entire policy year.",
      },
      {
        question: "How do room-rent limits affect claim payouts?",
        answer:
          "If a policyholder opts for a room category costlier than the policy room-rent limit, insurers typically apply a proportionate deduction across associated hospitalization charges.",
      },
    ],
  },
  {
    slug: "life",
    routeSlug: "life-insurance",
    name: "Life Insurance",
    shortName: "Life",
    tagline: "Term protection, savings, child & retirement security",
    description:
      "Understand pure term life, whole life, endowment, money-back, ULIPs, child education plans, and pension/retirement contracts.",
    overview:
      "Life insurance provides financial protection for dependents against the risk of premature death while certain savings-linked contracts also offer maturity or periodic survival benefits over long policy terms.",
    heroImage: "/images/categories/life.svg",
    heroImageAlt: "Family umbrella and financial protection shield illustration",
    iconName: "ShieldCheck",
    calculatorSlug: "life",
    benefits: [
      "Financial income replacement and liability protection for nominees",
      "Flexible payout structures: lump sum, monthly income, or milestone payouts",
      "Optional riders for accidental death, critical illness, and waiver of premium",
      "Long-term savings and retirement accumulation options depending on plan type",
    ],
    coverageScope: [
      "Pure risk Term Life contracts and Whole Life protection up to age 99/100",
      "Endowment and Money-Back survival benefit structures",
      "Unit Linked Insurance Plans (ULIPs) combining insurance cover and market-linked funds",
      "Child milestone and retirement/annuity plans",
    ],
    eligibility:
      "Generally 18–65 years at entry subject to financial underwriting, income proof, occupation classification, and health/lifestyle disclosures.",
    exclusions: [
      "First-year suicide exclusion clause per standard IRDAI-governed policy terms",
      "Non-disclosure or misrepresentation of material health/smoking/occupation facts",
      "Specific rider exclusions (e.g., self-inflicted injury or hazardous adventure sports)",
    ],
    documentChecklist: [
      { name: "Death Certificate (where applicable)", description: "Municipal or statutory death certificate", required: true },
      { name: "Policy Schedule / Details", description: "Policy number and contract document", required: true },
      { name: "Claimant Identification & Bank Details", description: "Nominee PAN/Aadhaar KYC and NEFT cancelled cheque", required: true },
      { name: "Medical / Hospital / FIR Records", description: "Attending physician certificate or FIR for accidental claims", required: false },
    ],
    faqs: [
      {
        question: "Does a pure term life plan pay anything on survival?",
        answer:
          "Standard pure term plans have no maturity value if the insured survives the policy term, unless a specific Return of Premium variant was selected at purchase.",
      },
      {
        question: "Are ULIP returns guaranteed?",
        answer:
          "No. In ULIPs, investment risk in the chosen market-linked funds is borne by the policyholder.",
      },
    ],
  },
  {
    slug: "car",
    routeSlug: "car-insurance",
    name: "Car Insurance",
    shortName: "Car",
    tagline: "Third-party, own-damage & comprehensive four-wheeler cover",
    description:
      "Compare statutory third-party, standalone own-damage, and comprehensive car policies with Zero Depreciation, RSA, and Engine Protection add-ons.",
    overview:
      "Motor car insurance protects vehicle owners in India against mandatory third-party legal liability and, under comprehensive or own-damage policies, against financial loss caused by accidents, theft, fire, or natural calamities.",
    heroImage: "/images/categories/car.svg",
    heroImageAlt: "Car safety and comprehensive motor coverage illustration",
    iconName: "Car",
    calculatorSlug: "car",
    benefits: [
      "Mandatory compliance under the Motor Vehicles Act for third-party liability",
      "Own-damage protection based on Insured Declared Value (IDV)",
      "No-Claim Bonus (NCB) discount progression up to 50% on claim-free renewals",
      "Specialized add-ons including Zero Depreciation, Roadside Assistance & Engine Protection",
    ],
    coverageScope: [
      "Third-party bodily injury, death, and property damage liability",
      "Accidental collision, fire, explosion, lightning, self-ignition, and theft",
      "Flood, storm, landslide, earthquake, and transit damage under comprehensive/OD plans",
      "Optional Personal Accident cover for owner-driver and unnamed passengers",
    ],
    eligibility:
      "Private four-wheelers registered in India with valid Registration Certificate (RC) and PUC. Lapsed policies typically require physical/digital inspection prior to own-damage renewal.",
    exclusions: [
      "Driving without a valid driving licence or under the influence of alcohol/intoxicants",
      "Normal wear and tear, mechanical/electrical breakdown (unless specific add-on applies)",
      "Consequential damage (e.g., driving through waterlogged roads without Engine Protection)",
      "Commercial hire/reward use under a private car policy",
    ],
    documentChecklist: [
      { name: "Valid Driving Licence", description: "Licence of the person driving during the incident", required: true },
      { name: "Vehicle Registration Certificate (RC)", description: "Valid RC copy matching policy registration", required: true },
      { name: "Accident Photographs & Repair Estimate", description: "Clear photos and workshop cost estimate", required: true },
      { name: "Police Report / FIR (where applicable)", description: "Required for theft, third-party injury, or major incidents", required: false },
    ],
    faqs: [
      {
        question: "What does Zero Depreciation cover?",
        answer:
          "Standard comprehensive policies deduct depreciation on replaced plastic, rubber, glass, and metal parts. A Zero Depreciation add-on reduces or removes those part-depreciation deductions during eligible claims.",
      },
      {
        question: "What happens if I miss renewal beyond 90 days?",
        answer:
          "Accumulated No-Claim Bonus (NCB) is typically forfeited if a motor policy remains lapsed beyond 90 days from expiry.",
      },
    ],
  },
  {
    slug: "bike",
    routeSlug: "bike-insurance",
    name: "Bike Insurance",
    shortName: "Bike",
    tagline: "Two-wheeler third-party, comprehensive & rider protection",
    description:
      "Explore two-wheeler third-party, own-damage, comprehensive, personal accident cover, and essential add-ons for scooters and motorcycles.",
    overview:
      "Two-wheeler insurance protects motorcycles, scooters, and electric two-wheelers against statutory third-party liabilities as well as accidental damage, theft, fire, and natural calamities under comprehensive plans.",
    heroImage: "/images/categories/bike.svg",
    heroImageAlt: "Two-wheeler scooter and motorcycle insurance protection illustration",
    iconName: "Bike",
    calculatorSlug: "bike",
    benefits: [
      "Statutory Motor Vehicles Act third-party protection",
      "Theft, fire, and accident own-damage coverage based on IDV",
      "Personal Accident cover for owner-driver where applicable",
      "No-Claim Bonus retention and multi-year renewal convenience",
    ],
    coverageScope: [
      "Third-party injury/death & property damage liability",
      "Comprehensive own-damage & total theft protection",
      "Optional Zero Depreciation, Roadside Assistance, and Engine Cover add-ons",
    ],
    eligibility:
      "Registered scooters, motorcycles, and electric two-wheelers in India with valid RC and owner KYC.",
    exclusions: [
      "Riding without a valid licence or valid helmet/compliance rules where applicable",
      "Riding under intoxication, racing, speed testing, or commercial delivery use on private policy",
      "Mechanical wear and tear or unapproved electrical modifications",
    ],
    documentChecklist: [
      { name: "Rider Driving Licence", description: "Valid two-wheeler driving licence", required: true },
      { name: "Two-Wheeler RC", description: "Vehicle registration certificate", required: true },
      { name: "Damage Photographs & Estimate", description: "Incident photos and authorized workshop quote", required: true },
      { name: "Police FIR / Untraced Report", description: "Mandatory for theft or third-party accidents", required: false },
    ],
    faqs: [
      {
        question: "Is Personal Accident cover mandatory for bike owners?",
        answer:
          "Owner-drivers must hold a valid Personal Accident cover of INR 15 Lakhs unless they already possess an existing standalone PA policy covering motor accidents.",
      },
    ],
  },
  {
    slug: "travel",
    routeSlug: "travel-insurance",
    name: "Travel Insurance",
    shortName: "Travel",
    tagline: "Domestic, international, student, family & multi-trip cover",
    description:
      "Protect domestic and international trips with emergency medical expenses, trip cancellation, baggage loss, flight delay, and passport loss support.",
    overview:
      "Travel insurance safeguards travellers against unforeseen emergencies away from home, including overseas medical hospitalization, emergency evacuation, flight delays, checked-in baggage loss, and trip interruptions.",
    heroImage: "/images/categories/travel.svg",
    heroImageAlt: "Global travel protection and passport shield illustration",
    iconName: "Plane",
    calculatorSlug: "travel",
    benefits: [
      "Emergency medical hospitalization & evacuation overseas",
      "Trip cancellation, curtailment, and missed connection compensation",
      "Checked-in baggage delay/loss and passport loss assistance",
      "Tailored options for students, families, senior travellers, and frequent flyers",
    ],
    coverageScope: [
      "Single-trip domestic and international plans (including Schengen-compliant variants)",
      "University student travel plans covering study interruption and sponsor protection",
      "Annual multi-trip cover for frequent business travellers",
    ],
    eligibility:
      "Indian residents departing from India prior to trip start date; age caps vary across student, family, and senior citizen variants.",
    exclusions: [
      "Travelling against medical advice or specifically for overseas medical treatment",
      "Undeclared pre-existing medical conditions (except life-threatening emergencies if specified)",
      "Unattended baggage loss or adventure sports without specific extension",
      "Travel to sanctioned or restricted destinations per insurer schedule",
    ],
    documentChecklist: [
      { name: "Travel Tickets & Itinerary", description: "Confirmed flight/rail tickets and boarding passes", required: true },
      { name: "Medical Records & Bills", description: "Overseas hospital discharge summary and receipts", required: false },
      { name: "Delay / Cancellation Evidence", description: "Official airline cancellation or delay confirmation", required: false },
      { name: "Baggage PIR & Passport Pages", description: "Airline Property Irregularity Report and passport stamps", required: false },
    ],
    faqs: [
      {
        question: "When should I buy international travel insurance?",
        answer:
          "Travel insurance must be purchased prior to departing India so coverage begins cleanly upon border departure.",
      },
    ],
  },
  {
    slug: "home",
    routeSlug: "home-insurance",
    name: "Home Insurance",
    shortName: "Home",
    tagline: "Structure, contents, tenant, fire & burglary protection",
    description:
      "Safeguard residential structure, household contents, tenant belongings, and valuables against fire, natural disasters, and burglary.",
    overview:
      "Home insurance protects residential buildings and household contents against fire, lightning, flood, earthquake, storm, and burglary risks for both homeowners and tenants.",
    heroImage: "/images/categories/home.svg",
    heroImageAlt: "Residential home shield and property protection illustration",
    iconName: "Home",
    calculatorSlug: "home",
    benefits: [
      "Reinstatement protection for building structure and home contents",
      "Natural disaster cover including flood, cyclone, storm, and earthquake",
      "Burglary & housebreaking cover for appliances, furniture, and valuables",
      "Optional alternate accommodation expenses if home becomes uninhabitable",
    ],
    coverageScope: [
      "Standalone building structure, contents-only, or comprehensive combined plans",
      "Tenant insurance for rented apartments focusing on contents and legal liability",
      "Standard fire & special perils + burglary endorsements",
    ],
    eligibility:
      "Homeowners, landlords, housing societies, and residential tenants for pucca/RCC residential constructions in India.",
    exclusions: [
      "Normal wear and tear, gradual seepage, or poor maintenance",
      "Unoccupied home beyond specified continuous days (often 30–60 days) without intimation",
      "Kutcha structures and unscheduled high-value jewellery/art beyond sub-limits",
    ],
    documentChecklist: [
      { name: "Proof of Ownership or Occupancy", description: "Sale deed, property tax bill, or registered rental agreement", required: true },
      { name: "Photographs of Damage", description: "Clear photos of affected structure or damaged items", required: true },
      { name: "Repair Estimates & Contents Inventory", description: "Contractor repair quote and itemized contents valuation", required: true },
      { name: "Fire / Police Incident Report", description: "Official FIR or fire brigade report where applicable", required: false },
    ],
    faqs: [
      {
        question: "Should building sum insured match market resale price?",
        answer:
          "No. Home structure sum insured is calculated based on reconstruction cost (built-up area × construction rate per sq. ft.), excluding land value.",
      },
    ],
  },
  {
    slug: "business",
    routeSlug: "business-insurance",
    name: "Business Insurance",
    shortName: "Business",
    tagline: "Commercial property, liability, cyber, marine & employee cover",
    description:
      "Explore commercial property, fire, marine cargo, public liability, professional indemnity, cyber, business interruption, and employee group health covers.",
    overview:
      "Business insurance helps Indian enterprises, MSMEs, startups, and professionals transfer operational, property, transit, liability, cyber, and workforce health risks.",
    heroImage: "/images/categories/business.svg",
    heroImageAlt: "Commercial towers and business enterprise insurance illustration",
    iconName: "Building2",
    calculatorSlug: "business",
    benefits: [
      "Protects physical offices, warehouses, plant/machinery, and stock against fire and perils",
      "Covers legal defense and third-party compensation under public & professional liability",
      "Incident response & breach recovery support under Cyber Insurance",
      "Retains talent with Group Health Insurance for employees",
    ],
    coverageScope: [
      "Commercial Property, Fire, Marine Cargo, and Business Interruption",
      "Public Liability, Professional Indemnity, and Cyber Risk",
      "Employee Group Health and Commercial Fleet Vehicle coverage",
    ],
    eligibility:
      "Registered proprietorships, partnerships, LLPs, private/public limited companies, clinics, and professionals operating in India.",
    exclusions: [
      "Intentional acts, fraud, fines/penalties not insurable by law",
      "Prior known claims or incidents occurring before the retroactive policy date",
      "Uninsured war, nuclear risks, or unapproved hazardous storage",
    ],
    documentChecklist: [
      { name: "Business Registration & GST", description: "Certificate of incorporation, GST certificate, or partnership deed", required: true },
      { name: "Loss Assessment & Surveyor Report", description: "Formal valuation of damaged assets or interrupted revenue", required: true },
      { name: "Financial Records / Invoices", description: "Stock registers, ledgers, invoices, or IT incident logs", required: true },
      { name: "Incident / Legal / Police Notices", description: "FIR, third-party legal notice, or CERT-In report as applicable", required: false },
    ],
    faqs: [
      {
        question: "Can startups calculate an exact commercial quote instantly?",
        answer:
          "Commercial lines like Cyber, Professional Indemnity, and Business Interruption require insurer underwriting review of turnover, contracts, and security controls. Use our estimator for an illustrative baseline and submit an enquiry for formal underwriting.",
      },
    ],
  },
  {
    slug: "additional",
    routeSlug: "additional-insurance",
    name: "Additional Insurance Products",
    shortName: "Additional",
    tagline: "Crop, education, pension/annuity & personal accident protection",
    description:
      "Explore specialized protection solutions including crop yield cover, child education continuity, retirement annuities, and personal accident coverage.",
    overview:
      "Beyond mainstream lines, specialized protection categories address agricultural yield uncertainties, academic continuity, post-retirement lifelong pension streams, and 24x7 accidental disability protection.",
    heroImage: "/images/categories/additional.svg",
    heroImageAlt: "Specialized crop, education, pension and accident insurance illustration",
    iconName: "Layers",
    calculatorSlug: "additional",
    benefits: [
      "Crop insurance cushioning seasonal yield loss for eligible farmers",
      "Education milestone security with parent waiver-of-premium safeguards",
      "Guaranteed-rate annuity structures for lifelong post-retirement income",
      "Standalone Personal Accident cover for accidental death and disability",
    ],
    coverageScope: [
      "Crop Insurance (notified crops/seasons)",
      "Education Insurance (milestone funding & parent protection)",
      "Pension and Annuity Insurance (immediate & deferred)",
      "Personal Accident Insurance (accidental death, PTD, PPD, weekly TTD)",
    ],
    eligibility:
      "Eligibility varies by product: farmers in notified crop areas, parents aged 21–60, retirees/pre-retirees, and earning individuals aged 18–70.",
    exclusions: [
      "Product availability depends on specific participating insurers and state notifications",
      "Self-inflicted injury, war, and non-notified agricultural perils excluded",
    ],
    documentChecklist: [
      { name: "Identity & KYC Records", description: "Aadhaar/PAN and bank account verification", required: true },
      { name: "Category-Specific Proof", description: "Land/sowing record (Crop), medical/FIR (PA), or age/annuity contract", required: true },
    ],
    faqs: [
      {
        question: "Are all specialized products offered by every insurer?",
        answer:
          "No. Availability varies significantly by insurer licence scope, state government crop notifications, and underwriting rules.",
      },
    ],
  },
];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORY_DEFINITIONS.find(
    (c) => c.slug === slug || c.routeSlug === slug
  );
}
