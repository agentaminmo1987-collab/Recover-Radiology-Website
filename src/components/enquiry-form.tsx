"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/contact/actions";
import { clinic, getModalityMustKnow, team } from "@/lib/clinic";
import { ACCEPT_ATTR } from "@/lib/upload-constants";
import { serviceIcons } from "@/components/service-icons";

/**
 * Book a scan, as a short journey rather than a form (owner, 30 Nov 2026):
 * scan, then when, then name and phone, then the referral, then send.
 *
 * Still one real <form> posting to the same server action, so validation,
 * rate limiting, the honeypot and the referral upload rules are unchanged.
 *
 * PROGRESSIVE ENHANCEMENT. Before the client takes over (and with JavaScript
 * off) every step renders at once, stacked, as an ordinary form that submits.
 * Once mounted, one step shows at a time; the others stay in the DOM with
 * `hidden`, so every value (and the chosen files) still posts with the form.
 */

const services = [
  { value: "ultrasound", label: "Ultrasound" },
  { value: "ct", label: "CT" },
  { value: "x-ray", label: "X-ray" },
  { value: "interventional", label: "Interventional procedure" },
  // Just the four scans (owner, 1 Dec 2026): "Not sure yet" and "General
  // enquiry" removed. General questions go by email or phone.
] as const;

/**
 * Parts of the day, not clock times. The clinic books against real availability
 * by phone, so offering "10:15am" would read as a slot the visitor had secured.
 */
const times = [
  { value: "morning", label: "Morning" },
  { value: "midday", label: "Around midday" },
  { value: "afternoon", label: "Afternoon" },
  { value: "any", label: "Any time" },
] as const;

const STEPS = ["service", "when", "you", "referral", "send"] as const;
type Step = (typeof STEPS)[number];

/** Which step each server-side field error belongs to. */
const FIELD_STEP: Record<string, Step> = {
  service: "service",
  preferredDate: "when",
  preferredTime: "when",
  name: "you",
  phone: "you",
  email: "you",
  referral: "referral",
  message: "send",
};

type NextRead = { href: string; label: string; hint: string };

const COST: NextRead = {
  href: "/billing",
  label: "What it will cost",
  hint: "Most services are bulk billed. The exceptions are listed.",
};
const IMAGES: NextRead = {
  href: "/insights/what-happens-to-your-images",
  label: "What happens to your images after the scan?",
  hint: "Who reads them, and how the report reaches your doctor.",
};

/**
 * What to read while they wait, matched to the scan they booked (owner,
 * 30 Nov 2026). Preparation first, because getting it wrong costs a second
 * trip. Two links only (owner, 30 Nov 2026).
 */
function nextReads(service: string): NextRead[] {
  const byScan: Record<string, NextRead[]> = {
    ultrasound: [
      { href: "/ultrasound#preparation", label: "How to prepare for your ultrasound", hint: "Some ultrasounds need fasting or a full bladder. Worth checking now." },
      { href: "/insights/why-ultrasound-for-soft-tissue-injuries", label: "Why ultrasound for a soft tissue injury?", hint: "What it shows that a still image cannot." },
      { ...COST, hint: "Most ultrasound is bulk billed. Obstetric scans are the exception." },
    ],
    ct: [
      { href: "/ct#preparation", label: "How to prepare for your CT", hint: "Especially if your scan uses contrast." },
      IMAGES,
      { ...COST, hint: "CT is bulk billed." },
    ],
    "x-ray": [
      { href: "/x-ray#preparation", label: "How to prepare for your X-ray", hint: "Usually nothing special, but worth a quick look." },
      { href: "/insights/what-does-a-radiographer-do", label: "What does a radiographer do?", hint: "The person who will take your X-ray." },
      IMAGES,
    ],
    interventional: [
      { href: "/interventional#preparation", label: "Before your procedure: blood thinners and medicines", hint: "What we need to know in advance, and how to prepare on the day." },
      { href: "/insights/osteoarthritis-injections-evidence", label: "CT guided injections for osteoarthritis", hint: "What the evidence says." },
      { ...COST, hint: "Most procedures are bulk billed. Some are not, and we tell you the fee first." },
    ],
  };
  const reads = byScan[service] ?? [
    { href: "/patient-information", label: "Preparing for your scan", hint: "Some scans need fasting or a full bladder. Worth checking now." },
    COST,
    { href: "/our-clinic", label: "See the clinic", hint: "The rooms, the parking, and where to find the door." },
  ];
  // One article only (owner, 1 Dec 2026): how to prepare for the scan booked.
  return reads.slice(0, 1);
}

