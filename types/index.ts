export type FarmerStatus = "pending" | "approved" | "rejected";
export type ListingStatus = "active" | "inactive";
export type ListingUnit = "kg" | "liter" | "piece" | "bundle" | "box" | "crate";

export interface Farmer {
  id: string;
  full_name: string;
  phone_number: string;
  city: string | null;
  district: string | null;
  village: string | null;
  address_description: string | null;
  bio: string | null;
  status: FarmerStatus;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: string;
  full_name: string | null;
  created_at: string;
}

export interface Listing {
  id: string;
  farmer_id: string;
  title: string;
  description: string | null;
  price: number | null;
  unit: ListingUnit | null;
  category: string | null;
  image_urls: string[];
  status: ListingStatus;
  city: string | null;
  district: string | null;
  village: string | null;
  created_at: string;
  updated_at: string;
  farmer?: Farmer;
}

export interface ListingWithFarmer extends Listing {
  farmer: Farmer;
}

export const LISTING_CATEGORIES = [
  "Sebze",
  "Meyve",
  "Süt Ürünleri",
  "Bal & Reçel",
  "Zeytin & Zeytinyağı",
  "Bakliyat",
  "Yumurta",
  "Ev Yapımı Ürünler",
] as const;

export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export const UNIT_LABELS: Record<ListingUnit, string> = {
  kg: "kg",
  liter: "litre",
  piece: "adet",
  bundle: "demet",
  box: "kutu",
  crate: "kasa",
};
