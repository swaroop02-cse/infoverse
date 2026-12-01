import { NextResponse } from "next/server";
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const category = String(body?.category ?? "");
    const payload = body?.inputs ?? {};

    switch (category) {
      case "health": {
        const parsed = healthCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateHealthEstimate(parsed.data) });
      }
      case "life": {
        const parsed = lifeCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateLifeEstimate(parsed.data) });
      }
      case "car": {
        const parsed = carCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateCarEstimate(parsed.data) });
      }
      case "bike": {
        const parsed = bikeCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateBikeEstimate(parsed.data) });
      }
      case "travel": {
        const parsed = travelCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateTravelEstimate(parsed.data) });
      }
      case "home": {
        const parsed = homeCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateHomeEstimate(parsed.data) });
      }
      case "business": {
        const parsed = businessCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateBusinessEstimate(parsed.data) });
      }
      case "personal-accident": {
        const parsed = personalAccidentCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculatePersonalAccidentEstimate(parsed.data) });
      }
      case "education": {
        const parsed = educationCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateEducationEstimate(parsed.data) });
      }
      case "pension": {
        const parsed = pensionCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculatePensionEstimate(parsed.data) });
      }
      case "crop": {
        const parsed = cropCalculatorSchema.safeParse(payload);
        if (!parsed.success) {
          return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid inputs" }, { status: 400 });
        }
        return NextResponse.json({ result: calculateCropEstimate(parsed.data) });
      }
      default:
        return NextResponse.json({ error: "Unsupported calculator category" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
