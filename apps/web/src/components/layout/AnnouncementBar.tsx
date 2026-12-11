/**
 * AnnouncementBar - top slim bar with shipping and WhatsApp contact.
 * Static position (not sticky/fixed). Single responsibility.
 */
export default function AnnouncementBar() {
  return (
    <div className="h-8 bg-[#0F1F1A] text-white text-xs flex items-center justify-center gap-2 px-4">
      <span>Envío gratis Bogotá + $6.500 nacional</span>
      <span>|</span>
      <a
        href="tel:+573001234567"
        className="hover:underline"
        aria-label="WhatsApp +57 300 123 4567"
      >
        WhatsApp +57 300 123 4567
      </a>
    </div>
  );
}
