import { createClient } from "@/lib/supabase/server";
import type { Admin, Farmer } from "@/types";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getCurrentFarmer(): Promise<Farmer | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("farmers")
    .select("*")
    .eq("id", user.id)
    .single();

  return data as Farmer | null;
}

export async function getCurrentAdmin(): Promise<Admin | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("admins")
    .select("*")
    .eq("id", user.id)
    .single();

  return data as Admin | null;
}
