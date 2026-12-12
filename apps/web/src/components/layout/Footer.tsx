/**
 * Footer - 4 columns Bogotá real contact + legal.
 * Dark bg #0F1F1A, 4 cols: brand, contacto, ayuda, legal.
 * Base row with copyright, Wompi and payment methods.
 */
import { cn } from '@/shared/lib/utils';

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps = {}) {
  return (
    <footer
      className={cn(
        'bg-[#0F1F1A] text-[#E5E7EB]',
        'px-6 py-12',
        className,
      )}
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col1: Brand */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <img
                src="/logo-w-bag-512.png"
                alt="WARA"
                className="h-8 w-8 rounded-xl"
              />
              <span className="font-extrabold tracking-[-0.02em] text-[#E5E7EB] text-xl">
                WARA
              </span>
            </div>
            <p className="text-sm text-[#9CA3AF] leading-relaxed">
              Mercado consciente desde Chapinero, Bogotá. Productos orgánicos y
              durables.
            </p>
          </div>

          {/* Col2: Contacto */}
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              CONTACTO
            </h4>
            <p className="text-sm text-[#9CA3AF]">
              Calle 85 #12-34, Bogotá, CO
            </p>
            <a
              href="tel:+5711234567"
              className="text-sm text-[#4F46E5] hover:underline block"
            >
              +57 1 123 4567
            </a>
            <a
              href="mailto:hola@wara.co"
              className="text-sm text-[#4F46E5] hover:underline block"
            >
              hola@wara.co
            </a>
            <p className="text-sm text-[#9CA3AF]">Lun-Vie 9am-6pm</p>
          </div>

          {/* Col3: Ayuda */}
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              AYUDA
            </h4>
            <ul className="flex flex-col gap-2 text-sm text-[#9CA3AF]">
              <li><a href="#" className="hover:text-white">Envíos</a></li>
              <li><a href="#" className="hover:text-white">Devoluciones</a></li>
              <li><a href="#" className="hover:text-white">Tallas</a></li>
              <li><a href="#" className="hover:text-white">FAQ</a></li>
            </ul>
          </div>

          {/* Col4: Legal */}
          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              LEGAL
            </h4>
            <ul className="flex flex-col gap-2 text-sm text-[#9CA3AF]">
              <li><a href="#" className="hover:text-white">Privacidad</a></li>
              <li><a href="#" className="hover:text-white">Términos</a></li>
              <li><a href="#" className="hover:text-white">Reembolsos</a></li>
              <li>
                <span className="hover:text-white cursor-default">
                  NIT 900.123.456-7
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Base row */}
        <div
          className={cn(
            'border-t border-[#1F2F2A] py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs',
            'text-[#9CA3AF]',
          )}
        >
          <div className="flex items-center gap-2">
            <span>© 2026 WARA SAS</span>
            <span>·</span>
            <span>Pagos seguros con Wompi</span>
          </div>
          <div className="flex items-center gap-2">
            <span title="VISA" className="px-2 py-1 rounded bg-white/10 border border-[#1F2F2A] text-xs text-[#E5E7EB]">VISA</span>
            <span title="MasterCard" className="px-2 py-1 rounded bg-white/10 border border-[#1F2F2A] text-xs text-[#E5E7EB]">MASTERCARD</span>
            <span title="PSE" className="px-2 py-1 rounded bg-white/10 border border-[#1F2F2A] text-xs text-[#E5E7EB]">PSE</span>
            <span title="Nequi" className="px-2 py-1 rounded bg-white/10 border border-[#1F2F2A] text-xs text-[#E5E7EB]">NEQUI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
