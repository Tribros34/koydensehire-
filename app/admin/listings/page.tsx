import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminListingsTable } from "@/components/admin/admin-listings-table";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getAllListingsAdmin } from "@/lib/listings/queries";

export default async function AdminListingsPage() {
  await requireAdmin();
  const listings = await getAllListingsAdmin();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <Link
            href="/admin"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Admin Paneli
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold">Tüm İlanlar</h1>
          <span className="text-sm text-muted-foreground">
            {listings.length} ilan
          </span>
        </div>
        <AdminListingsTable listings={listings} />
      </main>
    </div>
  );
}
