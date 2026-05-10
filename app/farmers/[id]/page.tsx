import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FarmerProfileCard } from "@/components/farmers/farmer-profile-card";
import { ListingGrid } from "@/components/listings/listing-grid";
import { getPublicFarmerById } from "@/lib/farmers/queries";
import { getPublicFarmerListings } from "@/lib/listings/queries";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function FarmerProfilePage({ params }: PageProps) {
  const { id } = await params;
  const [farmer, listings] = await Promise.all([
    getPublicFarmerById(id),
    getPublicFarmerListings(id),
  ]);

  if (!farmer) notFound();

  return (
    <>
      <SiteHeader />
      <main className="container mx-auto max-w-5xl px-4 py-10">
        {/* Profile */}
        <div className="mb-10 rounded-2xl border bg-card p-6">
          <FarmerProfileCard farmer={farmer} showWhatsApp />
        </div>

        {/* Listings */}
        <h2 className="mb-6 text-xl font-bold">Aktif İlanlar</h2>
        <ListingGrid listings={listings} />
      </main>
      <SiteFooter />
    </>
  );
}
