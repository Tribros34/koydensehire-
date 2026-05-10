import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { FarmerApplicationsTable } from "@/components/admin/farmer-applications-table";
import { ApprovedFarmersTable } from "@/components/admin/approved-farmers-table";
import { ApproveRejectedButton } from "@/components/admin/approve-rejected-button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getFarmersByStatus } from "@/lib/farmers/queries";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [pending, approved, rejected] = await Promise.all([
    getFarmersByStatus("pending"),
    getFarmersByStatus("approved"),
    getFarmersByStatus("rejected"),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-primary" />
            <span className="font-semibold">Admin Paneli</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/listings"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              İlanlar
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl space-y-10 px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Bekleyen Başvuru", count: pending.length, color: "text-yellow-600" },
            { label: "Onaylı Üretici", count: approved.length, color: "text-primary" },
            { label: "Reddedilen", count: rejected.length, color: "text-destructive" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border bg-card p-5 text-center">
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.count}</p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Pending applications */}
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            Bekleyen Başvurular
            {pending.length > 0 && (
              <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                {pending.length}
              </span>
            )}
          </h2>
          <FarmerApplicationsTable farmers={pending} />
        </section>

        {/* Approved farmers */}
        <section>
          <h2 className="mb-4 text-lg font-semibold">Onaylı Üreticiler</h2>
          <ApprovedFarmersTable farmers={approved} />
        </section>

        {/* Rejected farmers */}
        {rejected.length > 0 && (
          <section>
            <h2 className="mb-4 text-lg font-semibold">Reddedilen Başvurular</h2>
            <div className="rounded-xl border bg-card">
              <div className="divide-y">
                {rejected.map((farmer) => (
                  <div
                    key={farmer.id}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{farmer.full_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {farmer.phone_number}
                        {farmer.city && ` · ${farmer.city}`}
                      </p>
                    </div>
                    <ApproveRejectedButton farmerId={farmer.id} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