/**
 * A short note on the confirmation, written in that person's own voice and
 * signed with their photo and name (owner, 1 Dec 2026). No boxed card: the
 * words take the full width and the signature sits underneath, so nothing has
 * to squeeze beside a photo on a phone.
 */
function ConfirmNote({
  name,
  role,
  photo,
  href,
  linkLabel,
  children,
  lede = false,
}: {
  name: string;
  role?: string;
  photo?: string;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
  lede?: boolean;
}) {
  return (
    <figure className="m-0">
      <blockquote
        className="m-0 text-pretty text-[1.05rem] leading-[1.6] text-fg"
        {...(lede ? { "data-confirm-lede": "" } : {})}
      >
        {children}
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        {photo ? (
          <picture className="block h-12 w-12 shrink-0 overflow-hidden rounded-full bg-surface-raised">
            <source type="image/avif" srcSet={`${photo}-400.avif`} />
            <img
              src={`${photo}-400.webp`}
              alt=""
              width={48}
              height={60}
              className="h-full w-full object-cover object-top"
            />
          </picture>
        ) : null}
        <span className="leading-[1.3]">
          <span className="block font-semibold text-fg">
            {name}
            {role ? <span className="font-normal text-fg-muted">, {role}</span> : null}
          </span>
          <a href={href} className="text-[0.9rem] font-medium text-accent hover:underline">
            {linkLabel} <span aria-hidden>&rarr;</span>
          </a>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * The lead who will look after them, on the confirmation (owner, 30 Nov
 * 2026): Matt for ultrasound, Marlon for CT and X-ray. Names, roles and photos
 * come from `team`, so a change there updates this too.
 */
function leadFor(service: string) {
  // Each opens that team on the Our team page (owner, 30 Nov 2026).
  if (service === "ultrasound")
    return { person: team.sonographers[0], group: "ultrasound team", href: "/our-team#sonography" };
  if (service === "ct" || service === "x-ray")
    return { person: team.radiographers[0], group: "radiography team", href: "/our-team#radiography" };
  return undefined;
}

const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const prettyDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" });
};

export const fieldBase =
  "w-full rounded-[var(--radius-md)] border bg-[var(--field-bg)] px-4 py-3 text-[1.05rem] " +
  "text-[var(--field-text)] placeholder:text-[var(--field-placeholder)] " +
  "transition-colors duration-[var(--rr-dur-micro)] min-h-[52px]";

export const primaryBtn =
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[var(--radius-md)] " +
  "bg-[var(--btn-primary-bg)] px-7 font-semibold text-[var(--btn-primary-text)] " +
  "transition-colors hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-60";

const ghostBtn =
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[var(--radius-md)] " +
  "border border-[var(--border-strong)] px-6 font-semibold text-fg transition-colors " +
  "hover:border-accent hover:text-accent";

/** A big tappable choice: a real radio with a real label, styled as a card. */
export function Choice({
  id,
  name,
  value,
  checked,
  onChange,
  onPick,
  disabled,
  children,
}: {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  /** Runs on every pick, even of the option already chosen (click fires; change does not). */
  onPick?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        onClick={onPick}
        disabled={disabled}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className={
          "flex min-h-[60px] cursor-pointer items-center gap-3 rounded-[var(--radius-lg)] border px-4 py-3 " +
          "text-[1.02rem] font-semibold transition-colors duration-[var(--rr-dur-micro)] " +
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent " +
          (checked
            ? "border-accent bg-[color-mix(in_srgb,var(--accent)_12%,var(--card-bg))] text-accent ring-1 ring-accent"
            : "border-[var(--card-border)] bg-[var(--card-bg)] text-fg hover:border-accent")
        }
      >
        {children}
        {checked ? (
          <svg aria-hidden viewBox="0 0 20 20" className="ml-auto h-5 w-5 shrink-0 text-accent">
            <circle cx="10" cy="10" r="9" fill="currentColor" />
            <path d="M6 10.4l2.6 2.6L14 7.6" fill="none" stroke="var(--accent-contrast)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </label>
    </div>
  );
}

export function IconDot({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-accent"
    >
      {children}
    </span>
  );
}

export function ChatIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M20 12.5a7.5 7.5 0 0 1-10.9 6.7L4 20.5l1.4-4.6A7.5 7.5 0 1 1 20 12.5z" />
      <path d="M8.6 12h.01M12 12h.01M15.4 12h.01" strokeWidth={2.2} />
    </svg>
  );
}

export function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-[0.92rem] font-medium text-[var(--danger)]">
      {children}
    </p>
  );
}

