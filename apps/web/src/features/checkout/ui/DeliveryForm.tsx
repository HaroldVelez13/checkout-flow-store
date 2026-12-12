/**
 * DeliveryForm - formulario de entrega Colombia (polish senior).
 * react-hook-form + zodResolver + zod schema.
 * Guarda en checkoutSlice deliveryData y navega a /payment.
 * Layout: formulario izquierda (card), resumen derecha sticky.
 * Validación: email, celular 10 dígitos, dirección mínima 10 chars.
 * Senior: h-12 inputs, departamento <select> 32 deptos, resumen real con totales,
 * trust badges, CTA con icono ArrowRight.
 */

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Info } from 'lucide-react';
import { setDeliveryData, nextStep } from '@/slices/checkoutSlice';
import { selectCartItems, selectCartTotal } from '@/features/cart/cartSlice';
import { formatPrice } from '@/shared/lib/format-price';
import { cn } from '@/shared/lib/utils';
import type { RootState } from '@/store';

const COLOMBIA_DEPARTAMENTOS = [
  'Amazonas',
  'Antioquia',
  'Arauca',
  'Atlántico',
  'Bogotá',
  'Bolívar',
  'Boyacá',
  'Caldas',
  'Caquetá',
  'Casanare',
  'Cauca',
  'Cesar',
  'Chocó',
  'Córdoba',
  'Cundinamarca',
  'Guainía',
  'Guaviare',
  'Huila',
  'La Guajira',
  'Magdalena',
  'Meta',
  'Nariño',
  'Norte de Santander',
  'Putumayo',
  'Quindío',
  'Risaralda',
  'San Andrés y Providencia',
  'Santander',
  'Sucre',
  'Tolima',
  'Valle del Cauca',
  'Vaupés',
  'Vichada',
] as const;

const deliverySchema = z.object({
  customerName: z
    .string()
    .min(2, 'Nombre requerido (mínimo 2 caracteres)'),
  email: z.string().email('Email inválido'),
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, 'Celular Colombia: 10 dígitos (ej. 3001234567)'),
  addressLine1: z
    .string()
    .min(10, 'Dirección mínima 10 caracteres'),
  city: z.string().min(2, 'Ciudad requerida'),
  department: z.string().min(2, 'Departamento requerido'),
  notes: z.string().optional(),
});

type DeliveryFormData = z.infer<typeof deliverySchema>;

interface DeliveryFormProps {
  onComplete?: () => void;
}

