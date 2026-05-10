import { createClient } from "@/lib/supabase/server";
import type { Listing } from "@/types";

export async function getPublicListings(
  category?: string,
  search?: string,
  limit = 24
): Promise<Listing[]> {
  const supabase = await createClient();
  let query = supabase
    .from("listings")
    .select(
      "*, farmer:farmers(id, full_name, city, district, village, phone_number, status)"
    )
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (category) query = query.eq("category", category);
  if (search) query = query.ilike("title", `%${search}%`);

  const { data, error } = await query;
  if (error) throw error;
  return (data as Listing[]).filter((l) => l.farmer?.status === "approved");
}

export async function getPublicListingById(id: string): Promise<Listing | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select(
      "*, farmer:farmers(id, full_name, city, district, village, phone_number, bio, status)"
    )
    .eq("id", id)
    .eq("status", "active")
    .single();

  if (!data) return null;
  if ((data as Listing).farmer?.status !== "approved") return null;
  return data as Listing;
}

export async function getFarmerOwnListings(farmerId: string): Promise<Listing[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("farmer_id", farmerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Listing[];
}

export async function getFarmerOwnListingById(
  listingId: string,
  farmerId: string
): Promise<Listing | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select("*")
    .eq("id", listingId)
    .eq("farmer_id", farmerId)
    .single();
  return data as Listing | null;
}

export async function getPublicFarmerListings(farmerId: string): Promise<Listing[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("farmer_id", farmerId)
    .eq("status", "active")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Listing[];
}

export async function getAllListingsAdmin(): Promise<Listing[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*, farmer:farmers(id, full_name, city, status)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Listing[];
}
