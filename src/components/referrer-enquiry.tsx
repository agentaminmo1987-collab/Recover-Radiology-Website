"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { clinic } from "@/lib/clinic";
import { submitReferrerEnquiry, type ReferrerState, type Topic } from "@/app/referrers/actions";
import { Choice, IconDot, ErrorText, ChatIcon, fieldBase, primaryBtn } from "@/components/enquiry-form";

/**
 * The referrer's own enquiry journey (owner, 1 Dec 2026), separate from a
 * patient booking a scan: referral pads, portal access, a practice visit, or a
 * general enquiry. Three steps: what you need, your details (with the few
 * extra questions that topic needs), then review and send.
 *
 * Same progressive enhancement as the booking form: before JavaScript mounts
 * every step renders at once, so the form still submits as a plain POST.
 */
const TOPIC_LIST: { value: Topic; label: string; hint: string }[] = [
  { value: "pads", label: "Request referral pads", hint: "Printed pads posted to your practice." },
  { value: "portal", label: "Request portal access", hint: "View your patients' images and reports." },
  { value: "visit", label: "Book a practice visit", hint: "We come to you, or you come and look around." },
  { value: "general", label: "General enquiry", hint: "Anything else." },
];

const STEPS = ["topic", "details", "send"] as const;

const PADS = [
  { value: "1", label: "1 pad" },
  { value: "2-5", label: "2 to 5" },
  { value: "6+", label: "6 or more" },
];
const VISIT = [
  { value: "morning", label: "Morning" },
  { value: "lunch", label: "Lunchtime" },
  { value: "afternoon", label: "Afternoon" },
  { value: "any", label: "Any time" },
];

function PadIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 3v2h6V3M8.5 10h7M8.5 13.5h7M8.5 17h4" />
    </svg>
  );
}
function PortalIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8M12 17v4M9.5 10.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0" />
    </svg>
  );
}
function VisitIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2 2 4-4" />
    </svg>
  );
}
const ICONS: Record<Topic, (p: { className?: string }) => React.ReactElement> = {
  pads: PadIcon,
  portal: PortalIcon,
  visit: VisitIcon,
  general: ChatIcon,
};

