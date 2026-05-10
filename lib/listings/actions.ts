"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireApprovedFarmer } from "@/lib/auth/require-approved-farmer";
import { requireAdmin } from "@/lib/auth/require-admin";

export interface CreateListingInput {
  title: string;
  description: string;
  price: number;
  unit: string;
  category: string;
  image_urls: string[];
  city?: string;
  district?: string;
  village?: string;
}

export async function createListing(data: CreateListingInput) {
  const farmer = await requireApprovedFarmer();
  const supabase = await createClient();

  const { error } = await supabase.from("listings").insert({
    ...data,
    farmer_id: farmer.id,
    status: "active",
    city: data.city || farmer.city,
    district: data.district || farmer.district,
    village: data.village || farmer.village,
  });

  if (error) return { error: "İlan oluşturulamadı. Lütfen tekrar deneyin." };

  try {
    await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/api/webhooks/listing-created`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farmer_id: farmer.id, title: data.title }),
      }
    );
  } catch {
    // webhook failure should not block listing creation
  }

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/dashboard");
}

export interface UpdateListingInput {
  title?: string;
  description?: string;
  price?: number;
  unit?: string;
  category?: string;
  image_urls?: string[];
  status?: string;
  city?: string;
  district?: string;
  village?: string;
}

export async function updateListing(
  listingId: string,
  data: UpdateListingInput
) {
  const farmer = await requireApprovedFarmer();
  const supabase = await createClient();

  const { error } = await supabase
    .from("listings")
    .update(data)
    .eq("id", listingId)
    .eq("farmer_id", farmer.id);

  if (error) return { error: "İlan güncellenemedi." };

  revalidatePath("/dashboard");
  revalidatePath(`/listing/${listingId}`);
  redirect("/dashboard");
}

export async function deleteListing(listingId: string) {
  const farmer = await requireApprovedFarmer();
  const supabase = await createClient();

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("farmer_id", farmer.id);

  if (error) return { error: "İlan silinemedi." };

  revalidatePath("/dashboard");
  revalidatePath("/");
  return { success: true };
}

export async function adminDeleteListing(listingId: string) {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId);

  if (error) return { error: "İlan silinemedi." };

  revalidatePath("/admin/listings");
  revalidatePath("/");
  return { success: true };
}