export function DeliveryForm({ onComplete }: DeliveryFormProps = {}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const saved = useSelector((state: RootState) => state.checkout.deliveryData);
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);

  const subtotalCents = cartTotal;
  const feeCents = Math.round(subtotalCents * 0.015);
  const totalCents = subtotalCents + feeCents;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DeliveryFormData>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      customerName: saved?.customerName ?? '',
      email: saved?.email ?? '',
      phoneNumber: saved?.phoneNumber ?? '',
      addressLine1: saved?.addressLine1 ?? '',
      city: saved?.city ?? 'Bogotá',
      department: saved?.department ?? 'Cundinamarca',
      notes: saved?.notes ?? '',
    },
  });

  const watchedCity = watch('city') || 'Bogotá';
  const watchedDept = watch('department') || 'Cundinamarca';

  const onSubmit = (data: DeliveryFormData) => {
    dispatch(setDeliveryData({ ...data, notes: data.notes ?? '' }));
    dispatch(nextStep());
    navigate('/payment');
    onComplete?.();
  };

  const inputClass = (field: keyof DeliveryFormData) =>
    cn(
      'w-full h-12 rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#0F1F1A] focus:border-transparent placeholder:text-[#9CA3AF]',
      errors[field] && 'border-red-500 focus:ring-red-500',
    );

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 lg:gap-12">
        {/* Izquierda: formulario */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)] order-2 lg:order-1">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Sección Contacto */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#0F1F1A]">
                  Información de contacto
                </h2>
                <div className="group relative">
                  <button
                    type="button"
                    className="w-5 h-5 rounded-full bg-[#F8F9F8] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:text-[#0F1F1A] hover:border-[#0F1F1A] transition-colors"
                  >
                    <Info className="w-3 h-3" />
                  </button>
                  <div className="absolute right-0 top-7 w-64 p-3 bg-[#0F1F1A] text-white text-xs rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                    Usamos tu nombre y contacto para confirmar tu pedido y
                    coordinar la entrega con la transportadora.
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                    Nombre completo
                  </label>
                  <input
                    {...register('customerName')}
                    type="text"
                    autoComplete="name"
                    placeholder="Juan Pérez"
                    className={inputClass('customerName')}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-red-500 mt-1.5">
                      {errors.customerName.message}
                    </p>
                  )}
                  <p className="text-xs text-[#9CA3AF] mt-2">
                    Como aparece en tu documento
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                    Email
                  </label>
                  <input
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    placeholder="juan@correo.com"
                    className={inputClass('email')}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1.5">
                      {errors.email.message}
                    </p>
                  )}
                  <p className="text-xs text-[#9CA3AF] mt-2">
                    Te enviaremos la confirmación aquí
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                    Celular (Colombia)
                  </label>
                  <input
                    {...register('phoneNumber')}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="3001234567"
                    className={inputClass('phoneNumber')}
                  />
                  {errors.phoneNumber && (
                    <p className="text-xs text-red-500 mt-1.5">
                      {errors.phoneNumber.message}
                    </p>
                  )}
                  <p className="text-xs text-[#9CA3AF] mt-2">
                    El transportador puede contactarte para la entrega
                  </p>
                </div>
              </div>

              {/* Sección Envío */}
              <div className="mt-8 border-t border-[#E5E7EB] pt-8 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-[#0F1F1A]">
                    Información de envío
                  </h2>
                  <div className="group relative">
                    <button
                      type="button"
                      className="w-5 h-5 rounded-full bg-[#F8F9F8] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:text-[#0F1F1A] hover:border-[#0F1F1A] transition-colors"
                    >
                      <Info className="w-3 h-3" />
                    </button>
                    <div className="absolute right-0 top-7 w-64 p-3 bg-[#0F1F1A] text-white text-xs rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                      Dirección donde recibirás tu pedido. Verificamos que no
                      sea apartado postal ni P.O. box.
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                    Dirección
                  </label>
                  <input
                    {...register('addressLine1')}
                    type="text"
                    autoComplete="street-address"
                    placeholder="Calle 85 #12-34 Apto 201"
                    className={inputClass('addressLine1')}
                  />
                  {errors.addressLine1 && (
                    <p className="text-xs text-red-500 mt-1.5">
                      {errors.addressLine1.message}
                    </p>
                  )}
                  <p className="text-xs text-[#9CA3AF] mt-2">
                    No enviamos a apartados postales
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                      Departamento
                    </label>
                    <select
                      {...register('department')}
                      autoComplete="address-level1"
                      defaultValue="Cundinamarca"
                      className={cn(
                        inputClass('department'),
                        'appearance-none bg-white pr-10',
                      )}
                    >
                      {COLOMBIA_DEPARTAMENTOS.map((depto) => (
                        <option key={depto} value={depto}>
                          {depto}
                        </option>
                      ))}
                    </select>
                    {errors.department && (
                      <p className="text-xs text-red-500 mt-1.5">
                        {errors.department.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                      Ciudad
                    </label>
                    <input
                      {...register('city')}
                      type="text"
                      autoComplete="address-level2"
                      placeholder="Ej: Bogotá / Armenia"
                      className={inputClass('city')}
                    />
                    {errors.city && (
                      <p className="text-xs text-red-500 mt-1.5">
                        {errors.city.message}
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#9CA3AF] mt-2">
                  Llega en 2-4 días hábiles a {watchedCity} y {watchedDept}
                </p>

                <div>
                  <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                    Notas (opcional)
                  </label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    placeholder="Ej: dejar en conserjería"
                    className={cn(
                      'w-full rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#0F1F1A] focus:border-transparent resize-none',
                      errors.notes && 'border-red-500 focus:ring-red-500',
                    )}
                  />
                  {errors.notes && (
                    <p className="text-xs text-red-500 mt-1.5">
                      {errors.notes.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Botón CTA */}
              <button
                type="submit"
                className="mt-8 w-full h-12 rounded-full bg-[#0F1F1A] text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <ArrowRight className="w-4 h-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4" />
                    Continuar a Pago
                  </>
                )}
              </button>

              {/* Trust badges */}
              <div className="mt-6 flex flex-wrap gap-2 justify-center">
                <span className="px-3 py-1 bg-[#F8F9F8] border border-[#E5E7EB] rounded-full text-xs font-medium text-[#0F1F1A]">
                  VISA
                </span>
                <span className="px-3 py-1 bg-[#F8F9F8] border border-[#E5E7EB] rounded-full text-xs font-medium text-[#0F1F1A]">
                  MASTERCARD
                </span>
                <span className="px-3 py-1 bg-[#F8F9F8] border border-[#E5E7EB] rounded-full text-xs font-medium text-[#0F1F1A]">
                  PSE
                </span>
                <span className="px-3 py-1 bg-[#F8F9F8] border border-[#E5E7EB] rounded-full text-xs font-medium text-[#0F1F1A]">
                  NEQUI
                </span>
              </div>
              <p className="text-xs text-center text-[#9CA3AF] mt-3">
                Pago seguro con Wompi
              </p>
            </div>
          </form>
        </div>

        {/* Derecha: resumen sticky */}
        <div className="order-1 lg:order-2 lg:sticky lg:top-24 h-fit bg-[#F8F9F8] rounded-xl p-6 border border-[#E5E7EB]">
          <h3 className="font-semibold text-[#0F1F1A] mb-3">
            Resumen
          </h3>
          <p className="text-sm text-[#6B7280] mb-4">
            Revisa tu entrega antes de pagar
          </p>

          {cartItems.length > 0 ? (
            <div className="space-y-3 mb-4">
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between items-baseline gap-2 text-sm"
                >
                  <span className="text-[#6B7280] truncate">
                    {item.name}
                  </span>
                  <span className="font-medium text-[#0F1F1A]">
                    {formatPrice(item.priceCents * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="mt-2 border-t border-[#D1D5DB] pt-2 flex justify-between text-sm">
                <span className="text-[#6B7280]">Subtotal</span>
                <span className="font-medium text-[#0F1F1A]">
                  {formatPrice(subtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#6B7280]">Tarifa Wompi (1.5%)</span>
                <span className="font-medium text-[#0F1F1A]">
                  {formatPrice(feeCents)}
                </span>
              </div>
              <div className="mt-1 flex justify-between text-base font-bold text-[#0F1F1A]">
                <span>Total</span>
                <span>{formatPrice(totalCents)}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#9CA3AF]">
              Agrega productos al carrito para ver el resumen.
            </p>
          )}

          <a
            href="/cart"
            className="mt-4 block text-xs text-[#0F1F1A] underline underline-offset-2 hover:text-[#B8FF9F]"
          >
            Editar carrito
          </a>

          <p className="mt-4 text-xs text-[#9CA3AF]">
            Llega en 2-4 días hábiles a Bogotá y Cundinamarca
          </p>
        </div>
      </div>
    </div>
  );
}

export default DeliveryForm;
