"use client";

import * as React from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, SelectNative, Textarea } from "@/components/ui/form-controls";
import { AlertBox } from "@/components/ui/feedback";

export function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [mobile, setMobile] = React.useState("");
  const [subject, setSubject] = React.useState(defaultSubject);
  const [category, setCategory] = React.useState("General");
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [ticketNumber, setTicketNumber] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, mobile, subject, category, message }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not submit your enquiry.");
        return;
      }
      setTicketNumber(json.ticketNumber);
      toast.success(`Support ticket ${json.ticketNumber} created.`);
      setMessage("");
      setSubject("");
    } catch {
      toast.error("Failed to connect to support endpoint.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {ticketNumber && (
        <AlertBox variant="success" title="Enquiry Recorded">
          Your reference number is <strong>{ticketNumber}</strong>. Our support desk will review your message shortly.
        </AlertBox>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact-name">Full Name</Label>
            <Input
              id="contact-name"
              required
              className="mt-1.5"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
            />
          </div>
          <div>
            <Label htmlFor="contact-email">Email Address</Label>
            <Input
              id="contact-email"
              type="email"
              required
              className="mt-1.5"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <Label htmlFor="contact-mobile">Mobile Number (10 digits)</Label>
            <Input
              id="contact-mobile"
              className="mt-1.5"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="+91 9876543210"
            />
          </div>
          <div>
            <Label htmlFor="contact-category">Topic</Label>
            <SelectNative
              id="contact-category"
              className="mt-1.5"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="General">General Enquiry</option>
              <option value="Product Quote">Product / Underwriting Enquiry</option>
              <option value="Claims">Claim Guidance</option>
              <option value="Renewals">Policy Renewal</option>
              <option value="DPDP Privacy">DPDP / Data Protection Request</option>
            </SelectNative>
          </div>
        </div>
        <div>
          <Label htmlFor="contact-subject">Subject</Label>
          <Input
            id="contact-subject"
            required
            className="mt-1.5"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="How can we help?"
          />
        </div>
        <div>
          <Label htmlFor="contact-message">Message</Label>
          <Textarea
            id="contact-message"
            required
            className="mt-1.5"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your policy question, quote request, or support issue..."
          />
        </div>
        <Button type="submit" size="lg" disabled={submitting}>
          <Send className="h-4 w-4" />
          {submitting ? "Submitting..." : "Submit Support Enquiry"}
        </Button>
      </form>
    </div>
  );
}
