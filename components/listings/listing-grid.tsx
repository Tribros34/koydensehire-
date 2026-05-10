import { ListingCard } from "./listing-card";
import type { Listing } from "@/types";

interface ListingGridProps {
  listings: Listing[];
}

export function ListingGrid({ listings }: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="mb-4 text-5xl">🌾</span>
        <h3 className="mb-2 text-lg font-semibold">Henüz ilan yok</h3>
        <p className="text-sm text-muted-foreground">
          Bu kategoride henüz aktif ilan bulunmuyor.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