export function EnquiryForm({
  initialService = "",
}: {
  /** Preselect the scan (service pages, owner 1 Dec 2026): starts at "when". */
  initialService?: string;
} = {}) {
  const [state, formAction, pending] = useActionState<EnquiryState, FormData>(
    submitEnquiry,
    {},
  );
  const [startedAt, setStartedAt] = useState(0);
  /** null until mounted: render every step, so the form works without JS. */
  const [step, setStep] = useState<number | null>(null);
  const [service, setService] = useState<string>(initialService);
  const [when, setWhen] = useState<"" | "asap" | "date">("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [localErr, setLocalErr] = useState<Record<string, string>>({});
  /**
   * Date bounds are set after mount rather than at render. "Today" depends on
   * the visitor's timezone, so computing it during SSR would mismatch. The
   * server revalidates the same window regardless.
   */
  const [bounds, setBounds] = useState({ min: "", max: "" });
  const successRef = useRef<HTMLDivElement>(null);
  const headingRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const moved = useRef(false);
  /** Set when the visitor taps Edit on the summary, so they return to it. */
  const returnTo = useRef<number | null>(null);

  useEffect(() => {
    // Mount-only by design (see above): these values must not exist during SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStartedAt(Date.now());
    const now = new Date();
    const limit = new Date(now);
    limit.setMonth(limit.getMonth() + 6);
    setBounds({ min: isoDay(now), max: isoDay(limit) });
    setStep(initialService ? 1 : 0);
    // Mount-only: the preselected scan never changes after load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!state.ok) return;
    // Land at the top of the page (owner, 30 Nov 2026): focusing the panel on
    // its own scrolled it to the middle. Focus still moves to it for screen
    // readers, without scrolling. Instant under reduced motion.
    successRef.current?.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // To the top of the confirmation, wherever the form sits: the top of the
    // contact page, or under the hero on the phone home page (1 Dec 2026).
    successRef.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  }, [state.ok]);

  // A server-side error sends the visitor back to the step that holds it.
  useEffect(() => {
    const keys = Object.keys(state.fieldErrors ?? {});
    if (!keys.length) return;
    const first = STEPS.findIndex((s) => keys.some((k) => FIELD_STEP[k] === s));
    if (first >= 0) go(first);
  }, [state.fieldErrors]);

  // Move focus to the new step's question, so keyboard and screen reader users
  // land where the sighted user is looking. Not on first mount.
  useEffect(() => {
    if (step === null) return;
    if (!moved.current) return;
    headingRefs.current[step]?.focus();
  }, [step]);

  /** Move forward: back to the summary if editing from it, else to `i`. */
  function next(i: number) {
    const r = returnTo.current;
    returnTo.current = null;
    go(r ?? i);
  }

  function go(i: number) {
    moved.current = true;
    setLocalErr({});
    setStep(Math.max(0, Math.min(STEPS.length - 1, i)));
  }

  const err = { ...(state.fieldErrors ?? {}), ...localErr };
  const border = (k: string) =>
    err[k] ? "border-[var(--field-invalid)]" : "border-[var(--field-border)]";
  /** General enquiry: one screen with the details fieldset and the send fieldset together. */
  const general = service === "general";
  const shown = (i: number) =>
    step === null || step === i || (general && step === 2 && i === 4);
  const journey = step !== null;

  function nextFromWhen() {
    if (!when) return setLocalErr({ when: "Choose one to carry on." });
    if (when === "date" && !date)
      return setLocalErr({ preferredDate: "Pick a date, or choose as soon as possible." });
    next(2);
  }

  function nextFromYou() {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Tell us your name.";
    if (phone.trim().length < 6) e.phone = "A contact number lets us call you back.";
    if (Object.keys(e).length) return setLocalErr(e);
    next(3);
  }

  if (state.ok) {
    const firstName = name.trim().split(/\s+/)[0] ?? "";
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        className="scroll-mt-24 rounded-[var(--radius-lg)] border border-accent bg-surface-sunken p-8"
      >
        {/* Confirmation (owner, 1 Dec 2026): thanks by name, then a note from
            Emily, whose team calls, and a note from the lead of the team doing
            the scan. Both in their own words, signed with their photo. */}
        <h3 className="text-[1.5rem] font-semibold tracking-[-0.01em]">
          {firstName ? `Thanks, ${firstName}.` : "Thanks."}
        </h3>

        <div className="mt-6">
          <ConfirmNote
            lede
            name={team.practiceManager.name}
            role={team.practiceManager.role}
            photo={team.practiceManager.photo}
            href="/our-team#reception"
            linkLabel="Meet our reception team"
          >
            Hi{firstName ? ` ${firstName}` : ""}, I&rsquo;m {team.practiceManager.name}. Someone from my team will give
            you a call shortly {service === "general" ? "about your enquiry" : "to confirm a time"}. If it is
            urgent, calling is faster:{" "}
            <a href={clinic.phone.href} className="tabular whitespace-nowrap font-medium text-accent hover:underline">
              {clinic.phone.display}
            </a>
            .
          </ConfirmNote>
        </div>

        {(() => {
          const lead = leadFor(service);
          if (!lead) return null;
          const first = lead.person.name.split(" ")[0];
          return (
            <div className="mt-7 border-t border-[var(--card-border)] pt-7">
              <ConfirmNote
                name={lead.person.name}
                role={lead.person.role}
                photo={lead.person.photo}
                href={lead.href}
                linkLabel={`Meet the ${lead.group}`}
              >
                I&rsquo;m {first}. My {lead.group} and I look forward to meeting you and looking after
                your scan.
              </ConfirmNote>
            </div>
          );
        })()}

        {/* Ordered by what actually happens next. Preparation first, because
            some scans need fasting or a full bladder; cost second. */}
        <div className="mt-8 border-t border-[var(--card-border)] pt-6">
          {/* Safety first for procedures: blood thinners change whether and
              when a procedure can go ahead, so it is said here, not only
              behind a link (owner, 30 Nov 2026). Uses the same wording as the
              service and procedure pages. */}
          {service === "interventional" ? (
            <div role="note" className="mb-6 rounded-[var(--radius-md)] border border-accent bg-[color-mix(in_srgb,var(--accent)_8%,var(--card-bg))] px-5 py-4">
              <p className="font-semibold text-fg">Taking blood thinning medication?</p>
              <p className="mt-1 text-[0.95rem] leading-[1.55] text-fg-muted">
                {getModalityMustKnow("interventional")} Call us on{" "}
                <a href={clinic.phone.href} className="tabular font-medium text-accent hover:underline">
                  {clinic.phone.display}
                </a>{" "}
                if you have not told us yet.
              </p>
            </div>
          ) : null}
          <h4 className="text-[0.8rem] font-semibold tracking-[0.01em] text-fg-subtle">
            While you wait to hear from us
          </h4>
          <ul className="mt-4 grid gap-3">
            {nextReads(service).map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group flex min-h-[56px] items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] px-5 py-3 transition-colors hover:border-accent"
                >
                  <span>
                    <span className="block font-semibold text-fg">{l.label}</span>
                    <span className="mt-0.5 block text-[0.88rem] leading-[1.4] text-fg-subtle">{l.hint}</span>
                  </span>
                  <span aria-hidden className="shrink-0 text-accent transition-transform group-hover:translate-x-1">
                    &rarr;
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const serviceLabel = services.find((s) => s.value === service)?.label ?? "";
  const whenLabel =
    when === "date" && date
      ? `${prettyDay(date)}${time ? `, ${times.find((t) => t.value === time)?.label.toLowerCase()}` : ""}`
      : "As soon as possible";

  const heading = (i: number, text: string, hint?: string) => (
    <legend className="contents">
      <h3
        ref={(el) => {
          headingRefs.current[i] = el;
        }}
        tabIndex={-1}
        className="text-balance text-[1.45rem] font-semibold leading-[1.2] tracking-[-0.01em] outline-none md:text-[1.7rem]"
      >
        {text}
      </h3>
      {hint ? <p className="mt-2 text-[0.95rem] text-fg-subtle">{hint}</p> : null}
    </legend>
  );

  return (
    // encType is explicit so the form still carries files when the action falls
    // back to a plain browser POST with JavaScript unavailable.
    <form
      action={formAction}
      encType="multipart/form-data"
      noValidate
      className="rr-journey"
      onSubmit={(e) => {
        // A general enquiry is one screen, so check it before it goes.
        if (!journey || !general) return;
        const errs: Record<string, string> = {};
        if (name.trim().length < 2) errs.name = "Tell us your name.";
        if (phone.trim().length < 6) errs.phone = "A contact number lets us call you back.";
        if (message.trim().length < 2) errs.message = "Tell us what your enquiry is about.";
        if (Object.keys(errs).length) {
          e.preventDefault();
          setLocalErr(errs);
        }
      }}
    >
      {/* Progress and Back. Only once the journey is running. */}
      {journey ? (
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4">
            {step! > 0 ? (
              <button
                type="button"
                onClick={() => {
                  returnTo.current = null;
                  go(general ? 0 : step! - 1);
                }}
                className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] px-1 text-[0.95rem] font-semibold text-accent hover:underline"
              >
                <span aria-hidden>&larr;</span> Back
              </button>
            ) : (
              <span />
            )}
            <p className="tabular text-[0.88rem] text-fg-subtle" aria-live="polite">
              {general && step! > 0 ? "General enquiry" : `Step ${step! + 1} of ${STEPS.length}`}
            </p>
          </div>
          <div aria-hidden hidden={general && step! > 0} className="mt-3 grid grid-cols-5 gap-1.5">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={
                  "h-1.5 rounded-full transition-colors duration-[var(--rr-dur-base)] " +
                  (i <= step! ? "bg-accent" : "bg-[var(--card-border)]")
                }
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
        {/* 1. What scan */}
        <fieldset hidden={!shown(0)} className="rr-journey__step">
          {heading(0, "What scan are you looking to book?")}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {services.map((s) => {
              const Icon = serviceIcons[s.value];
              return (
                <Choice
                  key={s.value}
                  id={`service-${s.value}`}
                  name="service"
                  value={s.value}
                  checked={service === s.value}
                  onChange={() => {
                    setService(s.value);
                    // Picking is the answer, so carry straight on.
                    if (!journey) return;
                    window.setTimeout(() => next(1), 220);
                  }}
                >
                  <IconDot>
                    <Icon className="h-5 w-5" />
                  </IconDot>
                  {s.label}
                </Choice>
              );
            })}
          </div>
          <ErrorText id="service-error">{err.service}</ErrorText>
        </fieldset>

        {/* 2. When */}
        <fieldset hidden={!shown(1)} className="rr-journey__step">
          {heading(1, "When would you like it done?", "We confirm the exact time with you by phone.")}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Choice
              id="when-asap"
              name="when"
              value="asap"
              checked={when === "asap"}
              onChange={() => setWhen("asap")}
              // Nothing more to ask, so carry straight on (owner, 1 Dec 2026).
              // A preferred date still needs Continue once it is picked.
              onPick={() => {
                if (journey) window.setTimeout(() => next(2), 220);
              }}
            >
              As soon as possible
            </Choice>
            <Choice id="when-date" name="when" value="date" checked={when === "date"} onChange={() => setWhen("date")}>
              I have a preferred date
            </Choice>
          </div>
          <ErrorText id="when-error">{err.when}</ErrorText>

          {/* "As soon as possible" travels as the soonest time, with no date. */}
          {when === "asap" ? <input type="hidden" name="preferredTime" value="any" /> : null}

          <div hidden={journey && when !== "date"} className="mt-6 space-y-6">
            <div>
              <label htmlFor="preferredDate" className="block text-[0.95rem] font-medium text-fg">
                Preferred date
              </label>
              <input
                id="preferredDate"
                name="preferredDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={when === "asap"}
                min={bounds.min || undefined}
                max={bounds.max || undefined}
                aria-describedby={err.preferredDate ? "preferredDate-error" : undefined}
                className={`mt-2 ${fieldBase} ${border("preferredDate")} sm:max-w-xs`}
              />
              <ErrorText id="preferredDate-error">{err.preferredDate}</ErrorText>
            </div>
            <div role="group" aria-labelledby="time-label">
              <p id="time-label" className="text-[0.95rem] font-medium text-fg">
                Preferred time
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {times.map((t) => (
                  <Choice
                    key={t.value}
                    id={`time-${t.value}`}
                    name="preferredTime"
                    value={t.value}
                    checked={time === t.value}
                    onChange={() => setTime(t.value)}
                    disabled={when === "asap"}
                  >
                    <span className="text-[0.95rem]">{t.label}</span>
                  </Choice>
                ))}
              </div>
              <ErrorText id="preferredTime-error">{err.preferredTime}</ErrorText>
            </div>
          </div>

          {journey ? (
            <button type="button" onClick={nextFromWhen} className={`mt-8 w-full sm:w-auto ${primaryBtn}`}>
              Continue <span aria-hidden>&rarr;</span>
            </button>
          ) : null}
        </fieldset>

        {/* 3. Name and phone */}
        <fieldset hidden={!shown(2)} className="rr-journey__step">
          {general
            ? heading(2, "General enquiry", "Leave your details and your question, and we will get back to you.")
            : heading(2, "What's your name and number?", "So our team can call you to confirm.")}
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="name" className="block text-[0.95rem] font-medium text-fg">
                Your name
              </label>
              <input
                id="name"
                name="name"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && journey) {
                    e.preventDefault();
                    document.getElementById("phone")?.focus();
                  }
                }}
                aria-describedby={err.name ? "name-error" : undefined}
                className={`mt-2 ${fieldBase} ${border("name")}`}
              />
              <ErrorText id="name-error">{err.name}</ErrorText>
            </div>
            <div>
              <label htmlFor="phone" className="block text-[0.95rem] font-medium text-fg">
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && journey) {
                    e.preventDefault();
                    if (general) document.getElementById("email")?.focus();
                    else nextFromYou();
                  }
                }}
                aria-describedby={err.phone ? "phone-error" : undefined}
                className={`mt-2 ${fieldBase} ${border("phone")}`}
              />
              <ErrorText id="phone-error">{err.phone}</ErrorText>
            </div>
            {general || !journey ? (
              <div>
                <label htmlFor="email" className="block text-[0.95rem] font-medium text-fg">
                  Email <span className="font-normal text-fg-subtle">Optional</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-describedby={err.email ? "email-error" : undefined}
                  className={`mt-2 ${fieldBase} ${border("email")}`}
                />
                <ErrorText id="email-error">{err.email}</ErrorText>
              </div>
            ) : null}
          </div>
          {journey && !general ? (
            <button type="button" onClick={nextFromYou} className={`mt-8 w-full sm:w-auto ${primaryBtn}`}>
              Continue <span aria-hidden>&rarr;</span>
            </button>
          ) : null}
        </fieldset>

        {/* 4. Referral */}
        <fieldset hidden={!shown(3)} className="rr-journey__step">
          {heading(3, "Do you want to attach your referral?", "A photo of the paper form is fine. You can also bring it on the day.")}

          <div className="mt-6">
            <label htmlFor="referral" className={journey ? "sr-only" : "block text-[0.95rem] font-medium text-fg"}>
              Your referral (PDF, JPG, PNG or HEIC, up to 3 files, 10MB each)
            </label>
            <input
              ref={fileRef}
              id="referral"
              name="referral"
              type="file"
              multiple
              accept={ACCEPT_ATTR}
              onChange={(e) => setFiles(Array.from(e.target.files ?? []).map((f) => f.name))}
              aria-describedby={err.referral ? "referral-error" : undefined}
              className={
                journey
                  ? "sr-only"
                  : "mt-2 w-full rounded-[var(--radius-md)] border border-dashed border-[var(--field-border)] px-4 py-3 text-fg-muted"
              }
            />

            {journey ? (
              files.length ? (
                <div className="rounded-[var(--radius-lg)] border border-accent bg-[color-mix(in_srgb,var(--accent)_6%,var(--card-bg))] p-4">
                  <p role="status" className="font-semibold text-fg">
                    {files.length === 1 ? "1 file attached" : `${files.length} files attached`}
                  </p>
                  <ul className="mt-2 space-y-1 text-[0.92rem] text-fg-muted">
                    {files.map((f) => (
                      <li key={f} className="truncate">
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="mt-3 min-h-11 text-[0.92rem] font-semibold text-accent hover:underline"
                  >
                    Choose different files
                  </button>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => fileRef.current?.click()} className={primaryBtn}>
                    Attach my referral
                  </button>
                  <button type="button" onClick={() => next(4)} className={ghostBtn}>
                    Skip, I&rsquo;ll bring it with me
                  </button>
                </div>
              )
            ) : null}
            <ErrorText id="referral-error">{err.referral}</ErrorText>

            {/* At the point of collection: a referral is health information,
                and the Privacy Act expects the notice at or before collection. */}
            <p className="mt-4 text-[0.88rem] leading-[1.5] text-fg-subtle">
              A referral is health information. It is sent encrypted, stored
              privately and seen only by practice staff.{" "}
              <a href="/legal/privacy" className="font-medium text-accent underline underline-offset-2">
                How we handle it
              </a>
              .
            </p>
          </div>

          {journey && files.length ? (
            <button type="button" onClick={() => next(4)} className={`mt-8 w-full sm:w-auto ${primaryBtn}`}>
              Continue <span aria-hidden>&rarr;</span>
            </button>
          ) : null}
        </fieldset>

        {/* 5. Review and send */}
        <fieldset hidden={!shown(4)} className="rr-journey__step">
          {general ? null : heading(4, journey ? "Ready to send?" : "Anything else, then send")}

          {journey && !general ? (
            <dl className="mt-6 divide-y divide-[var(--card-border)] rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)]">
              {[
                { k: "Scan", v: serviceLabel, to: 0 },
                { k: "When", v: whenLabel, to: 1 },
                { k: "Name", v: name, to: 2 },
                { k: "Phone", v: phone, to: 2 },
                { k: "Referral", v: files.length ? `${files.length} attached` : "Bringing it on the day", to: 3 },
              ].map((r) => (
                <div key={r.k} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div className="min-w-0">
                    <dt className="text-[0.82rem] text-fg-subtle">{r.k}</dt>
                    <dd className="break-words font-semibold text-fg">{r.v || "Not given"}</dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      returnTo.current = 4;
                      go(r.to);
                    }}
                    className="min-h-11 shrink-0 px-1 text-[0.9rem] font-semibold text-accent hover:underline"
                  >
                    Edit<span className="sr-only"> {r.k.toLowerCase()}</span>
                  </button>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-6">
            <label htmlFor="message" className="block text-[0.95rem] font-medium text-fg">
              {general ? (
                "Your enquiry"
              ) : (
                <>
                  Anything else we should know? <span className="font-normal text-fg-subtle">Optional</span>
                </>
              )}
            </label>
            <textarea
              id="message"
              name="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={general ? 5 : 3}
              aria-describedby={err.message ? "message-error" : undefined}
              className={`mt-2 ${fieldBase} ${border("message")} resize-y`}
            />
            <ErrorText id="message-error">{err.message}</ErrorText>
          </div>

          {/* Honeypot. Hidden from everyone, including screen readers. */}
          <div aria-hidden className="hidden">
            <label htmlFor="website">Do not fill this in</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <input type="hidden" name="startedAt" value={startedAt} />

          <button type="submit" disabled={pending} className={`mt-8 w-full sm:w-auto ${primaryBtn}`}>
            {pending ? "Sending..." : general ? "Send enquiry" : "Send booking request"}
          </button>

          <p className="mt-5 text-[0.88rem] leading-[1.55] text-fg-subtle">
            We use these details, and anything you attach, only to book and carry
            out your scan. See our{" "}
            <a href="/legal/privacy" className="font-medium text-accent underline underline-offset-2">
              privacy notice
            </a>
            . This is not monitored outside business hours, so for anything urgent
            please call{" "}
            <a href={clinic.phone.href} className="tabular text-accent hover:underline">
              {clinic.phone.display}
            </a>
            .
          </p>
        </fieldset>
      </div>
    </form>
  );
}
