import { createClient } from "@/lib/supabase/server";
import type { Farmer } from "@/types";

export async function getAllFarmers(): Promise<Farmer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("farmers")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Farmer[];
}

export async function getFarmersByStatus(status: string): Promise<Farmer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("farmers")
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Farmer[];
}

export async function getPublicFarmerById(id: string): Promise<Farmer | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("farmers")
    .select("*")
    .eq("id", id)
    .eq("status", "approved")
    .single();
  return data as Farmer | null;
}
