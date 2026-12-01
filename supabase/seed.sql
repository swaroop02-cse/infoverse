-- ============================================================
-- INFOVERSE — Development & Demo Seed Data
-- All demo providers, plans, and rules are explicitly labeled:
-- "DEMO DATA – NOT AN ACTUAL INSURANCE OFFER."
-- ============================================================

-- 1. Demo Insurance Providers (No fabricated real-world insurer partnerships)
insert into public.insurance_providers (id, name, slug, description, support_email, support_phone, website_url, irdai_reg_note, integration_status, is_demo, is_active)
values
  ('11111111-1111-4111-8111-111111111101', 'Sentinel Demo Health Assurance', 'sentinel-demo-health', 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample health and medical protection plans for platform demonstration.', 'support@sentinel-demo.example', '+91-0000-111-001', 'https://example.com/sentinel-demo', 'Demo configuration only — not an IRDAI-licensed entity.', 'SANDBOX', true, true),
  ('11111111-1111-4111-8111-111111111102', 'Horizon Demo Life Assurance', 'horizon-demo-life', 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample term life, endowment, and retirement plan records for demonstration.', 'support@horizon-demo.example', '+91-0000-111-002', 'https://example.com/horizon-demo', 'Demo configuration only — not an IRDAI-licensed entity.', 'SANDBOX', true, true),
  ('11111111-1111-4111-8111-111111111103', 'Aegis Demo Motor & General', 'aegis-demo-motor', 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample car, two-wheeler, home, and general protection plans for demonstration.', 'support@aegis-demo.example', '+91-0000-111-003', 'https://example.com/aegis-demo', 'Demo configuration only — not an IRDAI-licensed entity.', 'SANDBOX', true, true),
  ('11111111-1111-4111-8111-111111111104', 'Voyager Demo Travel & Commercial', 'voyager-demo-commercial', 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample travel, cyber, business, and specialty protection plans for demonstration.', 'support@voyager-demo.example', '+91-0000-111-004', 'https://example.com/voyager-demo', 'Demo configuration only — not an IRDAI-licensed entity.', 'MANUAL', true, true)
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description,
    is_demo = true;

-- 2. Insurance Categories
insert into public.insurance_categories (id, slug, name, route_slug, tagline, description, hero_image, hero_image_alt, icon_name, display_order, is_active)
values
  ('22222222-2222-4222-8222-222222222201', 'health', 'Health Insurance', 'health-insurance', 'Hospitalization, family floater & critical illness cover', 'Explore individual, family floater, senior citizen, critical illness, top-up, and group health plans with clear waiting period and sub-limit comparisons.', '/images/categories/health.svg', 'Illustration representing health insurance family care and medical coverage', 'HeartPulse', 1, true),
  ('22222222-2222-4222-8222-222222222202', 'life', 'Life Insurance', 'life-insurance', 'Term protection, savings, child & retirement security', 'Compare term life, whole life, endowment, money-back, ULIP, child, and retirement protection options tailored to long-term financial goals.', '/images/categories/life.svg', 'Illustration representing life insurance financial protection for families', 'ShieldCheck', 2, true),
  ('22222222-2222-4222-8222-222222222203', 'car', 'Car Insurance', 'car-insurance', 'Third-party, own-damage & comprehensive four-wheeler cover', 'Protect your private car with third-party liability, own-damage, IDV protection, No-Claim Bonus retention, and add-ons like zero depreciation.', '/images/categories/car.svg', 'Illustration representing car insurance protection and roadside support', 'Car', 3, true),
  ('22222222-2222-4222-8222-222222222204', 'bike', 'Bike Insurance', 'bike-insurance', 'Two-wheeler third-party, comprehensive & rider cover', 'Discover comprehensive and third-party two-wheeler insurance options with personal accident cover, engine protection, and renewal tracking.', '/images/categories/bike.svg', 'Illustration representing two-wheeler bike insurance protection', 'Bike', 4, true),
  ('22222222-2222-4222-8222-222222222205', 'travel', 'Travel Insurance', 'travel-insurance', 'Domestic, international, student & multi-trip cover', 'Safeguard domestic and international journeys against medical emergencies, trip cancellations, baggage delays, and passport loss.', '/images/categories/travel.svg', 'Illustration representing domestic and international travel insurance', 'Plane', 5, true),
  ('22222222-2222-4222-8222-222222222206', 'home', 'Home Insurance', 'home-insurance', 'Structure, contents, fire, burglary & disaster protection', 'Protect residential buildings, tenant belongings, furniture, and valuables against fire, natural disasters, and burglary.', '/images/categories/home.svg', 'Illustration representing home structure and contents insurance protection', 'Home', 6, true),
  ('22222222-2222-4222-8222-222222222207', 'business', 'Business Insurance', 'business-insurance', 'Commercial property, liability, cyber & employee cover', 'Compare commercial property, marine, public liability, professional indemnity, cyber risk, and employee group health protection.', '/images/categories/business.svg', 'Illustration representing commercial and enterprise business insurance', 'Building2', 7, true),
  ('22222222-2222-4222-8222-222222222208', 'additional', 'Additional Insurance', 'additional-insurance', 'Crop, education, pension & personal accident cover', 'Specialized protection modules covering agricultural crop risk, higher-education continuity, annuity pensions, and personal accident.', '/images/categories/additional.svg', 'Illustration representing specialized crop, education, pension, and personal accident insurance', 'Layers', 8, true)
on conflict (slug) do update
set name = excluded.name,
    tagline = excluded.tagline,
    description = excluded.description,
    hero_image = excluded.hero_image,
    display_order = excluded.display_order;

-- 3. Sample Insurance Policies (Clearly Marked Demo Data)
insert into public.insurance_policies (
  id, provider_id, category_id, plan_code, name, slug, tagline, description,
  annual_premium_inr, payment_frequency, sum_insured_inr, duration_months,
  eligibility_summary, waiting_period_text, deductible_text, copayment_text,
  sub_limits_text, room_rent_limit_text, renewal_terms, claim_process_summary,
  important_terms, coverage_highlights, addons_available, is_demo, demo_label, is_featured, is_published
)
values
  (
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    'DEMO-HLTH-BASIC-01',
    'Health Secure Basic (Demo)',
    'health-secure-basic-demo',
    'Essential individual hospitalization cover for urban & semi-urban adults',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample individual health insurance plan illustrating standard inpatient hospitalization, daycare procedures, and pre/post hospitalization cover.',
    8499.00, 'Annual', 500000.00, 12,
    'Individuals aged 18–65 years; pre-policy medical checkup may apply above age 45.',
    '30 days initial waiting; 24 months specific illnesses; 36 months pre-existing diseases.',
    'INR 0 voluntary deductible (optional deductible variants unavailable in basic tier)',
    '10% co-payment applicable if entry age exceeds 60 years.',
    'Cataract sub-limit up to INR 40,000 per eye (sample term).',
    'Single private AC room up to 1% of sum insured per day.',
    'Lifelong renewal subject to timely premium payment within 30-day grace period.',
    'Cashless request at network hospitals or reimbursement claim submission within 15 days of discharge.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Estimates and terms shown are illustrative sample configurations.',
    '["In-patient hospitalization", "30-day pre & 60-day post hospitalization", "Daycare treatments covered", "Annual preventive health check-up"]'::jsonb,
    '["Critical Illness Rider", "Hospital Cash Allowance", "Room Rent Upgrade"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    'DEMO-HLTH-FAM-02',
    'Family Care Plus (Demo)',
    'family-care-plus-demo',
    'Comprehensive family floater cover for self, spouse and dependent children',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample family floater health plan demonstrating shared sum insured, restoration benefit, and maternity rider options.',
    16900.00, 'Annual', 1000000.00, 12,
    'Adults 18–65 years; dependent children 91 days to 25 years.',
    '30 days initial waiting; 24 months named ailments; 36 months pre-existing conditions.',
    'INR 0 compulsory deductible.',
    'No co-payment for entry ages under 60 years.',
    'No room-wise sub-limit on standard procedures; modern treatment limits apply per policy wording.',
    'Any room category up to Single Private AC Room without proportionate deduction.',
    'Lifelong renewal; family floater continuation option for turning-25 dependents.',
    'Pre-authorization desk for planned hospitalization (48h prior) or 24h emergency intimation.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample terms for platform evaluation only.',
    '["Shared INR 10 Lakh family floater", "100% Sum Insured restoration once per year", "60-day pre & 90-day post hospitalization", "Domiciliary hospitalization support"]'::jsonb,
    '["Super Top-up Booster", "Maternity & Newborn Cover", "Personal Accident Add-on"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    'DEMO-HLTH-SNR-03',
    'Senior Care Shield (Demo)',
    'senior-care-shield-demo',
    'Tailored health protection structure for senior citizens aged 60+',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample senior citizen health plan illustrating co-payment clauses, chronic care monitoring, and AYUSH hospitalization cover.',
    24500.00, 'Annual', 750000.00, 12,
    'Resident Indian citizens aged 60–80 years.',
    '30 days initial; 24 months pre-existing conditions (sample reduced wait).',
    'Optional INR 25,000 aggregate deductible.',
    '20% standard co-payment on admissible claims.',
    'Joint replacement and cardiac procedure sub-limits apply per schedule.',
    'Twin-sharing room standard; upgrade available via rider.',
    'Lifelong renewal subject to underwriting schedule.',
    'Dedicated reimbursement & cashless document checklist verification.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.',
    '["AYUSH in-patient cover", "Domiciliary medical care", "Annual health screening", "Ambulance cover up to INR 3,000 per event"]'::jsonb,
    '["Co-pay Waiver Add-on", "Critical Illness Rider"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', false, true
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    'DEMO-LIFE-TERM-01',
    'Term Life Protect (Demo)',
    'term-life-protect-demo',
    'Pure level-term life protection with flexible payout modes',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample pure term life assurance structure providing lump-sum or staggered monthly income protection for nominees.',
    12400.00, 'Annual', 10000000.00, 240,
    'Salaried or self-employed individuals aged 18–60 years with verifiable income.',
    '90 days initial waiting for optional critical illness rider; standard suicide exclusion clause applies in Year 1.',
    'Not applicable',
    'Not applicable',
    'Not applicable',
    'Not applicable',
    'Level premium locked for policy term; 30-day annual grace period for revival.',
    'Nominee submits death certificate, policy bond, claimant KYC, and medical records for insurer verification.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Pure term cover carries no maturity benefit unless Return of Premium option is chosen.',
    '["INR 1 Crore sample sum assured", "Lump sum or monthly income nominee payout", "Terminal illness accelerated benefit (sample)", "Optional accidental death benefit rider"]'::jsonb,
    '["Accidental Death Benefit Rider", "Waiver of Premium on Disability", "Critical Illness Accelerated Rider"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    'DEMO-LIFE-ENDOW-02',
    'Future Savings Endowment (Demo)',
    'future-savings-endowment-demo',
    'Long-term disciplined savings paired with life protection cover',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample endowment structure illustrating guaranteed maturity sum assured plus declared non-guaranteed bonuses.',
    48000.00, 'Annual', 1500000.00, 180,
    'Ages 18–55 years; minimum policy term 10 years.',
    'Standard Year 1 policy conditions apply.',
    'Not applicable',
    'Not applicable',
    'Loan and surrender values governed by paid-up policy schedule after 2 full policy years.',
    'Not applicable',
    'Grace period of 30 days (annual/half-yearly/quarterly) or 15 days (monthly).',
    'Maturity claim auto-intimated prior to maturity date; death claim processed via nominee checklist.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Bonuses are illustrative and never guaranteed.',
    '["Life cover throughout 15-year term", "Maturity payout on survival", "Policy loan eligibility after 2 years (sample)", "Tax rules subject to prevailing Indian tax law"]'::jsonb,
    '["Waiver of Premium Rider", "Accidental Rider"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', false, true
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    '11111111-1111-4111-8111-111111111103',
    '22222222-2222-4222-8222-222222222203',
    'DEMO-CAR-COMP-01',
    'Motor Secure (Demo)',
    'motor-secure-demo',
    'Comprehensive four-wheeler protection combining third-party & own-damage cover',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample private car comprehensive plan illustrating Insured Declared Value (IDV), No-Claim Bonus (NCB), and add-on choices.',
    11850.00, 'Annual', 650000.00, 12,
    'Private cars with valid RC and PUC certificate registered in India.',
    'No waiting period; pre-inspection mandatory if existing policy has lapsed.',
    'Compulsory deductible INR 1,000 (up to 1500cc) or INR 2,000 (above 1500cc).',
    'Depreciation applies on plastic/rubber/glass parts unless Zero Depreciation add-on is opted.',
    'Third-party property damage statutory cap applies per Motor Vehicles Act.',
    'Not applicable',
    'Annual renewal with NCB progression (20%–50%) for claim-free years.',
    'Immediate claim intimation, surveyor inspection at garage, and cashless or reimbursement settlement by insurer.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Compulsory PA owner-driver cover governed by valid driving licence rules.',
    '["Third-party legal liability cover", "Own-damage against collision, fire & theft", "Natural calamity protection", "NCB protection option"]'::jsonb,
    '["Zero Depreciation", "Engine & Gearbox Protection", "24x7 Roadside Assistance", "Return to Invoice"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    '11111111-1111-4111-8111-111111111103',
    '22222222-2222-4222-8222-222222222203',
    'DEMO-CAR-TP-02',
    'Car Third-Party Shield (Demo)',
    'car-third-party-shield-demo',
    'Statutory third-party liability protection for private cars',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample third-party-only motor liability plan covering third-party bodily injury, death, and property damage.',
    3416.00, 'Annual', 750000.00, 12,
    'All registered private cars requiring mandatory statutory third-party motor insurance.',
    'Zero waiting period.',
    'Not applicable for third-party liability.',
    'Not applicable',
    'Third-party property damage capped at INR 7.5 Lakhs; injury/death adjudicated by MACT.',
    'Not applicable',
    'Annual renewal; does not cover damage to the insured vehicle itself.',
    'Report accident to police (FIR) and notify insurer with third-party claim notice.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Own-damage repairs are NOT covered under third-party plans.',
    '["Mandatory Motor Vehicles Act compliance", "Third-party bodily injury & death legal liability", "Third-party property damage cover"]'::jsonb,
    '["Compulsory Personal Accident Owner-Driver Cover"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', false, true
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    '11111111-1111-4111-8111-111111111103',
    '22222222-2222-4222-8222-222222222204',
    'DEMO-BIKE-COMP-01',
    'Two-Wheeler Protect (Demo)',
    'two-wheeler-protect-demo',
    'Comprehensive scooter and motorcycle protection with rider cover',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample comprehensive two-wheeler policy illustrating own-damage, theft, third-party liability, and roadside assistance.',
    1950.00, 'Annual', 85000.00, 12,
    'Motorcycles and scooters with valid RC and driving licence.',
    'Zero waiting period (inspection required for lapsed renewals).',
    'Compulsory deductible INR 100 per own-damage claim.',
    'Standard part depreciation applies unless Zero Depreciation add-on is chosen.',
    'PA Owner-Driver limit up to INR 15 Lakhs when opted.',
    'Not applicable',
    '1-year or multi-year renewal options; NCB transfer supported.',
    'Upload RC, driving licence, and damage photos for surveyor verification.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.',
    '["Own-damage & theft cover", "Third-party liability cover", "Natural disaster & fire protection", "Optional PA cover"]'::jsonb,
    '["Zero Depreciation", "Roadside Assistance", "Engine Protection", "Pillion Rider Cover"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333309',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222205',
    'DEMO-TRVL-GLB-01',
    'Global Travel Care (Demo)',
    'global-travel-care-demo',
    'International medical emergency, baggage & flight delay protection',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample international travel insurance plan covering emergency hospitalization abroad, trip interruption, and passport loss.',
    2850.00, 'Single Trip', 4000000.00, 1,
    'Indian residents aged 6 months to 70 years departing from India.',
    'Coverage starts upon international departure stamp and ends on return or policy expiry.',
    'Deductible USD 100 equivalent per medical/baggage claim (sample).',
    'Not applicable',
    'Baggage delay, trip cancellation, and passport loss subject to schedule caps.',
    'Not applicable',
    'Single trip extendable prior to expiry subject to insurer approval; multi-trip annual option available.',
    '24x7 travel assistance helpline; retain airline irregularity report and medical bills.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Pre-existing condition coverage restricted unless life-threatening emergency specified.',
    '["Emergency medical & dental abroad", "Emergency medical evacuation", "Checked baggage loss & delay", "Trip cancellation & passport loss"]'::jsonb,
    '["Adventure Sports Cover", "Home Burglary While Travelling", "Flight Delay Upgrade"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333310',
    '11111111-1111-4111-8111-111111111103',
    '22222222-2222-4222-8222-222222222206',
    'DEMO-HOME-COMP-01',
    'Home Shelter Comprehensive (Demo)',
    'home-shelter-comprehensive-demo',
    'Combined residential structure and household contents protection',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample comprehensive home insurance protecting building structure, appliances, furniture, and personal valuables.',
    4200.00, 'Annual', 3500000.00, 12,
    'Homeowners and residential societies for pucca construction residential buildings.',
    '15 days initial waiting for specific burglary endorsements (sample).',
    'INR 5,000 or 5% of claim amount for Act of God perils (sample).',
    'Not applicable',
    'Jewellery and portable electronics capped at 20% of contents sum insured unless scheduled.',
    'Not applicable',
    'Annual or 3-year/5-year long-term structure renewal.',
    'Submit ownership proof, fire/police report, photographs, and repair/replacement invoices.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Kutcha construction and wilful damage excluded.',
    '["Fire, lightning & explosion cover", "Flood, storm & earthquake perils", "Burglary & housebreaking cover", "Temporary accommodation support"]'::jsonb,
    '["Portable Electronics Cover", "Tenant Legal Liability", "Valuables All-Risk Cover"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', false, true
  ),
  (
    '33333333-3333-4333-8333-333333333311',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222207',
    'DEMO-BIZ-CYB-01',
    'SME Cyber & Liability Guard (Demo)',
    'sme-cyber-liability-guard-demo',
    'Cyber incident response, data breach & commercial liability cover for SMEs',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample commercial risk plan for Indian startups, agencies, and SMEs facing cyber, privacy, and third-party liability exposures.',
    22500.00, 'Annual', 2500000.00, 12,
    'Registered Indian MSMEs, startups, and professional practices.',
    'Retroactive date applies for claims-made liability sections.',
    'INR 25,000 each and every claim excess (sample).',
    'Not applicable',
    'Sub-limits apply for PR crisis management and forensic IT investigation.',
    'Not applicable',
    'Annual renewal based on updated revenue, headcount, and security posture.',
    'Immediate incident hotline escalation, forensic preservation, and formal claim documentation.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.',
    '["Ransomware & cyber extortion response", "Data breach notification costs", "Third-party public liability", "Business interruption indemnity period"]'::jsonb,
    '["Social Engineering Fraud Cover", "Professional Indemnity Extension", "Directors & Officers Extension"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', false, true
  ),
  (
    '33333333-3333-4333-8333-333333333312',
    '11111111-1111-4111-8111-111111111104',
    '22222222-2222-4222-8222-222222222208',
    'DEMO-ADD-PA-01',
    'Personal Accident Plus (Demo)',
    'personal-accident-plus-demo',
    '24x7 worldwide accidental death, disability & income loss protection',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Sample standalone personal accident plan providing capital sums for accidental death, permanent total/partial disability, and weekly temporary disability.',
    1800.00, 'Annual', 2000000.00, 12,
    'Individuals aged 18–65 years across standard occupational risk classes.',
    'Zero waiting period for accidental injuries.',
    'Not applicable',
    'Not applicable',
    'Weekly temporary total disability capped per policy schedule (e.g., up to 100 weeks).',
    'Not applicable',
    'Annual renewal up to age 70.',
    'Notify within 7 days of accident; provide FIR/MLC, medical reports, and disability certificate.',
    'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER. Hazardous adventure sports and self-inflicted injuries excluded.',
    '["Accidental death capital sum", "Permanent total & partial disability", "Weekly temporary disability income", "Child education grant (sample)"]'::jsonb,
    '["Accidental Hospitalization Cover", "Broken Bones Benefit", "Road Ambulance Cover"]'::jsonb,
    true, 'DEMO DATA – NOT AN ACTUAL INSURANCE OFFER.', false, true
  )
on conflict (slug) do update
set name = excluded.name,
    annual_premium_inr = excluded.annual_premium_inr,
    sum_insured_inr = excluded.sum_insured_inr,
    is_demo = true,
    is_published = true;

-- 4. Policy Benefits & Exclusions for Comparison Engine
insert into public.policy_benefits (policy_id, title, description, display_order)
select id, elem, elem, ord
from public.insurance_policies,
lateral jsonb_array_elements_text(coverage_highlights) with ordinality as t(elem, ord)
on conflict do nothing;

insert into public.policy_exclusions (policy_id, title, description, display_order)
values
  ('33333333-3333-4333-8333-333333333301', 'Initial 30-day waiting period', 'Non-accidental hospitalizations during first 30 days are excluded.', 1),
  ('33333333-3333-4333-8333-333333333301', 'Cosmetic & non-medical consumables', 'Elective cosmetic procedures and non-payable consumables excluded unless specified.', 2),
  ('33333333-3333-4333-8333-333333333302', 'Cosmetic, fertility & experimental treatments', 'Excluded unless medically necessary or covered by active rider.', 1),
  ('33333333-3333-4333-8333-333333333302', 'Pre-existing disease waiting period', 'Covered after completing 36 months of continuous renewal.', 2),
  ('33333333-3333-4333-8333-333333333304', 'First-year suicide clause', 'Standard statutory term life exclusion applies during policy Year 1.', 1),
  ('33333333-3333-4333-8333-333333333306', 'Driving without valid licence or under influence', 'Strict policy exclusion across all motor categories.', 1),
  ('33333333-3333-4333-8333-333333333306', 'Normal wear, tear & mechanical breakdown', 'Covered only via specific add-ons where available.', 2),
  ('33333333-3333-4333-8333-333333333309', 'Travelling against medical advice', 'Medical claims resulting from travel contra-indicated by a physician are excluded.', 1)
on conflict do nothing;

-- 5. Category Document Checklists (Claims & Applications)
insert into public.category_document_checklists (category_id, checklist_scope, document_name, description, is_required, display_order)
values
  ('22222222-2222-4222-8222-222222222201', 'CLAIM', 'Hospital Bills & Final Breakup', 'Itemized final hospital bill with receipt numbers.', true, 1),
  ('22222222-2222-4222-8222-222222222201', 'CLAIM', 'Discharge Summary', 'Signed hospital discharge summary showing diagnosis and treatment.', true, 2),
  ('22222222-2222-4222-8222-222222222201', 'CLAIM', 'Medical & Investigation Reports', 'Lab tests, radiology scans, and pathology reports.', true, 3),
  ('22222222-2222-4222-8222-222222222201', 'CLAIM', 'Doctor Prescriptions & Pharmacy Bills', 'Prescriptions matched with stamped pharmacy invoices.', true, 4),
  ('22222222-2222-4222-8222-222222222202', 'CLAIM', 'Death Certificate (where applicable)', 'Municipal or official death certificate for mortality claims.', true, 1),
  ('22222222-2222-4222-8222-222222222202', 'CLAIM', 'Claimant Identity & Bank Proof', 'Nominee KYC and cancelled cheque / NEFT details.', true, 2),
  ('22222222-2222-4222-8222-222222222202', 'CLAIM', 'Policy Schedule & Medical Records', 'Original policy reference and attending physician form.', true, 3),
  ('22222222-2222-4222-8222-222222222203', 'CLAIM', 'Valid Driving Licence', 'Licence of the person driving at the time of incident.', true, 1),
  ('22222222-2222-4222-8222-222222222203', 'CLAIM', 'Vehicle Registration Certificate (RC)', 'Copy of valid vehicle RC.', true, 2),
  ('22222222-2222-4222-8222-222222222203', 'CLAIM', 'Accident Photographs & Repair Estimate', 'Clear damage photos and authorized workshop estimate.', true, 3),
  ('22222222-2222-4222-8222-222222222203', 'CLAIM', 'Police Report / FIR (where applicable)', 'Required for third-party injury, theft, or major collision.', false, 4),
  ('22222222-2222-4222-8222-222222222204', 'CLAIM', 'Driving Licence & Two-Wheeler RC', 'Valid rider licence and registration certificate.', true, 1),
  ('22222222-2222-4222-8222-222222222204', 'CLAIM', 'Damage Photos & Workshop Estimate', 'Images of damaged parts and repair cost estimate.', true, 2),
  ('22222222-2222-4222-8222-222222222204', 'CLAIM', 'Police FIR / Untraced Report (for theft)', 'Mandatory for vehicle theft claims.', false, 3),
  ('22222222-2222-4222-8222-222222222205', 'CLAIM', 'Travel Tickets & Itinerary', 'Flight/rail tickets and boarding passes.', true, 1),
  ('22222222-2222-4222-8222-222222222205', 'CLAIM', 'Medical Records / Delay Evidence', 'Hospital bills or airline Property Irregularity / delay certificate.', true, 2),
  ('22222222-2222-4222-8222-222222222205', 'CLAIM', 'Passport & Visa Stamp Pages', 'Entry/exit immigration pages verifying travel dates.', true, 3),
  ('22222222-2222-4222-8222-222222222206', 'CLAIM', 'Proof of Ownership or Tenancy', 'Sale deed, municipal tax receipt, or registered lease.', true, 1),
  ('22222222-2222-4222-8222-222222222206', 'CLAIM', 'Photographs of Damage & Repair Estimate', 'Photographic proof of loss and contractor estimate.', true, 2),
  ('22222222-2222-4222-8222-222222222206', 'CLAIM', 'Incident / Fire / Police Report & Inventory', 'Official report and itemized damaged contents list.', false, 3),
  ('22222222-2222-4222-8222-222222222207', 'CLAIM', 'Business Registration & GST Details', 'Certificate of incorporation or partnership registration.', true, 1),
  ('22222222-2222-4222-8222-222222222207', 'CLAIM', 'Loss Assessment & Financial Records', 'Surveyor loss estimate, invoices, or forensic IT report.', true, 2),
  ('22222222-2222-4222-8222-222222222208', 'CLAIM', 'Incident Evidence & Supporting KYC', 'Medical/MLC/FIR or crop/academic verification documents depending on product.', true, 1)
on conflict do nothing;

-- 6. Calculator Configurations (Explicit Demo Estimation Rules)
insert into public.calculator_configs (category_slug, title, description, base_rate, rules_json, disclaimer, is_demo, is_active)
values
  ('health', 'Health Insurance Premium Estimator', 'Demo sample calculation model based on age band, city tier, family size, sum insured, and riders.', 0.0140, '{"metroMultiplier": 1.15, "preExistingMultiplier": 1.18, "gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION. Final premium depends on insurer underwriting and medical disclosures.', true, true),
  ('life', 'Life Insurance Premium Estimator', 'Demo sample calculation model based on age, annual income ratio, sum assured, policy term, occupation risk, and smoking status.', 0.0011, '{"smokerMultiplier": 1.45, "highRiskOccupationMultiplier": 1.25, "gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION. Subject to financial and medical underwriting.', true, true),
  ('car', 'Car Insurance Premium Estimator', 'Demo sample calculation model based on IDV, vehicle age, fuel type, registration zone, cover type, and add-ons.', 0.0220, '{"comprehensiveBaseRate": 0.022, "ownDamageRate": 0.017, "thirdPartyFlat": 3416, "gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION. Exact IDV, NCB, and cubic capacity rates vary by insurer.', true, true),
  ('bike', 'Bike Insurance Premium Estimator', 'Demo sample calculation model based on engine cc band, vehicle age, zone, cover type, and add-ons.', 0.0185, '{"thirdPartyUnder150cc": 714, "thirdPartyAbove150cc": 1366, "gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION.', true, true),
  ('travel', 'Travel Insurance Premium Estimator', 'Demo sample calculation model based on destination region, trip duration, traveller ages, and travel type.', 95.0000, '{"internationalPerDay": 145, "domesticPerDay": 45, "seniorMultiplier": 1.65, "gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION.', true, true),
  ('home', 'Home Insurance Premium Estimator', 'Demo sample calculation model based on building value, contents value, construction type, and peril add-ons.', 0.0009, '{"buildingRate": 0.0007, "contentsRate": 0.0018, "gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION.', true, true),
  ('business', 'Business Insurance Premium Estimator', 'Demo sample calculation model based on asset value, annual turnover, employee count, and risk category.', 0.0025, '{"cyberBase": 8500, "liabilityRate": 0.0008, "gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION. Commercial risks require formal insurer underwriting.', true, true),
  ('additional', 'Specialty Product Estimator', 'Demo sample calculation model for Personal Accident, Education Protection, Crop Cover, and Pension Annuity illustration.', 0.0009, '{"gstRate": 0.18}'::jsonb, 'DEMO ESTIMATE ONLY — NOT AN ACTUAL INSURER QUOTATION.', true, true)
on conflict (category_slug) do update
set title = excluded.title,
    rules_json = excluded.rules_json,
    disclaimer = excluded.disclaimer;

-- 7. General & Category FAQs
insert into public.faqs (category_slug, question, answer, display_order, is_published)
values
  (null, 'Is INFOVERSE an insurance company or licensed IRDAI intermediary?', 'No. In its current configuration, INFOVERSE is a digital policy discovery, comparison, application management, and claims-tracking software platform. Insurance underwriting, policy issuance, and claim settlement decisions are solely made by authorized insurance providers.', 1, true),
  (null, 'Are the policy premiums and numbers shown on INFOVERSE real quotes?', 'All sample policies, providers, premiums, and calculator estimates marked with "DEMO DATA – NOT AN ACTUAL INSURANCE OFFER." are illustrative demo configurations for local evaluation. Verified quotations require authorized insurer pricing integrations.', 2, true),
  (null, 'Does paying a premium automatically activate my insurance policy?', 'No. Completing a payment records your payment and forwards your application to the insurer processing stage (Awaiting Insurer). A policy becomes Active only after verified insurer issuance confirmation.', 3, true),
  (null, 'How are my identity and claim documents protected?', 'All uploaded documents are stored in private Supabase Storage buckets protected by strict Row Level Security (RLS). Files are never exposed via public URLs and can only be accessed via short-lived signed URLs by the document owner or authorized support/admin staff.', 4, true),
  ('health', 'What is a waiting period in health insurance?', 'A waiting period is the initial duration during which certain illnesses or pre-existing conditions are not covered. Standard sample periods include a 30-day initial wait (except accidents) and 24–36 months for pre-existing diseases.', 5, true),
  ('car', 'What is IDV (Insured Declared Value) in motor insurance?', 'IDV represents the current market value of your vehicle after depreciation and acts as the maximum sum insured in case of total loss or theft.', 6, true)
on conflict do nothing;

-- 8. Legal & Compliance CMS Pages (DPDP Act & IRDAI Alignment)
insert into public.cms_contents (content_key, title, body_markdown, is_published)
values
  ('about', 'About INFOVERSE', 'INFOVERSE ("Your Protection, Your Future.") is a modern Indian InsurTech software platform engineered to simplify how individuals, families, and businesses discover, compare, apply for, and organize insurance policies, renewals, documents, and claims in one unified workspace.', true),
  ('insurance-disclaimer', 'Insurance Disclaimer', 'IMPORTANT REGULATORY NOTICE: INFOVERSE is a technology platform and is NOT an insurance company, nor does it represent itself as an IRDAI-licensed insurer, broker, web aggregator, or corporate agent unless and until the requisite regulatory approvals and insurer partnerships are formally active and disclosed. All sample policies, providers, testimonials, statistics, and premium estimates marked DEMO DATA are for software demonstration and informational education only.', true),
  ('privacy-policy', 'Privacy Policy (DPDP Act Aligned)', 'INFOVERSE collects only the personal data strictly necessary to facilitate insurance discovery, application preparation, claims tracking, document vaulting, and support communication in accordance with the Digital Personal Data Protection Act (DPDP Act), India. Sensitive documents are stored in encrypted private buckets and accessed strictly by the authenticated owner or authorized personnel.', true),
  ('terms', 'Terms and Conditions', 'By accessing INFOVERSE, you acknowledge that calculator outputs are non-binding estimates, payment completion does not constitute automatic policy issuance, and final underwriting and claim decisions remain solely with the respective insurance provider.', true),
  ('refund-policy', 'Refund and Cancellation Policy', 'Application payments processed in test/demo mode involve no real funds. For live gateway configurations, cancellation and refund eligibility is governed by the respective insurer free-look period rules and statutory timelines.', true),
  ('grievance-redressal', 'Grievance Redressal', 'For platform-related complaints, data correction, or DPDP consent withdrawal requests, customers may raise a ticket via the Support portal or contact the designated Grievance Officer listed on the Contact page. Policy-specific underwriting or claim disputes are escalated to the issuing insurer grievance channel.', true),
  ('cookie-policy', 'Cookie Policy', 'INFOVERSE uses strictly necessary session cookies managed via Supabase SSR authentication to keep your session secure, along with optional preference storage for theme (light/dark) and shortlisted comparison selections.', true),
  ('data-protection', 'Data Protection Policy', 'All customer records enforce PostgreSQL Row Level Security (RLS), role-based access control, TLS encryption in transit, private object storage with short-lived signed URLs, and immutable administrative audit logging.', true)
on conflict (content_key) do update
set title = excluded.title,
    body_markdown = excluded.body_markdown;
