import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, formatLocation } from "@/lib/utils";
import type { Listing } from "@/types";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const mainImage = listing.image_urls?.[0];
  const location = formatLocation(listing.city, listing.district, listing.village);

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-secondary">
            <span className="text-4xl">🌿</span>
          </div>
        )}
        {listing.category && (
          <div className="absolute left-3 top-3">
            <Badge variant="secondary" className="bg-white/90 text-foreground backdrop-blur-sm">
              {listing.category}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-4">
        {/* Title */}
        <h3 className="mb-1 line-clamp-2 font-semibold leading-snug text-foreground">
          {listing.title}
        </h3>

        {/* Price */}
        <p className="mb-3 text-sm font-medium text-primary">
          {formatPrice(listing.price, listing.unit)}
        </p>

        {/* Farmer & Location */}
        <div className="mb-4 space-y-1">
          <p className="text-sm font-medium text-foreground">
            {listing.farmer?.full_name}
          </p>
          {location && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              {location}
            </p>
          )}
        </div>

        <Button asChild size="sm" className="w-full">
          <Link href={`/listing/${listing.id}`}>İlanı Gör</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
