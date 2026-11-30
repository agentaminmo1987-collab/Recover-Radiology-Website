/**
 * Custom line icons for the four services (owner, 30 Nov 2026). One family:
 * 24px grid, 1.6 stroke, round caps and joins, currentColor, so they take the
 * brand green from their parent and stay crisp at any size. Decorative: the
 * service name always sits beside the icon, so each is aria-hidden.
 */
type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Probe sending sound waves down into the body. */
export function UltrasoundIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className}>
      {/* Probe: narrow handle flaring to a curved transducer face. */}
      <path d="M10.6 2.5h2.8c.4 0 .7.3.7.7v2.6l2.3 3.1c.3.4.4.8.4 1.3H7.2c0-.5.1-.9.4-1.3l2.3-3.1V3.2c0-.4.3-.7.7-.7z" />
      <path d="M7.2 10.2c3.1 1.3 6.5 1.3 9.6 0" />
      {/* Sound fanning out from the face. */}
      <path d="M8.4 14.2a6 6 0 0 0 7.2 0" />
      <path d="M6.4 17.2a9.6 9.6 0 0 0 11.2 0" />
      <path d="M4.4 20.3a13.4 13.4 0 0 0 15.2 0" opacity=".55" />
    </svg>
  );
}

/** The CT ring front-on, with the table coming out toward you (owner's pick, 30 Nov 2026). */
export function CtIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="10" r="8" />
      <circle cx="12" cy="10" r="3.6" />
      <path d="M9.6 12.6h4.8l2.6 8.4H7z" />
    </svg>
  );
}

/** A chest film: spine and ribs on the plate (owner's pick, 30 Nov 2026). */
export function XrayIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="3" width="18" height="18" rx="3.2" />
      <path d="M12 6v12" />
      <path d="M12 8c-2.2 0-4 .7-5 2M12 8c2.2 0 4 .7 5 2M12 11c-2.3 0-4.2.8-5.2 2.2M12 11c2.3 0 4.2.8 5.2 2.2M12 14c-2 0-3.6.7-4.5 1.8M12 14c2 0 3.6.7 4.5 1.8" />
    </svg>
  );
}

/** Syringe and needle: image guided injections. */
export function InterventionalIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M13.6 7.6 16.4 10.4 9.4 17.4 6.6 14.6z" />
      <path d="M15 9l3.6-3.6M17 3.8l3.2 3.2" />
      <path d="M8 16l-4 4" />
      <path d="M11.2 10 12.4 11.2M9.8 11.4 11 12.6" />
    </svg>
  );
}

export const serviceIcons = {
  ultrasound: UltrasoundIcon,
  ct: CtIcon,
  "x-ray": XrayIcon,
  interventional: InterventionalIcon,
} as const;
