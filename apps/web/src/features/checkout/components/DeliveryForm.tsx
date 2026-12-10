/**
 * DeliveryForm - presentational delivery information form.
 * Pure: same props => same output. Emits onFieldChange with form data.
 */

interface DeliveryFormProps {
  customerName: string;
  addressLine1: string;
  city: string;
  phoneNumber: string;
  country: string;
  acceptTerms: boolean;
  errors: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  onAcceptTermsChange: (checked: boolean) => void;
}

export function DeliveryForm({
  customerName,
  addressLine1,
  city,
  phoneNumber,
  country,
  acceptTerms,
  errors,
  onFieldChange,
  onAcceptTermsChange,
}: DeliveryFormProps) {
  return (
    <div className="space-y-4 pt-6 border-t border-md-outlineVariant">
      <h3 className="text-sm font-semibold text-md-onSurfaceVariant uppercase tracking-wider">
        Delivery info
      </h3>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-md-onSurfaceVariant">Full name</label>
        <input
          type="text"
          autoComplete="name"
          value={customerName}
          onChange={(e) => onFieldChange('customerName', e.target.value)}
          placeholder="John Doe"
          className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
            errors.customerName ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
          }`}
        />
        {errors.customerName && <p className="text-[11px] text-red-600">{errors.customerName}</p>}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-md-onSurfaceVariant">Address line 1</label>
        <input
          type="text"
          autoComplete="address-line1"
          value={addressLine1}
          onChange={(e) => onFieldChange('addressLine1', e.target.value)}
          placeholder="Calle 123 #45-67"
          className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
            errors.addressLine1 ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
          }`}
        />
        {errors.addressLine1 && <p className="text-[11px] text-red-600">{errors.addressLine1}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-md-onSurfaceVariant">City</label>
          <input
            type="text"
            autoComplete="address-level2"
            value={city}
            onChange={(e) => onFieldChange('city', e.target.value)}
            placeholder="Bogotá"
            className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              errors.city ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
            }`}
          />
          {errors.city && <p className="text-[11px] text-red-600">{errors.city}</p>}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-md-onSurfaceVariant">Phone</label>
          <input
            type="tel"
            autoComplete="tel"
            inputMode="numeric"
            value={phoneNumber}
            onChange={(e) => onFieldChange('phoneNumber', e.target.value.replace(/\D/g, '').slice(0, 15))}
            placeholder="300 000 0000"
            className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              errors.phoneNumber ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
            }`}
          />
          {errors.phoneNumber && <p className="text-[11px] text-red-600">{errors.phoneNumber}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-md-onSurfaceVariant">Country</label>
        <input
          type="text"
          autoComplete="country"
          value={country}
          readOnly
          className="w-full min-h-[48px] border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 text-md-onSurface"
        />
      </div>

      <div className="flex items-start gap-2 pt-1">
        <input
          type="checkbox"
          checked={acceptTerms}
          onChange={(e) => onAcceptTermsChange(e.target.checked)}
          className="w-5 h-5 rounded border-md-outline text-md-primary focus:ring-md-primary"
        />
        <label className="text-sm text-md-onSurfaceVariant leading-none cursor-pointer select-none">
          I accept the{' '}
          <a href="#" className="text-md-primary hover:underline">
            terms and conditions
          </a>
        </label>
      </div>
    </div>
  );
}

export default DeliveryForm;
