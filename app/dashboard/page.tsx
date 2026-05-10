import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FarmerListingCard } from "@/components/dashboard/farmer-listing-card";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getFarmerOwnListings } from "@/lib/listings/queries";
import { formatLocation } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: farmer } = await supabase
    .from("farmers")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!farmer) redirect("/auth/login");

  if (farmer.status === "pending") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-sm text-center">
          <div className="mb-4 text-5xl">⏳</div>
          <h2 className="mb-2 text-xl font-semibold">Başvurunuz Beklemede</h2>
          <p className="text-sm text-muted-foreground">
            Başvurunuz henüz onay bekliyor. Onaylandığında sisteme giriş
            yapabilirsiniz. Lütfen sabırla bekleyin.
          </p>
        </div>
      </div>
    );
  }

  if (farmer.status === "rejected") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-sm text-center">
          <div className="mb-4 text-5xl">❌</div>
          <h2 className="mb-2 text-xl font-semibold">Başvurunuz Aktif Değil</h2>
          <p className="text-sm text-muted-foreground">
            Başvurunuz şu anda aktif değil. Detaylı bilgi için site
            yönetimiyle iletişime geçebilirsiniz.
          </p>
        </div>
      </div>
    );
  }

  const listings = await getFarmerOwnListings(farmer.id);
  const activeCount = listings.filter((l) => l.status === "active").length;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-primary" />
            <span className="font-semibold">Üretici Paneli</span>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-4 py-8">
        {/* Welcome card */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-primary">
                  Hoş geldiniz
                </p>
                <h2 className="text-xl font-bold">{farmer.full_name}</h2>
                {formatLocation(farmer.city, farmer.district, farmer.village) && (
                  <p className="text-sm text-muted-foreground">
                    📍 {formatLocation(farmer.city, farmer.district, farmer.village)}
                  </p>
                )}
              </div>
              <Badge variant="success" className="w-fit">
                Onaylı Üretici
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Toplam İlan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{listings.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Aktif İlan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{activeCount}</p>
            </CardContent>
          </Card>
        </div>

        {/* New listing CTA */}
        <div className="mb-6">
          <Button asChild size="lg" className="w-full">
            <Link href="/dashboard/new">
              <Plus className="mr-2 h-5 w-5" />
              Yeni İlan Oluştur
            </Link>
          </Button>
        </div>

        {/* Listings */}
        <div>
          <h3 className="mb-4 font-semibold">İlanlarım</h3>
          {listings.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-muted/30 py-12 text-center">
              <span className="text-4xl">🌿</span>
              <p className="font-medium">Henüz ilan oluşturmadınız</p>
              <p className="text-sm text-muted-foreground">
                İlk ilanınızı oluşturmak için yukarıdaki butona tıklayın.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {listings.map((listing) => (
                <FarmerListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
