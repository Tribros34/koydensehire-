import { redirect } from "next/navigation";
import { getCurrentAdmin } from "./get-current-user";
import type { Admin } from "@/types";

export async function requireAdmin(): Promise<Admin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/auth/login");
  return admin;
}
