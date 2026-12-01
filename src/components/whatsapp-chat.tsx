import { clinic } from "@/lib/clinic";

/**
 * WhatsApp chat, as another way to reach the clinic (owner, 1 Dec 2026).
 *
 * A plain click-to-chat link (wa.me), so there is no third-party script, no
 * cookie and nothing to load: it opens WhatsApp on the phone, or WhatsApp Web
 * on a computer, with a short greeting ready to send. Nothing renders until
 * clinic.whatsapp.number is set, so it cannot point at a wrong number.
 *
 * Phones only (owner, 1 Dec 2026): a round button bottom right (44px, the
 * smallest tap target; owner asked for it smaller than the first 56px), sitting above
 * the booking bar. Desktop visitors are not offered it.
 */
export function waLink(text = `Hi ${clinic.name}, `) {
  return `https://wa.me/${clinic.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm5.8 14.1c-.24.69-1.42 1.32-1.96 1.37-.5.05-.98.23-3.3-.69-2.78-1.1-4.56-3.93-4.7-4.11-.13-.18-1.12-1.49-1.12-2.85 0-1.35.71-2.02.96-2.29.25-.28.55-.35.73-.35h.53c.17 0 .4-.07.62.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.28.71 1.17 1.53 1.9 1.05.93 1.93 1.22 2.21 1.36.27.14.43.12.59-.07.16-.18.69-.8.87-1.08.18-.28.37-.23.62-.14.25.09 1.6.75 1.87.89.28.14.46.21.53.32.07.12.07.67-.17 1.36Z" />
    </svg>
  );
}

export function WhatsAppChat() {
  if (!clinic.whatsapp.number) return null;
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-[calc(88px+env(safe-area-inset-bottom,0px))] right-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_-10px_rgb(0_0_0/0.45)] transition-transform hover:scale-105 sm:hidden"
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
