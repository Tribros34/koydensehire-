import Link from "next/link";
import { Search, ArrowRight, MessageCircle, Banknote, Leaf } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ListingGrid } from "@/components/listings/listing-grid";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getPublicListings } from "@/lib/listings/queries";
import { LISTING_CATEGORIES } from "@/types";

export const revalidate = 60;

interface PageProps {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const { category, q } = await searchParams;
  const listings = await getPublicListings(category, q);

  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#f0ebe0] to-background py-16 md:py-24">
          <div className="container mx-auto max-w-4xl px-4 text-center">
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
              🌱 Yerel Üreticiler, Taze Ürünler
            </Badge>
            <h1 className="mb-4 text-balance text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
              Köyden Şehre:{" "}
              <span className="text-primary">Üreticiden</span>
              <br className="hidden sm:block" /> doğrudan sofranıza
            </h1>
            <p className="mx-auto mb-8 max-w-xl text-base text-muted-foreground md:text-lg">
              Yerel üreticilerin ürünlerini keşfedin, çiftçilerle doğrudan
              WhatsApp üzerinden iletişime geçin.
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <a href="#listings">
                  Ürünleri Keşfet
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full sm:w-auto"
              >
                <Link href="/auth/register">Üretici Olarak Başvur</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Search + Categories */}
        <section className="sticky top-16 z-40 border-b bg-background/95 backdrop-blur py-3">
          <div className="container mx-auto max-w-6xl px-4">
            {/* Search bar */}
            <form className="relative mb-3">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Ürün ara…"
                className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </form>

            {/* Category pills — horizontal scroll */}
            <div className="flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
              <Link href="/">
                <Badge
                  variant={!category ? "default" : "outline"}
                  className="cursor-pointer whitespace-nowrap px-3 py-1"
                >
                  Tümü
                </Badge>
              </Link>
              {LISTING_CATEGORIES.map((cat) => (
                <Link key={cat} href={`/?category=${encodeURIComponent(cat)}`}>
                  <Badge
                    variant={category === cat ? "default" : "outline"}
                    className="cursor-pointer whitespace-nowrap px-3 py-1"
                  >
                    {cat}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Listings */}
        <section id="listings" className="container mx-auto max-w-6xl px-4 py-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {category ? category : "Tüm Ürünler"}
            </h2>
            <span className="text-sm text-muted-foreground">
              {listings.length} ilan
            </span>
          </div>
          <ListingGrid listings={listings} />
        </section>

        {/* Trust section */}
        <section className="bg-card border-t py-14">
          <div className="container mx-auto max-w-5xl px-4">
            <h2 className="mb-10 text-center text-2xl font-bold">
              Neden Köyden Şehre?
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  icon: <MessageCircle className="h-8 w-8 text-primary" />,
                  title: "Doğrudan üreticiyle iletişim",
                  desc: "WhatsApp üzerinden üreticiye direkt ulaşın. Aracı yok, komisyon yok.",
                },
                {
                  icon: <Banknote className="h-8 w-8 text-primary" />,
                  title: "Komisyonsuz sade yapı",
                  desc: "Platform herhangi bir işlem ücreti veya komisyon almaz.",
                },
                {
                  icon: <Leaf className="h-8 w-8 text-primary" />,
                  title: "Yerel üretimi destekleyin",
                  desc: "Küçük çiftçilere ve yerel üreticilere destek olun.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col items-center gap-3 rounded-2xl border bg-background p-6 text-center"
                >
                  {item.icon}
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
