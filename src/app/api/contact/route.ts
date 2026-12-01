import { NextResponse } from "next/server";
import { contactTicketSchema } from "@/lib/validation/schemas";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase configuration is required to submit contact enquiries." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = contactTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form input" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const { data: ticket, error: insertError } = await supabase
      .from("support_tickets")
      .insert({
        ticket_number: ticketNumber,
        user_id: user?.id ?? null,
        contact_name: parsed.data.name,
        contact_email: parsed.data.email,
        contact_mobile: parsed.data.mobile || null,
        subject: parsed.data.subject,
        category: parsed.data.category,
        priority: "MEDIUM",
        status: "OPEN",
      })
      .select("id, ticket_number")
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 400 });
    }

    if (user && ticket) {
      await supabase.from("support_messages").insert({
        ticket_id: ticket.id,
        sender_id: user.id,
        sender_role: "CUSTOMER",
        message: parsed.data.message,
        is_internal: false,
      });
    }

    return NextResponse.json({
      ok: true,
      ticketNumber: ticket?.ticket_number ?? ticketNumber,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit enquiry" },
      { status: 500 }
    );
  }
}
