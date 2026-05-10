import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | null, unit: string | null): string {
  if (price === null) return "Fiyat belirtilmemiş";
  const unitLabel =
    unit === "kg"
      ? "kg"
      : unit === "liter"
        ? "litre"
        : unit === "piece"
          ? "adet"
          : unit === "bundle"
            ? "demet"
            : unit === "box"
              ? "kutu"
              : unit === "crate"
                ? "kasa"
                : unit ?? "";
  return `${price.toLocaleString("tr-TR")} ₺ / ${unitLabel}`;
}

export function formatLocation(
  city: string | null,
  district: string | null,
  village: string | null
): string {
  return [village, district, city].filter(Boolean).join(", ");
}

export function buildWhatsAppUrl(
  phoneNumber: string,
  productTitle: string
): string {
  const digits = phoneNumber.replace(/\D/g, "");
  const phone = digits.startsWith("0") ? `90${digits.slice(1)}` : digits.startsWith("90") ? digits : `90${digits}`;
  const message = encodeURIComponent(
    `Merhaba, Köyden Şehre üzerinden "${productTitle}" ilanınızı gördüm. Ürün hakkında bilgi almak istiyorum.`
  );
  return `https://wa.me/${phone}?text=${message}`;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
