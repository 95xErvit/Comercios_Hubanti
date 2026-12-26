const priceFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatPrice(value: number): string {
  return priceFormatter.format(value);
}

/** Porcentaje de descuento redondeado; 0 si no hay precio anterior válido. */
export function discountPercent(price: number, compareAtPrice?: number): number {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round((1 - price / compareAtPrice) * 100);
}

/** Fecha ISO (AAAA-MM-DD) en formato largo colombiano. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T12:00:00`));
}

/** Enlace a WhatsApp con mensaje prellenado. Asume indicativo de Colombia si falta. */
export function whatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const full = digits.startsWith("57") ? digits : `57${digits}`;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}

/** Muestra un celular de 10 dígitos como 300 123 4567. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length !== 10) return phone;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

/** Precio de plan como en el Figma: "$29.900". */
export function formatPlanPrice(value: number): string {
  return `$${new Intl.NumberFormat("es-CO").format(value)}`;
}