export function ReferrerEnquiry() {
  const [state, formAction, pending] = useActionState<ReferrerState, FormData>(submitReferrerEnquiry, {});
  const [startedAt, setStartedAt] = useState(0);
  /** null until mounted: every step renders, so the form works without JS. */
  const [step, setStep] = useState<number | null>(null);
  const [topic, setTopic] = useState<Topic | "">("");
  const [name, setName] = useState("");
  const [practice, setPractice] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [padsCount, setPadsCount] = useState("");
  const [address, setAddress] = useState("");
  const [users, setUsers] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [message, setMessage] = useState("");
  const [localErr, setLocalErr] = useState<Record<string, string>>({});
  const headingRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const successRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    // Mount-only: these must not exist during SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStartedAt(Date.now());
    setStep(0);
  }, []);

  useEffect(() => {
    if (state.ok) successRef.current?.focus();
  }, [state.ok]);

  // A server-side error sends the visitor back to the details step.
  useEffect(() => {
    if (Object.keys(state.fieldErrors ?? {}).length) go(state.fieldErrors?.topic ? 0 : 1);
  }, [state.fieldErrors]);

  useEffect(() => {
    if (step === null || !moved.current) return;
    headingRefs.current[step]?.focus();
  }, [step]);

  function go(i: number) {
    moved.current = true;
    setLocalErr({});
    setStep(Math.max(0, Math.min(STEPS.length - 1, i)));
  }

  function nextFromDetails() {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Tell us your name.";
    if (practice.trim().length < 2) e.practice = "Tell us the practice name.";
    if (phone.trim().length < 6) e.phone = "A contact number lets us call you back.";
    if (topic === "pads" && address.trim().length < 5) e.address = "Where should we send the pads?";
    if (topic === "portal" && !email.trim()) e.email = "Portal logins go to an email address.";
    if (topic === "general" && message.trim().length < 2) e.message = "Tell us what your enquiry is about.";
    if (Object.keys(e).length) return setLocalErr(e);
    go(2);
  }

  const err = { ...(state.fieldErrors ?? {}), ...localErr };
  const border = (k: string) => (err[k] ? "border-[var(--field-invalid)]" : "border-[var(--field-border)]");
  const journey = step !== null;
  const shown = (i: number) => step === null || step === i;
  /** Topic-specific fields: all of them before JS, only the chosen one after. */
  const showTopic = (t: Topic) => !journey || topic === t;

  if (state.ok) {
    const done: Record<Topic, string> = {
      pads: "We will post your referral pads to the practice. Our practice manager will call if anything needs checking.",
      portal: "Our practice manager will set up your portal access and email the login details.",
      visit: "Our practice manager will call you to find a time that suits.",
      general: "Our practice manager will come back to you.",
    };
    return (
      <div ref={successRef} tabIndex={-1} className="rounded-[var(--radius-lg)] border border-accent bg-surface-sunken p-8">
        <h3 className="text-[1.3rem] font-semibold">Thank you, we have that.</h3>
        <p className="mt-3 text-pretty leading-[1.6] text-fg-muted" data-referrer-confirm>
          {topic ? done[topic] : done.general} If it is urgent, call{" "}
          <a href={clinic.phone.href} className="tabular font-medium text-accent hover:underline">
            {clinic.phone.display}
          </a>
          .
        </p>
      </div>
    );
  }

  const heading = (i: number, text: string, hint?: string) => (
    <legend className="contents">
      <h3
        ref={(el) => {
          headingRefs.current[i] = el;
        }}
        tabIndex={-1}
        className="text-[clamp(1.3rem,3vw,1.6rem)] font-semibold leading-[1.2] tracking-[-0.015em] outline-none"
      >
        {text}
      </h3>
      {hint ? <p className="mt-2 text-[0.95rem] text-fg-subtle">{hint}</p> : null}
    </legend>
  );

  const label = "block text-[0.95rem] font-semibold text-fg";
  const topicLabel = TOPIC_LIST.find((t) => t.value === topic)?.label ?? "";

  return (
    <form action={formAction} noValidate className="rr-journey">
      {journey ? (
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4">
            {step! > 0 ? (
              <button
                type="button"
                onClick={() => go(step! - 1)}
                className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] px-1 text-[0.95rem] font-semibold text-accent hover:underline"
              >
                <span aria-hidden>&larr;</span> Back
              </button>
            ) : (
              <span />
            )}
            <p className="tabular text-[0.88rem] text-fg-subtle" aria-live="polite">
              Step {step! + 1} of {STEPS.length}
            </p>
          </div>
          <div aria-hidden className="mt-3 grid grid-cols-3 gap-1.5">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={"h-1.5 rounded-full transition-colors duration-[var(--rr-dur-base)] " + (i <= step! ? "bg-accent" : "bg-[var(--card-border)]")}
              />
            ))}
          </div>
        </div>
      ) : null}

      {state.error && !Object.keys(state.fieldErrors ?? {}).length ? (
        <p role="alert" className="mb-6 rounded-[var(--radius-md)] border border-[var(--danger)] px-4 py-3 text-[0.98rem] text-[var(--danger)]">
          {state.error}
        </p>
      ) : null}

      <div className={journey ? "" : "space-y-12"}>
        {/* 1. What do you need */}
        <fieldset hidden={!shown(0)} className="rr-journey__step">
          {heading(0, "What can we help with?")}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {TOPIC_LIST.map((t) => {
              const Icon = ICONS[t.value];
              return (
                <Choice
                  key={t.value}
                  id={`topic-${t.value}`}
                  name="topic"
                  value={t.value}
                  checked={topic === t.value}
                  onChange={() => {
                    setTopic(t.value);
                    if (journey) window.setTimeout(() => go(1), 220);
                  }}
                >
                  <IconDot>
                    <Icon className="h-5 w-5" />
                  </IconDot>
                  <span>
                    <span className="block">{t.label}</span>
                    <span className="mt-0.5 block text-[0.85rem] font-normal text-fg-subtle">{t.hint}</span>
                  </span>
                </Choice>
              );
            })}
          </div>
          <ErrorText id="topic-error">{err.topic}</ErrorText>
        </fieldset>

        {/* 2. Details */}
        <fieldset hidden={!shown(1)} className="rr-journey__step">
          {heading(1, topicLabel ? `${topicLabel}: your details` : "Your details", "So our practice manager can come back to you.")}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="r-name" className={label}>Your name</label>
              <input id="r-name" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={`mt-2 ${fieldBase} ${border("name")}`} />
              <ErrorText id="r-name-error">{err.name}</ErrorText>
            </div>
            <div>
              <label htmlFor="r-practice" className={label}>Practice</label>
              <input id="r-practice" name="practice" autoComplete="organization" value={practice} onChange={(e) => setPractice(e.target.value)} className={`mt-2 ${fieldBase} ${border("practice")}`} />
              <ErrorText id="r-practice-error">{err.practice}</ErrorText>
            </div>
            <div>
              <label htmlFor="r-phone" className={label}>Phone</label>
              <input id="r-phone" name="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={`mt-2 ${fieldBase} ${border("phone")}`} />
              <ErrorText id="r-phone-error">{err.phone}</ErrorText>
            </div>
            <div>
              <label htmlFor="r-email" className={label}>
                Email{topic === "portal" ? "" : <span className="font-normal text-fg-subtle"> (optional)</span>}
              </label>
              <input id="r-email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`mt-2 ${fieldBase} ${border("email")}`} />
              <ErrorText id="r-email-error">{err.email}</ErrorText>
            </div>
          </div>

          {showTopic("pads") ? (
            <div className="mt-6 space-y-5">
              <div>
                <p className={label}>How many pads?</p>
                <div className="mt-2 grid grid-cols-3 gap-3">
                  {PADS.map((p) => (
                    <Choice key={p.value} id={`pads-${p.value}`} name="padsCount" value={p.value} checked={padsCount === p.value} onChange={() => setPadsCount(p.value)}>
                      {p.label}
                    </Choice>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="r-address" className={label}>Deliver to</label>
                <textarea id="r-address" name="address" rows={2} autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} className={`mt-2 ${fieldBase} ${border("address")} resize-y`} />
                <ErrorText id="r-address-error">{err.address}</ErrorText>
              </div>
            </div>
          ) : null}

          {showTopic("portal") ? (
            <div className="mt-6">
              <label htmlFor="r-users" className={label}>
                Who needs access? <span className="font-normal text-fg-subtle">(optional)</span>
              </label>
              <input id="r-users" name="users" placeholder="For example, Dr Smith and Dr Lee" value={users} onChange={(e) => setUsers(e.target.value)} className={`mt-2 ${fieldBase} border-[var(--field-border)]`} />
            </div>
          ) : null}

          {showTopic("visit") ? (
            <div className="mt-6">
              <p className={label}>Best time of day</p>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {VISIT.map((v) => (
                  <Choice key={v.value} id={`visit-${v.value}`} name="visitTime" value={v.value} checked={visitTime === v.value} onChange={() => setVisitTime(v.value)}>
                    {v.label}
                  </Choice>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6">
            <label htmlFor="r-message" className={label}>
              {topic === "general" || !journey ? "Your enquiry" : "Anything else"}
              {topic === "general" ? "" : <span className="font-normal text-fg-subtle"> (optional)</span>}
            </label>
            <textarea id="r-message" name="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={`mt-2 ${fieldBase} ${border("message")} resize-y`} />
            <ErrorText id="r-message-error">{err.message}</ErrorText>
          </div>

          {journey ? (
            <button type="button" onClick={nextFromDetails} className={`mt-8 w-full sm:w-auto ${primaryBtn}`}>
              Continue <span aria-hidden>&rarr;</span>
            </button>
          ) : null}
        </fieldset>

        {/* 3. Review and send */}
        <fieldset hidden={!shown(2)} className="rr-journey__step">
          {heading(2, "Check and send")}
          {journey ? (
            <dl className="mt-6 divide-y divide-[var(--card-border)] rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)]">
              {(
                [
                  ["Request", topicLabel, 0],
                  ["Name", name, 1],
                  ["Practice", practice, 1],
                  ["Phone", phone, 1],
                  ["Email", email, 1],
                  ["Pads", topic === "pads" ? PADS.find((p) => p.value === padsCount)?.label ?? "" : "", 1],
                  ["Deliver to", topic === "pads" ? address : "", 1],
                  ["Access for", topic === "portal" ? users : "", 1],
                  ["Best time", topic === "visit" ? VISIT.find((v) => v.value === visitTime)?.label ?? "" : "", 1],
                  ["Message", message, 1],
                ] as [string, string, number][]
              )
                .filter(([, v]) => v)
                .map(([k, v, s]) => (
                  <div key={k} className="flex items-start justify-between gap-4 px-5 py-3.5">
                    <dt className="text-[0.9rem] text-fg-subtle">{k}</dt>
                    <dd className="flex items-start gap-3 text-right text-[0.97rem] text-fg">
                      <span className="whitespace-pre-line">{v}</span>
                      <button type="button" onClick={() => go(s)} className="shrink-0 text-[0.88rem] font-semibold text-accent hover:underline">
                        Edit
                      </button>
                    </dd>
                  </div>
                ))}
            </dl>
          ) : null}

          {/* Honeypot. Hidden from everyone, including screen readers. */}
          <div aria-hidden className="hidden">
            <label htmlFor="r-website">Do not fill this in</label>
            <input id="r-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <input type="hidden" name="startedAt" value={startedAt} />

          <button type="submit" disabled={pending} className={`mt-8 w-full sm:w-auto ${primaryBtn}`}>
            {pending ? "Sending..." : "Send to our practice manager"}
          </button>
        </fieldset>
      </div>
    </form>
  );
}
