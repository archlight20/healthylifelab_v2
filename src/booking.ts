export const BOOKING_WHATSAPP_NUMBER = '917249703817'
export const BOOKING_EMAIL = 'nymeriadiagnostics@gmail.com'
export const CLINIC_PHONES = ['7249703817', '7038173766'] as const
export const CLINIC_ADDRESS =
  'Shree Sai Residency, near Sanjay Gandhi School, Near HP Petrol Pump, Gedam Nagar, Banger Nagar, Bangar Nagar, Yavatmal, Maharashtra - 445001'

export function whatsappUrl(message: string, phone = BOOKING_WHATSAPP_NUMBER) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function mailtoUrl(subject: string, body: string, email = BOOKING_EMAIL) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
