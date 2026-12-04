"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Calculator, GitCompareArrows, Info } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, SelectNative } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/badge";
import { AlertBox } from "@/components/ui/feedback";
import { DemoDataBadge } from "@/components/brand/infoverse-logo";
import type { CalculatorResult } from "@/lib/calculators/engine";
import { cn, formatInr, formatInrCompact } from "@/lib/utils";
import type { InsurancePolicy } from "@/types/database";

export const CALCULATOR_TABS = [
  { id: "health", label: "Health" },
  { id: "life", label: "Life" },
  { id: "car", label: "Car" },
  { id: "bike", label: "Bike" },
  { id: "travel", label: "Travel" },
  { id: "home", label: "Home" },
  { id: "business", label: "Business" },
  { id: "personal-accident", label: "Personal Accident" },
  { id: "education", label: "Education" },
  { id: "pension", label: "Pension & Annuity" },
  { id: "crop", label: "Crop" },
] as const;

export type CalculatorTabId = (typeof CALCULATOR_TABS)[number]["id"];

export function CalculatorWorkbench({
  initialCategory = "health",
  availablePolicies = [],
}: {
  initialCategory?: string;
  availablePolicies?: InsurancePolicy[];
}) {
  const validTab = CALCULATOR_TABS.some((t) => t.id === initialCategory)
    ? (initialCategory as CalculatorTabId)
    : "health";

  const [tab, setTab] = React.useState<CalculatorTabId>(validTab);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<CalculatorResult | null>(null);
  const [submittedInputs, setSubmittedInputs] = React.useState<Record<string, unknown> | null>(null);

  // Category states with sensible defaults
  const [health, setHealth] = React.useState({
    planStructure: "family_floater",
    age: 32,
    familyMembers: 3,
    cityTier: "metro",
    sumInsuredInr: 1000000,
    durationYears: 1,
    preExistingCondition: false,
    addons: ["Critical Illness Rider"],
  });

  const [life, setLife] = React.useState({
    age: 30,
    annualIncomeInr: 1200000,
    sumAssuredInr: 10000000,
    policyTermYears: 25,
    occupation: "salaried",
    smoker: false,
    frequency: "Annual",
    riders: ["Accidental Death Benefit"],
  });

  const [car, setCar] = React.useState({
    manufacturer: "Maruti Suzuki",
    model: "Baleno Alpha",
    registrationYear: 2023,
    fuelType: "Petrol",
    zone: "Zone A (Metro)",
    idvInr: 650000,
    coverType: "comprehensive",
    ncbPercent: 20,
    addons: ["Zero Depreciation", "Roadside Assistance"],
  });

  const [bike, setBike] = React.useState({
    manufacturer: "Honda",
    model: "Activa 6G",
    registrationYear: 2024,
    engineCc: "up_to_150cc",
    location: "Bengaluru",
    idvInr: 78000,
    coverType: "comprehensive",
    addons: ["Roadside Assistance"],
  });

  const [travel, setTravel] = React.useState(() => ({
    travelType: "international",
    destination: "Schengen Europe",
    startDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 17 * 86400000).toISOString().slice(0, 10),
    travellersCount: 2,
    oldestTravellerAge: 34,
    coverageLevel: "enhanced",
  }));

  const [home, setHome] = React.useState({
    location: "Pune",
    propertyType: "apartment",
    buildingValueInr: 3500000,
    contentsValueInr: 500000,
    constructionType: "pucca_rcc",
    durationYears: 1,
    protections: ["Fire & Earthquake", "Burglary Cover"],
  });

  const [business, setBusiness] = React.useState({
    businessCategory: "it_saas",
    location: "Hyderabad",
    annualTurnoverInr: 15000000,
    assetValueInr: 2500000,
    employeeCount: 25,
    requiredCoverage: "cyber",
  });

  const [pa, setPa] = React.useState({
    age: 32,
    occupationClass: "class_1_desk",
    sumInsuredInr: 2000000,
    includeTemporaryDisability: true,
  });

  const [education, setEducation] = React.useState({
    childAge: 5,
    targetCollegeAge: 18,
    targetCorpusInr: 2500000,
    parentAge: 34,
  });

  const [pension, setPension] = React.useState({
    currentAge: 38,
    retirementAge: 60,
    desiredMonthlyPensionInr: 50000,
    annuityType: "joint_life",
  });

  const [crop, setCrop] = React.useState({
    state: "Maharashtra",
    season: "Kharif",
    sumInsuredInr: 120000,
    hectares: 2,
  });

  function getActiveInputs(): Record<string, unknown> {
    switch (tab) {
      case "health": return health;
      case "life": return life;
      case "car": return car;
      case "bike": return bike;
      case "travel": return travel;
      case "home": return home;
      case "business": return business;
      case "personal-accident": return pa;
      case "education": return education;
      case "pension": return pension;
      case "crop": return crop;
    }
  }

  async function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const inputs = getActiveInputs();
    try {
      const res = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: tab, inputs }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Calculation failed validation.");
        return;
      }
      setSubmittedInputs(inputs);
      setResult(json.result);
    } catch {
      toast.error("Unable to calculate estimate right now.");
    } finally {
      setLoading(false);
    }
  }

  const mappedPolicySlug = ["personal-accident", "education", "pension", "crop"].includes(tab)
    ? "additional"
    : tab;

  const matchingPlans = availablePolicies.filter(
    (p) => p.category?.slug === mappedPolicySlug
  );

  return (
    <div className="space-y-8">
      {/* Category Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {CALCULATOR_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setResult(null);
            }}
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              tab === t.id
                ? "bg-[#9E0B22] text-white shadow-sm"
                : "border border-[#EFE6E2] bg-white text-slate-700 hover:bg-blue-50 dark:border-slate-800 dark:bg-[#1D1517] dark:text-slate-200"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Input Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <Badge variant="default">Interactive Premium Estimator</Badge>
              <DemoDataBadge label="ESTIMATE ONLY" />
            </div>
            <CardTitle>
              {CALCULATOR_TABS.find((t) => t.id === tab)?.label} Insurance Calculator
            </CardTitle>
            <CardDescription>
              Validated on both client and server. Sample estimation rules illustrate approximate protection costs in INR (₹).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCalculate} className="space-y-5">
              {tab === "health" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Plan Type</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={health.planStructure}
                      onChange={(e) => setHealth({ ...health, planStructure: e.target.value })}
                    >
                      <option value="individual">Individual</option>
                      <option value="family_floater">Family Floater</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Eldest Member Age</Label>
                    <Input
                      type="number"
                      min={18}
                      max={85}
                      className="mt-1.5"
                      value={health.age}
                      onChange={(e) => setHealth({ ...health, age: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Members Covered</Label>
                    <Input
                      type="number"
                      min={1}
                      max={8}
                      className="mt-1.5"
                      value={health.familyMembers}
                      onChange={(e) => setHealth({ ...health, familyMembers: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>City Tier</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={health.cityTier}
                      onChange={(e) => setHealth({ ...health, cityTier: e.target.value })}
                    >
                      <option value="metro">Metro (Delhi NCR, Mumbai, Bengaluru, etc.)</option>
                      <option value="tier1">Tier 1 City</option>
                      <option value="tier2">Tier 2 / Rest of India</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Sum Insured (₹)</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={health.sumInsuredInr}
                      onChange={(e) => setHealth({ ...health, sumInsuredInr: Number(e.target.value) })}
                    >
                      <option value={500000}>₹5,00,000</option>
                      <option value={1000000}>₹10,00,000</option>
                      <option value={1500000}>₹15,00,000</option>
                      <option value={2500000}>₹25,00,000</option>
                      <option value={5000000}>₹50,00,000</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Policy Duration</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={health.durationYears}
                      onChange={(e) => setHealth({ ...health, durationYears: Number(e.target.value) })}
                    >
                      <option value={1}>1 Year</option>
                      <option value={2}>2 Years</option>
                      <option value={3}>3 Years</option>
                    </SelectNative>
                  </div>
                  <label className="sm:col-span-2 flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={health.preExistingCondition}
                      onChange={(e) => setHealth({ ...health, preExistingCondition: e.target.checked })}
                    />
                    Include declared pre-existing medical condition adjustment
                  </label>
                </div>
              )}

              {tab === "life" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Age (Years)</Label>
                    <Input
                      type="number"
                      min={18}
                      max={65}
                      className="mt-1.5"
                      value={life.age}
                      onChange={(e) => setLife({ ...life, age: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Annual Income (₹)</Label>
                    <Input
                      type="number"
                      min={150000}
                      className="mt-1.5"
                      value={life.annualIncomeInr}
                      onChange={(e) => setLife({ ...life, annualIncomeInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Desired Sum Assured (₹)</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={life.sumAssuredInr}
                      onChange={(e) => setLife({ ...life, sumAssuredInr: Number(e.target.value) })}
                    >
                      <option value={2500000}>₹25 Lakhs</option>
                      <option value={5000000}>₹50 Lakhs</option>
                      <option value={10000000}>₹1 Crore</option>
                      <option value={20000000}>₹2 Crore</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Policy Term (Years)</Label>
                    <Input
                      type="number"
                      min={5}
                      max={40}
                      className="mt-1.5"
                      value={life.policyTermYears}
                      onChange={(e) => setLife({ ...life, policyTermYears: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Occupation Risk</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={life.occupation}
                      onChange={(e) => setLife({ ...life, occupation: e.target.value })}
                    >
                      <option value="salaried">Salaried / Office</option>
                      <option value="self_employed">Self-Employed / Business</option>
                      <option value="hazardous">Field / Industrial / High Risk</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Payment Frequency</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={life.frequency}
                      onChange={(e) => setLife({ ...life, frequency: e.target.value })}
                    >
                      <option value="Annual">Annual</option>
                      <option value="Half-Yearly">Half-Yearly</option>
                      <option value="Monthly">Monthly</option>
                    </SelectNative>
                  </div>
                  <label className="sm:col-span-2 flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={life.smoker}
                      onChange={(e) => setLife({ ...life, smoker: e.target.checked })}
                    />
                    Smoker / Tobacco User
                  </label>
                </div>
              )}

              {tab === "car" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Manufacturer</Label>
                    <Input
                      className="mt-1.5"
                      value={car.manufacturer}
                      onChange={(e) => setCar({ ...car, manufacturer: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Model & Variant</Label>
                    <Input
                      className="mt-1.5"
                      value={car.model}
                      onChange={(e) => setCar({ ...car, model: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Registration Year</Label>
                    <Input
                      type="number"
                      min={2005}
                      max={2027}
                      className="mt-1.5"
                      value={car.registrationYear}
                      onChange={(e) => setCar({ ...car, registrationYear: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Fuel Type</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={car.fuelType}
                      onChange={(e) => setCar({ ...car, fuelType: e.target.value })}
                    >
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="CNG">CNG</option>
                      <option value="Electric">Electric</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Insured Declared Value — IDV (₹)</Label>
                    <Input
                      type="number"
                      min={100000}
                      className="mt-1.5"
                      value={car.idvInr}
                      onChange={(e) => setCar({ ...car, idvInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Insurance Cover Type</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={car.coverType}
                      onChange={(e) => setCar({ ...car, coverType: e.target.value })}
                    >
                      <option value="comprehensive">Comprehensive</option>
                      <option value="own_damage">Standalone Own-Damage</option>
                      <option value="third_party">Third-Party Liability Only</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Registration Zone</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={car.zone}
                      onChange={(e) => setCar({ ...car, zone: e.target.value })}
                    >
                      <option value="Zone A (Metro)">Zone A (Metro)</option>
                      <option value="Zone B (Rest of India)">Zone B (Rest of India)</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Existing NCB (%)</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={car.ncbPercent}
                      onChange={(e) => setCar({ ...car, ncbPercent: Number(e.target.value) })}
                    >
                      <option value={0}>0%</option>
                      <option value={20}>20%</option>
                      <option value={25}>25%</option>
                      <option value={35}>35%</option>
                      <option value={45}>45%</option>
                      <option value={50}>50%</option>
                    </SelectNative>
                  </div>
                </div>
              )}

              {tab === "bike" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Manufacturer</Label>
                    <Input
                      className="mt-1.5"
                      value={bike.manufacturer}
                      onChange={(e) => setBike({ ...bike, manufacturer: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Model & Variant</Label>
                    <Input
                      className="mt-1.5"
                      value={bike.model}
                      onChange={(e) => setBike({ ...bike, model: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Engine Capacity</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={bike.engineCc}
                      onChange={(e) => setBike({ ...bike, engineCc: e.target.value })}
                    >
                      <option value="up_to_150cc">Up to 150cc</option>
                      <option value="150_to_350cc">150cc – 350cc</option>
                      <option value="above_350cc">Above 350cc</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Vehicle IDV (₹)</Label>
                    <Input
                      type="number"
                      min={15000}
                      className="mt-1.5"
                      value={bike.idvInr}
                      onChange={(e) => setBike({ ...bike, idvInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Location / City</Label>
                    <Input
                      className="mt-1.5"
                      value={bike.location}
                      onChange={(e) => setBike({ ...bike, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Insurance Type</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={bike.coverType}
                      onChange={(e) => setBike({ ...bike, coverType: e.target.value })}
                    >
                      <option value="comprehensive">Comprehensive</option>
                      <option value="own_damage">Own-Damage</option>
                      <option value="third_party">Third-Party Only</option>
                    </SelectNative>
                  </div>
                </div>
              )}

              {tab === "travel" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Travel Type</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={travel.travelType}
                      onChange={(e) => setTravel({ ...travel, travelType: e.target.value })}
                    >
                      <option value="international">International</option>
                      <option value="domestic">Domestic (India)</option>
                      <option value="student">Student Overseas</option>
                      <option value="multi_trip">Annual Multi-Trip</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Destination</Label>
                    <Input
                      className="mt-1.5"
                      value={travel.destination}
                      onChange={(e) => setTravel({ ...travel, destination: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Trip Start Date</Label>
                    <Input
                      type="date"
                      className="mt-1.5"
                      value={travel.startDate}
                      onChange={(e) => setTravel({ ...travel, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Trip End Date</Label>
                    <Input
                      type="date"
                      className="mt-1.5"
                      value={travel.endDate}
                      onChange={(e) => setTravel({ ...travel, endDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Number of Travellers</Label>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      className="mt-1.5"
                      value={travel.travellersCount}
                      onChange={(e) => setTravel({ ...travel, travellersCount: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Oldest Traveller Age</Label>
                    <Input
                      type="number"
                      min={1}
                      max={85}
                      className="mt-1.5"
                      value={travel.oldestTravellerAge}
                      onChange={(e) => setTravel({ ...travel, oldestTravellerAge: Number(e.target.value) })}
                    />
                  </div>
                </div>
              )}

              {tab === "home" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Property Location</Label>
                    <Input
                      className="mt-1.5"
                      value={home.location}
                      onChange={(e) => setHome({ ...home, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Occupancy / Type</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={home.propertyType}
                      onChange={(e) => setHome({ ...home, propertyType: e.target.value })}
                    >
                      <option value="apartment">Apartment / Flat</option>
                      <option value="independent_house">Independent House</option>
                      <option value="tenant">Tenant (Contents Only)</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Building Reconstruction Value (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      className="mt-1.5"
                      value={home.buildingValueInr}
                      onChange={(e) => setHome({ ...home, buildingValueInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Household Contents Value (₹)</Label>
                    <Input
                      type="number"
                      min={50000}
                      className="mt-1.5"
                      value={home.contentsValueInr}
                      onChange={(e) => setHome({ ...home, contentsValueInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Construction Type</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={home.constructionType}
                      onChange={(e) => setHome({ ...home, constructionType: e.target.value })}
                    >
                      <option value="pucca_rcc">Pucca / RCC</option>
                      <option value="semi_pucca">Semi-Pucca</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Coverage Tenure (Years)</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={home.durationYears}
                      onChange={(e) => setHome({ ...home, durationYears: Number(e.target.value) })}
                    >
                      <option value={1}>1 Year</option>
                      <option value={3}>3 Years</option>
                      <option value={5}>5 Years</option>
                    </SelectNative>
                  </div>
                </div>
              )}

              {tab === "business" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Business Category</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={business.businessCategory}
                      onChange={(e) => setBusiness({ ...business, businessCategory: e.target.value })}
                    >
                      <option value="it_saas">IT / SaaS / Digital</option>
                      <option value="consulting">Consulting / Professional</option>
                      <option value="retail_trade">Retail / Wholesale Trade</option>
                      <option value="healthcare_clinic">Healthcare / Clinic</option>
                      <option value="manufacturing">Manufacturing / Warehouse</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Required Coverage</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={business.requiredCoverage}
                      onChange={(e) => setBusiness({ ...business, requiredCoverage: e.target.value })}
                    >
                      <option value="cyber">Cyber Insurance</option>
                      <option value="public_liability">Public Liability</option>
                      <option value="commercial_property">Commercial Property / Fire</option>
                      <option value="professional_indemnity">Professional Indemnity</option>
                      <option value="employee_health">Employee Group Health</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Annual Turnover (₹)</Label>
                    <Input
                      type="number"
                      className="mt-1.5"
                      value={business.annualTurnoverInr}
                      onChange={(e) => setBusiness({ ...business, annualTurnoverInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Property & Asset Value (₹)</Label>
                    <Input
                      type="number"
                      className="mt-1.5"
                      value={business.assetValueInr}
                      onChange={(e) => setBusiness({ ...business, assetValueInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Employee Count</Label>
                    <Input
                      type="number"
                      min={1}
                      className="mt-1.5"
                      value={business.employeeCount}
                      onChange={(e) => setBusiness({ ...business, employeeCount: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Primary Location</Label>
                    <Input
                      className="mt-1.5"
                      value={business.location}
                      onChange={(e) => setBusiness({ ...business, location: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {tab === "personal-accident" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Age</Label>
                    <Input
                      type="number"
                      min={18}
                      max={70}
                      className="mt-1.5"
                      value={pa.age}
                      onChange={(e) => setPa({ ...pa, age: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Occupation Risk Class</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={pa.occupationClass}
                      onChange={(e) => setPa({ ...pa, occupationClass: e.target.value })}
                    >
                      <option value="class_1_desk">Class I — Desk / Professional</option>
                      <option value="class_2_field">Class II — Field / Supervisory</option>
                      <option value="class_3_industrial">Class III — Industrial / Heavy</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Capital Sum Insured (₹)</Label>
                    <Input
                      type="number"
                      min={500000}
                      className="mt-1.5"
                      value={pa.sumInsuredInr}
                      onChange={(e) => setPa({ ...pa, sumInsuredInr: Number(e.target.value) })}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm pt-6 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pa.includeTemporaryDisability}
                      onChange={(e) => setPa({ ...pa, includeTemporaryDisability: e.target.checked })}
                    />
                    Include Weekly Disability Income Benefit
                  </label>
                </div>
              )}

              {tab === "education" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Child Current Age</Label>
                    <Input
                      type="number"
                      min={0}
                      max={17}
                      className="mt-1.5"
                      value={education.childAge}
                      onChange={(e) => setEducation({ ...education, childAge: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Target College Age</Label>
                    <Input
                      type="number"
                      min={16}
                      max={25}
                      className="mt-1.5"
                      value={education.targetCollegeAge}
                      onChange={(e) => setEducation({ ...education, targetCollegeAge: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Target Education Corpus (₹)</Label>
                    <Input
                      type="number"
                      className="mt-1.5"
                      value={education.targetCorpusInr}
                      onChange={(e) => setEducation({ ...education, targetCorpusInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Parent Age</Label>
                    <Input
                      type="number"
                      min={21}
                      max={60}
                      className="mt-1.5"
                      value={education.parentAge}
                      onChange={(e) => setEducation({ ...education, parentAge: Number(e.target.value) })}
                    />
                  </div>
                </div>
              )}

              {tab === "pension" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Current Age</Label>
                    <Input
                      type="number"
                      min={22}
                      max={65}
                      className="mt-1.5"
                      value={pension.currentAge}
                      onChange={(e) => setPension({ ...pension, currentAge: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Planned Retirement Age</Label>
                    <Input
                      type="number"
                      min={50}
                      max={75}
                      className="mt-1.5"
                      value={pension.retirementAge}
                      onChange={(e) => setPension({ ...pension, retirementAge: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Desired Monthly Pension (₹)</Label>
                    <Input
                      type="number"
                      className="mt-1.5"
                      value={pension.desiredMonthlyPensionInr}
                      onChange={(e) => setPension({ ...pension, desiredMonthlyPensionInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Annuity Structure</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={pension.annuityType}
                      onChange={(e) => setPension({ ...pension, annuityType: e.target.value })}
                    >
                      <option value="joint_life">Joint Life Spouse Continuation</option>
                      <option value="return_of_purchase_price">Return of Purchase Price</option>
                      <option value="life_annuity">Single Life Annuity</option>
                    </SelectNative>
                  </div>
                </div>
              )}

              {tab === "crop" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>State</Label>
                    <Input
                      className="mt-1.5"
                      value={crop.state}
                      onChange={(e) => setCrop({ ...crop, state: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Crop Season</Label>
                    <SelectNative
                      className="mt-1.5"
                      value={crop.season}
                      onChange={(e) => setCrop({ ...crop, season: e.target.value })}
                    >
                      <option value="Kharif">Kharif</option>
                      <option value="Rabi">Rabi</option>
                      <option value="Commercial_Horticulture">Commercial / Horticulture</option>
                    </SelectNative>
                  </div>
                  <div>
                    <Label>Notified Sum Insured (₹)</Label>
                    <Input
                      type="number"
                      className="mt-1.5"
                      value={crop.sumInsuredInr}
                      onChange={(e) => setCrop({ ...crop, sumInsuredInr: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Insured Area (Hectares)</Label>
                    <Input
                      type="number"
                      step="0.5"
                      className="mt-1.5"
                      value={crop.hectares}
                      onChange={(e) => setCrop({ ...crop, hectares: Number(e.target.value) })}
                    />
                  </div>
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                <Calculator className="h-4 w-4" />
                {loading ? "Calculating Estimate..." : "Calculate Estimated Premium"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results Pane */}
        <div className="lg:col-span-5 space-y-6">
          {!result ? (
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle className="text-base">Estimate Summary</CardTitle>
                <CardDescription>
                  Submit your parameters on the left to inspect an itemized illustrative calculation and matching demo plans.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AlertBox variant="info" title="Transparent Estimation Notice">
                  Calculations follow documented sample rules configured in INFOVERSE. For formal commercial or specialized risk pricing, submit an enquiry for insurer underwriting.
                </AlertBox>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-[#9E0B22] shadow-md">
              <CardHeader>
                <div className="mb-2">
                  <DemoDataBadge label="DEMO ESTIMATE – NOT AN ACTUAL QUOTE" />
                </div>
                <CardTitle className="text-2xl text-[#9E0B22] dark:text-blue-400">
                  {formatInr(result.estimatedPeriodicPremiumInr)}
                  <span className="ml-1.5 text-sm font-normal text-slate-500">
                    ({result.paymentFrequency})
                  </span>
                </CardTitle>
                <CardDescription>
                  Coverage Illustration: {formatInrCompact(result.coverageAmountInr)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.explanation}
                </p>

                <div className="rounded-xl bg-[#F6ECE9] p-3.5 space-y-2 dark:bg-slate-900">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Calculation Breakdown
                  </p>
                  {result.breakdown.map((b, idx) => (
                    <div key={idx} className="flex items-start justify-between text-xs gap-3">
                      <div>
                        <p className="font-medium text-[#1D1313] dark:text-white">{b.label}</p>
                        <p className="text-[11px] text-slate-500">{b.note}</p>
                      </div>
                      <span className="font-semibold shrink-0">{formatInr(b.amountInr)}</span>
                    </div>
                  ))}
                </div>

                {submittedInputs && (
                  <div className="text-[11px] text-slate-500 space-y-1 border-t pt-3 dark:border-slate-800">
                    <p className="font-semibold">Entered Inputs Recorded:</p>
                    <p className="break-words">
                      {Object.entries(submittedInputs)
                        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
                        .join(" • ")}
                    </p>
                  </div>
                )}

                <AlertBox variant="warning">
                  <p className="text-xs">{result.disclaimer}</p>
                </AlertBox>

                <div className="flex flex-col gap-2">
                  <Button asChild>
                    <Link href={`/compare?category=${mappedPolicySlug}`}>
                      <GitCompareArrows className="h-4 w-4" />
                      Compare Available Sample Plans
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/contact?subject=Formal%20Insurance%20Quotation%20Enquiry">
                      Request Formal Underwriting Enquiry
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {matchingPlans.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Info className="h-4 w-4 text-[#9E0B22]" />
                  Matching Sample Plans in Catalog
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {matchingPlans.slice(0, 3).map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE6E2] p-3 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-semibold">{plan.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatInr(plan.annual_premium_inr)}/{plan.payment_frequency} • Cover {formatInrCompact(plan.sum_insured_inr)}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/dashboard/applications/new?policyId=${plan.id}`}>
                        Select
                      </Link>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
