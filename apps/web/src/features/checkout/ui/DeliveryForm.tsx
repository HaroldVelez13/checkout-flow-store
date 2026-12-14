/**
 * DeliveryForm - formulario de entrega Colombia (polish senior).
 * react-hook-form + zodResolver + zod schema.
 * Guarda en checkoutSlice deliveryData y navega a /payment.
 * Layout: formulario izquierda (card), resumen derecha sticky.
 * Validación: email, celular 10 dígitos, dirección mínima 10 chars.
 * Senior: h-12 inputs, departamento <select> 32 deptos, resumen real con totales,
 * trust badges, CTA con icono ArrowRight.
 */

import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Info, Lock, Truck } from 'lucide-react';
import { setDeliveryData, nextStep } from '@/slices/checkoutSlice';
import { selectCartItems, selectCartTotal } from '@/features/cart/cartSlice';
import { formatPrice } from '@/shared/lib/format-price';
import { cn } from '@/shared/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { calculateBaseFee, calculateDeliveryFee, calculateWompiFee, calculateTotal } from '@/features/checkout/domain/fees';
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
  const { toast } = useToast();

  const saved = useSelector((state: RootState) => state.checkout.deliveryData);
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);

  const subtotalCents = cartTotal;
  const baseFeeCents = calculateBaseFee(subtotalCents);
  const wompiFeeCents = calculateWompiFee(subtotalCents);
  const watchedCity = saved?.city ?? 'Bogotá';
  const deliveryFeeCents = calculateDeliveryFee(subtotalCents, watchedCity);
  const totalCents = calculateTotal(
    subtotalCents,
    baseFeeCents,
    wompiFeeCents,
    deliveryFeeCents,
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<DeliveryFormData>({
    resolver: zodResolver(deliverySchema),
    mode: 'onBlur',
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

  const watchedDept = watch('department') || 'Cundinamarca';

  // Easter egg: 4 clicks < 2s on the ⓘ icon left of "Información de contacto"
  // fills the delivery form. DEV-only (localhost / 127.0.0.1).
  const clickRef = useRef({ count: 0, lastTime: 0 });

  const handleEasterIconClick = async () => {
    if (
      !import.meta.env.DEV ||
      !['localhost', '127.0.0.1'].includes(window.location.hostname)
    ) {
      return;
    }

    const now = Date.now();
    if (now - clickRef.current.lastTime > 2000) {
      clickRef.current.count = 0;
    }
    clickRef.current.count++;
    clickRef.current.lastTime = now;

    if (clickRef.current.count >= 4) {
      clickRef.current.count = 0;
      await triggerEasterEgg();
    }
  };

  const triggerEasterEgg = async () => {
    const prev = localStorage.getItem('wara_easter_toggle');
    const isDeclined = prev !== 'declined';
    localStorage.setItem(
      'wara_easter_toggle',
      isDeclined ? 'declined' : 'approved',
    );

    // Llenar todo el formulario con react-hook-form
    setValue(
      'customerName',
      'Juan Perez',
      { shouldValidate: true, shouldDirty: true, shouldTouch: true },
    );
    setValue(
      'email',
      'juan@prueba.co',
      { shouldValidate: true, shouldDirty: true, shouldTouch: true },
    );
    setValue(
      'phoneNumber',
      '3001234567',
      { shouldValidate: true, shouldDirty: true, shouldTouch: true },
    );
    setValue(
      'addressLine1',
      'Calle 85 #12-34 Apto 201',
      { shouldValidate: true, shouldDirty: true, shouldTouch: true },
    );
    setValue(
      'city',
      'Bogotá',
      { shouldValidate: true, shouldDirty: true, shouldTouch: true },
    );
    setValue(
      'department',
      'Cundinamarca',
      { shouldValidate: true, shouldDirty: true, shouldTouch: true },
    );

    // Sync con Redux para que PaymentPage lo lea
    dispatch(
      setDeliveryData({
        customerName: 'Juan Perez',
        email: 'juan@prueba.co',
        phoneNumber: '3001234567',
        addressLine1: 'Calle 85 #12-34 Apto 201',
        city: 'Bogotá',
        department: 'Cundinamarca',
        notes: '',
      }),
    );

    // Quitar errores de validación (rojos)
    await trigger();
  };

  // Sync Redux deliveryData (set by Easter egg) into react-hook-form state
  useEffect(() => {
    if (saved) {
      setValue('customerName', saved.customerName, { shouldValidate: true });
      setValue('email', saved.email, { shouldValidate: true });
      setValue('phoneNumber', saved.phoneNumber, { shouldValidate: true });
      setValue('addressLine1', saved.addressLine1, { shouldValidate: true });
      setValue('city', saved.city, { shouldValidate: true });
      setValue('department', saved.department, { shouldValidate: true });
      setValue('notes', saved.notes ?? '', { shouldValidate: true });
    }
  }, [saved, setValue]);

  const onSubmit = (data: DeliveryFormData) => {
    dispatch(setDeliveryData({ ...data, notes: data.notes ?? '' }));
    dispatch(nextStep());
    navigate('/payment');
    onComplete?.();
    toast({
      type: 'success',
      title: 'Dirección guardada ✓',
      description: 'Tu entrega está lista para continuar al pago.',
      duration: 3000,
    });
  };

  const inputClass = (field: keyof DeliveryFormData) =>
    cn(
      'w-full h-12 rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#0F1F1A] focus:border-transparent placeholder:text-[#9CA3AF]',
      errors[field]
        ? 'border-red-500 focus:ring-red-500 animate-shake'
        : 'transition-all duration-200',
    );

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6 pt-6 pb-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 lg:gap-6">
        {/* Izquierda: formulario */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)] order-2 lg:order-1">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Sección Contacto */}
            <div className="space-y-5">
              <div className="relative flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#0F1F1A]">
                  Información de contacto
                </h2>
                <Info
                  className="absolute -left-8 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0F1F1A]/40 hover:text-[#0F1F1A] cursor-pointer transition-colors"
                  onClick={handleEasterIconClick}
                />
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
        <div className="order-1 lg:order-2 lg:sticky lg:top-[calc(112px+16px)] h-fit bg-[#F8F9F8] rounded-2xl border border-[#E5E7EB] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#0F1F1A] flex items-center gap-2">
              <Lock className="w-4 h-4" />
              Resumen
            </h3>
            <span className="text-xs bg-white border border-[#E5E7EB] rounded-full px-2.5 py-1 text-[#0F1F1A] font-medium">
              {cartItems.length} productos
            </span>
          </div>
          <p className="text-xs text-[#6B7280] mb-6">
            Revisa antes de pagar
          </p>

          {cartItems.length > 0 ? (
            <div className="space-y-3 mb-6">
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3 items-start"
                >
                  <img
                    src={item.imageUrl || '/favicon/logo-w-bag-512.png'}
                    alt={item.name}
                    title={item.name}
                    className="w-14 h-14 rounded-xl object-cover object-center bg-white border border-[#E5E7EB]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#0F1F1A] line-clamp-1 leading-tight">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-[#6B7280] mt-0.5">
                      Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#0F1F1A] shrink-0">
                    {formatPrice(item.priceCents * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9CA3AF] mb-6">
              Agrega productos al carrito para ver el resumen.
            </p>
          )}

          <div className="mt-5 border-t border-[#E5E7EB] pt-4 space-y-2">
            <div className="flex justify-between text-[11px]">
              <span className="text-[#6B7280]">Subtotal</span>
              <span className="font-medium text-[#0F1F1A]">
                {formatPrice(subtotalCents)}
              </span>
            </div>
            <div className="flex justify-between items-center gap-1 text-[11px]">
              <span className="text-[#6B7280] flex items-center gap-1">
                Base 5%
                <span className="group relative">
                  <Info className="w-2.5 h-2.5 cursor-help text-[#6B7280]" />
                  <span
                    className="absolute right-0 top-6 w-48 p-2 bg-[#0F1F1A] text-white text-[10px] rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10"
                  >
                    Comisión base plataforma 5%
                  </span>
                </span>
              </span>
              <span className="font-medium text-[#0F1F1A]">
                {formatPrice(baseFeeCents)}
              </span>
            </div>
            <div className="flex justify-between items-center gap-1 text-[11px]">
              <span className="text-[#6B7280] flex items-center gap-1">
                Tarifa Wompi (1.5%)
                <span className="group relative">
                  <Info className="w-2.5 h-2.5 cursor-help text-[#6B7280]" />
                  <span
                    className="absolute right-0 top-6 w-48 p-2 bg-[#0F1F1A] text-white text-[10px] rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10"
                  >
                    Comisión pasarela Wompi
                  </span>
                </span>
              </span>
              <span className="font-medium text-[#0F1F1A]">
                {formatPrice(wompiFeeCents)}
              </span>
            </div>
            <div className="flex justify-between items-center gap-1 text-[11px]">
              <span className="text-[#6B7280]">Envío Bogotá</span>
              <span className="font-medium text-[#0F1F1A]">
                {formatPrice(deliveryFeeCents)}
              </span>
            </div>
            <div className="flex justify-between items-baseline gap-1 mt-2 border-t-2 border-[#0F1F1A] pt-2">
              <span className="text-sm font-bold text-[#0F1F1A]">Total</span>
              <span className="text-base font-bold text-[#0F1F1A]">
                {formatPrice(totalCents)}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <button
              onClick={() => navigate('/cart')}
              className="w-full text-[11px] underline underline-offset-2 text-[#0F1F1A] font-medium"
            >
              Editar carrito
            </button>

            <div className="mt-3 p-3 bg-white rounded-xl border border-[#E5E7EB] flex gap-2 items-start">
              <Truck className="w-4 h-4 text-[#0F1F1A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-[#0F1F1A] leading-tight">
                  Llega en 2-4 días hábiles
                </p>
                <p className="text-[10px] text-[#6B7280] leading-tight">
                  {watchedCity} y {watchedDept}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1 text-[10px] text-[#6B7280]">
            <Lock className="w-3 h-3 shrink-0" />
            <span>
              Pago seguro encriptado • 30 días devoluciones
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeliveryForm;
