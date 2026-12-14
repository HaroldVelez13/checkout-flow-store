/**
 * CardForm - re-exports the unified CardForm from components/CardForm.
 * Kept as a barrel re-export so existing imports from '@/features/checkout/ui/CardForm'
 * continue to work while sharing a single implementation.
 */

export { CardForm } from '@/features/checkout/components/CardForm';
export { default } from '@/features/checkout/components/CardForm';
