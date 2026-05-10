import { redirect } from "next/navigation";
import { getCurrentFarmer } from "./get-current-user";
import type { Farmer } from "@/types";

export async function requireApprovedFarmer(): Promise<Farmer> {
  const farmer = await getCurrentFarmer();
  if (!farmer) redirect("/auth/login");
  return farmer;
}
