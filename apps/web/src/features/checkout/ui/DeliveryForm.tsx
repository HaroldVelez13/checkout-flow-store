/**
 * DeliveryForm - formulario de entrega Colombia (rediseño profesional).
 * react-hook-form + zodResolver + zod schema.
 * Guarda en checkoutSlice deliveryData y navega a /payment.
 * Validación: email, celular 10 dígitos, dirección mínima 10 chars.
 * Layout: formulario izquierda (card), resumen derecha (sticky).
 * Early returns para errores. Sin slide, solo fade.
 */

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { setDeliveryData, nextStep } from '@/slices/checkoutSlice';
import { cn } from '@/shared/lib/utils';
import type { RootState } from '@/store';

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

  const {
    register,
    handleSubmit,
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
    <div className="max-w-7xl mx-auto px-6 py-10 lg:grid lg:grid-cols-[1fr_380px] gap-12">
      {/* Izquierda: formulario */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Sección Contacto */}
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-[#0F1F1A]">
              Información de contacto
            </h2>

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
                  <p className="text-xs text-red-500 mt-1">
                    {errors.customerName.message}
                  </p>
                )}
                <p className="text-xs text-[#6B7280] mt-1.5">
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
                  <p className="text-xs text-red-500 mt-1">
                    {errors.email.message}
                  </p>
                )}
                <p className="text-xs text-[#6B7280] mt-1.5">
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
                  <p className="text-xs text-red-500 mt-1">
                    {errors.phoneNumber.message}
                  </p>
                )}
                <p className="text-xs text-[#6B7280] mt-1.5">
                  El transportador puede contactarte para la entrega
                </p>
              </div>
            </div>

            {/* Sección Envío */}
            <div className="mt-8 border-t border-[#E5E7EB] pt-8 space-y-5">
              <h2 className="text-lg font-semibold text-[#0F1F1A]">
                Información de envío
              </h2>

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
                  <p className="text-xs text-red-500 mt-1">
                    {errors.addressLine1.message}
                  </p>
                )}
                <p className="text-xs text-[#6B7280] mt-1.5">
                  No enviamos a apartados postales
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                    Ciudad
                  </label>
                  <input
                    {...register('city')}
                    type="text"
                    autoComplete="address-level2"
                    defaultValue="Bogotá"
                    className={inputClass('city')}
                  />
                  {errors.city && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.city.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-[#0F1F1A] block mb-2">
                    Departamento
                  </label>
                  <input
                    {...register('department')}
                    type="text"
                    autoComplete="address-level1"
                    defaultValue="Cundinamarca"
                    className={inputClass('department')}
                  />
                  {errors.department && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.department.message}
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
                  <p className="text-xs text-red-500 mt-1">
                    {errors.notes.message}
                  </p>
                )}
              </div>
            </div>

            {/* Botón CTA */}
            <button
              type="submit"
              className="mt-8 w-full h-12 rounded-full bg-[#0F1F1A] text-white text-sm font-medium hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Guardando...' : 'Continuar a Pago'}
            </button>
          </div>
        </form>
      </div>

      {/* Derecha: resumen sticky */}
      <div className="lg:sticky lg:top-24 h-fit bg-[#F8F9F8] rounded-xl p-6 border border-[#E5E7EB]">
        <h3 className="font-semibold text-[#0F1F1A]">
          Resumen
        </h3>
        <p className="text-sm text-[#6B7280] mt-2">
          Revisa tu entrega antes de pagar
        </p>
      </div>
    </div>
  );
}

export default DeliveryForm;
