/**
 * DeliveryForm - formulario de entrega Colombia.
 * react-hook-form + zodResolver + zod schema.
 * Guarda en checkoutSlice deliveryData y navega a /payment.
 * Validación: email, celular 10 dígitos, dirección mínima 10 chars.
 * Early returns para errores. Sin slide, solo fade.
 */

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { setDeliveryData, nextStep } from '@/slices/checkoutSlice';
import { Button } from '@/shared/ui/Button';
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-3">
        <label className="block text-sm font-medium text-[#0F1F1A]">
          Nombre completo
        </label>
        <input
          {...register('customerName')}
          type="text"
          autoComplete="name"
          placeholder="Juan Pérez"
          className={cn(
            'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
            errors.customerName && 'border-red-500 focus:ring-red-500',
          )}
        />
        {errors.customerName && (
          <p className="text-[11px] text-red-600">{errors.customerName.message}</p>
        )}
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-[#0F1F1A]">Email</label>
        <input
          {...register('email')}
          type="email"
          autoComplete="email"
          placeholder="juan@correo.com"
          className={cn(
            'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
            errors.email && 'border-red-500 focus:ring-red-500',
          )}
        />
        {errors.email && (
          <p className="text-[11px] text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-[#0F1F1A]">
          Celular (Colombia)
        </label>
        <input
          {...register('phoneNumber')}
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="3001234567"
          className={cn(
            'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
            errors.phoneNumber && 'border-red-500 focus:ring-red-500',
          )}
        />
        {errors.phoneNumber && (
          <p className="text-[11px] text-red-600">
            {errors.phoneNumber.message}
          </p>
        )}
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-[#0F1F1A]">
          Dirección
        </label>
        <input
          {...register('addressLine1')}
          type="text"
          autoComplete="address-line1"
          placeholder="Calle 85 #12-34"
          className={cn(
            'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
            errors.addressLine1 && 'border-red-500 focus:ring-red-500',
          )}
        />
        {errors.addressLine1 && (
          <p className="text-[11px] text-red-600">
            {errors.addressLine1.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-[#0F1F1A]">Ciudad</label>
          <input
            {...register('city')}
            type="text"
            autoComplete="address-level2"
            placeholder="Bogotá"
            className={cn(
              'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
              errors.city && 'border-red-500 focus:ring-red-500',
            )}
          />
          {errors.city && (
            <p className="text-[11px] text-red-600">{errors.city.message}</p>
          )}
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-[#0F1F1A]">
            Departamento
          </label>
          <input
            {...register('department')}
            type="text"
            autoComplete="address-level1"
            placeholder="Cundinamarca"
            className={cn(
              'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
              errors.department && 'border-red-500 focus:ring-red-500',
            )}
          />
          {errors.department && (
            <p className="text-[11px] text-red-600">
              {errors.department.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-[#0F1F1A]">Notas</label>
        <input
          {...register('notes')}
          type="text"
          autoComplete="off"
          placeholder="Ej. dejar en conserjería"
          className="h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]"
        />
      </div>

      <div className="pt-4">
        <Button
          type="submit"
          variant="filled"
          disabled={isSubmitting}
          className="w-full h-12 bg-[#0F1F1A] text-white font-medium hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Guardando...' : 'Continuar a Pago'}
        </Button>
      </div>
    </form>
  );
}

export default DeliveryForm;
