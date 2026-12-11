/**
 * Footer - minimal utility footer with trust badges.
 * Dark bg #10101B, 3-part: brand | Wompi secured | payment methods.
 * 11-12px type, hairline top.
 */
import { cn } from '@/shared/lib/utils.js';

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps = {}) {
  return (
    <footer
      className={cn(
        'mt-auto border-t border-b-[#B3C1D7]/20 bg-[#10101B] text-[#E8E8EA]',
        'py-6 px-4 sm:px-6 lg:px-8',
        className,
      )}
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Left: brand */}
          <div className="text-[11px] font-medium text-[#E8E8EA]/80">
            &copy; 2024 checkout-flow-store
          </div>

          {/* Center: Payments secured by Wompi */}
          <div className="text-center md:text-center flex-1">
            <p className="text-[11px] font-medium text-[#E8E8EA]/60 mb-1">
              Payments secured by
            </p>
            <span className="text-[11px] font-bold text-wompi-purple">Wompi</span>
          </div>

          {/* Right: payment methods */}
          <div className="flex items-center gap-3 text-right md:text-right">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-medium text-[#E8E8EA]/60 mr-1">
                Accepted:
              </span>
              <div className="flex items-center gap-1">
                <span
                  className="inline-block w-6 h-3 border border-[#E8E8EA]/40 rounded"
                  title="VISA"
                />
                <span
                  className="inline-block w-6 h-3 border border-[#E8E8EA]/40 rounded"
                  title="MasterCard"
                />
                <span
                  className="inline-block w-6 h-3 border border-[#E8E8EA]/40 rounded"
                  title="PSE"
                />
                <span
                  className="inline-block w-6 h-3 border border-[#E8E8EA]/40 rounded"
                  title="Nequi"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Trust badges row */}
        <div className="mt-4 flex items-center justify-center gap-6 text-[10px]">
          <div className="flex items-center gap-1 text-[#E8E8EA]/50">
            <span className="w-3 h-3 border border-current rounded-full" />
            <span>SSL Secure</span>
          </div>
          <div className="flex items-center gap-1 text-[#E8E8EA]/50">
            <span className="w-3 h-3 border border-current rounded-full" />
            <span>Fraud Protection</span>
          </div>
          <div className="flex items-center gap-1 text-[#E8E8EA]/50">
            <span className="w-3 h-3 border border-current rounded-full" />
            <span>PCI Compliant</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
