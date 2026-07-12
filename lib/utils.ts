export function formatIDR(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export const WHATSAPP_NUMBER = "6281234567890"; // replace with real business number

export function buildWhatsAppLink(productName?: string): string {
  const message = productName
    ? `Hello,\nI'm interested in this product:\n\n${productName}\n\nCan I get more information?`
    : `Hello, I'd like to know more about Rizal Heritage products.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
