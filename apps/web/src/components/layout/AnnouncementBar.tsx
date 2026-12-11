/**
 * AnnouncementBar - top slim bar with shipping and WhatsApp contact.
 * Single responsibility: render a fixed-height announcement strip.
 */
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon.js';
import { cn } from '@/shared/lib/utils.js';

interface AnnouncementBarProps {
  className?: string;
}

export function AnnouncementBar({ className }: AnnouncementBarProps = {}) {
  return (
    <div
      className={cn(
        'h-8 bg-[#0F1F1A] text-white text-xs flex items-center justify-center gap-2',
        className,
      )}
    >
      <span>Envío gratis Bogotá + $6.500 nacional</span>
      <span className="text-[#0F1F1A]/20">|</span>
      <a
        href="tel:+573001234567"
        className="text-[#0F1F1A]/80 hover:text-white underline underline-offset-2"
        aria-label="WhatsApp +57 300 123 4567"
      >
        WhatsApp +57 300 123 4567
      </a>
    </div>
  );
}

export default AnnouncementBar;
