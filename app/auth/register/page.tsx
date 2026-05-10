import Link from "next/link";
import { Sprout, ArrowLeft } from "lucide-react";
import { FarmerApplicationForm } from "@/components/farmers/farmer-application-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-lg">
        {/* Back button */}
        <Link
          href="/"
          className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Ana sayfaya dön
        </Link>

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary">
            <Sprout className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold">Köyden Şehre</h1>
          <p className="text-sm text-muted-foreground">Üretici Başvurusu</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Üretici Olarak Başvur</CardTitle>
            <CardDescription>
              Başvurunuz yönetici tarafından incelendikten sonra platformu
              kullanmaya başlayabilirsiniz.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FarmerApplicationForm />
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Zaten hesabınız var mı?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-primary hover:underline"
          >
            Giriş yapın
          </Link>
        </p>
      </div>
    </div>
  );
}
