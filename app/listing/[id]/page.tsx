import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, ArrowLeft, Phone } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getPublicListingById } from "@/lib/listings/queries";
import { formatPrice, formatLocation, buildWhatsAppUrl } from "@/lib/utils";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const listing = await getPublicListingById(id);
  if (!listing) notFound();

  const farmer = listing.farmer!;
  const location = formatLocation(listing.city, listing.district, listing.village);
  const whatsappUrl = buildWhatsAppUrl(farmer.phone_number, listing.title);

  const initials = farmer.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <SiteHeader />
      <main className="container mx-auto max-w-5xl px-4 py-8">
        {/* Back */}
        <Link
          href="/"
          className="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Ürünlere dön
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Images */}
          <div className="space-y-3">
            {listing.image_urls.length > 0 ? (
              <>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  <Image
                    src={listing.image_urls[0]}
                    alt={listing.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                  />
                </div>
                {listing.image_urls.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {listing.image_urls.slice(1).map((url, i) => (
                      <div
                        key={i}
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted"
                      >
                        <Image
                          src={url}
                          alt={`${listing.title} ${i + 2}`}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-secondary text-6xl">
                🌿
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col gap-5">
            <div>
              {listing.category && (
                <Badge variant="secondary" className="mb-2">
                  {listing.category}
                </Badge>
              )}
              <h1 className="mb-2 text-2xl font-bold">{listing.title}</h1>
              <p className="text-2xl font-semibold text-primary">
                {formatPrice(listing.price, listing.unit)}
              </p>
            </div>

            {location && (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                {location}
              </p>
            )}

            {listing.description && (
              <div>
                <h2 className="mb-1.5 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Ürün Hakkında
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed">
                  {listing.description}
                </p>
              </div>
            )}

            {/* Farmer card */}
            <div className="rounded-2xl border bg-card p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Üretici
              </p>
              <div className="mb-4 flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary/10 font-semibold text-primary text-sm">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <Link
                    href={`/farmers/${farmer.id}`}
                    className="font-semibold hover:underline"
                  >
                    {farmer.full_name}
                  </Link>
                  {formatLocation(farmer.city, farmer.district, farmer.village) && (
                    <p className="text-xs text-muted-foreground">
                      {formatLocation(farmer.city, farmer.district, farmer.village)}
                    </p>
                  )}
                </div>
              </div>

              {/* WhatsApp CTA */}
              <Button
                asChild
                size="lg"
                className="w-full gap-2 bg-[#25D366] text-white hover:bg-[#1fbd59]"
              >
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <Phone className="h-4 w-4" />
                  WhatsApp&apos;tan İletişime Geç
                </a>
              </Button>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
