"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { enquiryDriver, rateLimited, MIN_SUBMIT_MS } from "@/lib/enquiry";

/**
 * Referrer enquiries (owner, 1 Dec 2026): referral pads, portal access, a
 * practice visit, or anything else. A journey of its own, separate from a
 * patient booking a scan.
 *
 * Stored through the same driver and table as patient enquiries, as a
 * "general" row whose message starts with "[Referrer]" and the topic, so no
 * schema change is needed and staff see it in the same place. Same gates as
 * the patient form: rate limit, parse, honeypot and too-fast check, then save.
 */
export interface ReferrerState {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

const TOPICS = {
  pads: "Request referral pads",
  portal: "Request portal access",
  visit: "Book a practice visit",
  general: "General enquiry",
} as const;
export type Topic = keyof typeof TOPICS;

const schema = z
  .object({
    topic: z.enum(["pads", "portal", "visit", "general"]),
    name: z.string().trim().min(2, "Tell us your name.").max(120),
    practice: z.string().trim().min(2, "Tell us the practice name.").max(160),
    phone: z.string().trim().min(6, "A contact number lets us call you back.").max(40),
    email: z.email("Check the email address.").max(200).or(z.literal("")),
    padsCount: z.enum(["", "1", "2-5", "6+"]).default(""),
    address: z.string().trim().max(300).default(""),
    users: z.string().trim().max(200).default(""),
    visitTime: z.enum(["", "morning", "lunch", "afternoon", "any"]).default(""),
    message: z.string().trim().max(2000).default(""),
    website: z.string().max(0).optional().default(""),
    startedAt: z.coerce.number().int().nonnegative().default(0),
  })
  .superRefine((v, ctx) => {
    if (v.topic === "pads" && v.address.length < 5)
      ctx.addIssue({ code: "custom", path: ["address"], message: "Where should we send the pads?" });
    if (v.topic === "portal" && !v.email)
      ctx.addIssue({ code: "custom", path: ["email"], message: "Portal logins go to an email address." });
    if (v.topic === "general" && v.message.length < 2)
      ctx.addIssue({ code: "custom", path: ["message"], message: "Tell us what your enquiry is about." });
  });

const VISIT_LABEL: Record<string, string> = {
  morning: "Morning",
  lunch: "Lunchtime",
  afternoon: "Afternoon",
  any: "Any time",
};

export async function submitReferrerEnquiry(
  _prev: ReferrerState,
  formData: FormData,
): Promise<ReferrerState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) {
    return { error: "That is a few enquiries in a short time. Please call us on 08 7081 3078 instead." };
  }

  const get = (k: string) => formData.get(k) ?? "";
  const parsed = schema.safeParse({
    topic: get("topic"),
    name: get("name"),
    practice: get("practice"),
    phone: get("phone"),
    email: get("email"),
    padsCount: get("padsCount"),
    address: get("address"),
    users: get("users"),
    visitTime: get("visitTime"),
    message: get("message"),
    website: get("website"),
    startedAt: formData.get("startedAt") ?? 0,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0] ?? "form")] ??= issue.message;
    return { error: "Please check the highlighted fields.", fieldErrors };
  }
  const d = parsed.data;

  const elapsed = Date.now() - Number(d.startedAt || 0);
  if (d.website || (d.startedAt > 0 && elapsed < MIN_SUBMIT_MS)) return { ok: true };

  const lines = [`[Referrer] ${TOPICS[d.topic]}`, `Practice: ${d.practice}`];
  if (d.topic === "pads") {
    if (d.padsCount) lines.push(`Pads: ${d.padsCount}`);
    lines.push(`Deliver to: ${d.address}`);
  }
  if (d.topic === "portal" && d.users) lines.push(`Who needs access: ${d.users}`);
  if (d.topic === "visit" && d.visitTime) lines.push(`Best time: ${VISIT_LABEL[d.visitTime]}`);
  if (d.message) lines.push(d.message);

  try {
    await enquiryDriver().save({
      name: d.name,
      phone: d.phone,
      email: d.email || null,
      service: "general",
      preferredDate: null,
      preferredTime: null,
      message: lines.join("\n"),
      attachments: [],
      receivedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[referrer-enquiry] save failed:", err instanceof Error ? err.message : "unknown error");
    return { error: "We could not send that just now. Please call us on 08 7081 3078 and we will help straight away." };
  }
  return { ok: true };
}
