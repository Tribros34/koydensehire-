"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function approveFarmer(farmerId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("farmers")
    .update({ status: "approved" })
    .eq("id", farmerId);
  if (error) return { error: "Çiftçi onaylanamadı." };
  revalidatePath("/admin");
  return { success: true };
}

export async function rejectFarmer(farmerId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("farmers")
    .update({ status: "rejected" })
    .eq("id", farmerId);
  if (error) return { error: "Çiftçi reddedilemedi." };
  revalidatePath("/admin");
  return { success: true };
}

export async function deleteFarmerApplication(farmerId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("farmers")
    .delete()
    .eq("id", farmerId);
  if (error) return { error: "Başvuru silinemedi." };
  revalidatePath("/admin");
  return { success: true };
}

export async function removeFarmer(farmerId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("farmers")
    .update({ status: "rejected" })
    .eq("id", farmerId);
  if (error) return { error: "Çiftçi kaldırılamadı." };
  revalidatePath("/admin");
  return { success: true };
}
