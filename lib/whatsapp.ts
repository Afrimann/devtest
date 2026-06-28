/**
 * Builds a wa.me deep link that opens WhatsApp with a pre-filled message.
 * On mobile: opens the WhatsApp app directly.
 * On desktop: falls back to WhatsApp Web automatically — nothing extra to build.
 */

export interface WhatsAppLinkParams {
  phone: string
  contactName: string
  churchName?: string
  missionaryName?: string
  /** Override the default template. Supports {name}, {church_name}, {missionary_name}. */
  templateText?: string
}

const DEFAULT_TEMPLATE =
  'Hi {name}, this is {missionary_name} from {church_name}, just following up with you.'

function sanitizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  // Local Nigerian format starts with 0 (e.g. 0812 345 6789) → strip leading 0, prepend 234
  if (digits.startsWith('0')) return '234' + digits.slice(1)
  return digits
}

export function buildWhatsAppLink({
  phone,
  contactName,
  churchName = 'our church',
  missionaryName = '',
  templateText = DEFAULT_TEMPLATE,
}: WhatsAppLinkParams): string {
  const cleanPhone = sanitizePhone(phone)

  const message = templateText
    .replace(/{name}/g, contactName)
    .replace(/{church_name}/g, churchName)
    .replace(/{missionary_name}/g, missionaryName)
    .trim()

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}
