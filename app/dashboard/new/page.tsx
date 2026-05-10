import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ListingForm } from "@/components/listings/listing-form";
import { requireApprovedFarmer } from "@/lib/auth/require-approved-farmer";

export default async function NewListingPage() {
  const farmer = await requireApprovedFarmer();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto flex max-w-2xl items-center gap-3 px-4 py-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Panele Dön
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Yeni İlan Oluştur</CardTitle>
            <CardDescription>
              Ürününüzü birkaç adımda yayınlayın. Fotoğraf ekleyip fiyat
              belirleyin, hepsi bu kadar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ListingForm farmerId={farmer.id} mode="create" />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
