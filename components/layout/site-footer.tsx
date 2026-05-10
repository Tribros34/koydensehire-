import Link from "next/link";
import { Sprout } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="container mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          {/* Brand */}
          <div className="flex flex-col gap-2">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
                <Sprout className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
              <span className="text-sm font-bold">Köyden Şehre</span>
            </Link>
            <p className="max-w-xs text-xs text-muted-foreground">
              Yerel üreticileri ziyaretçilerle buluşturan, komisyonsuz, sade bir platform.
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Ürünler
            </Link>
            <Link href="/auth/register" className="hover:text-foreground">
              Üretici Başvurusu
            </Link>
            <Link href="/auth/login" className="hover:text-foreground">
              Üretici Girişi
            </Link>
          </nav>
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Köyden Şehre. Tüm hakları saklıdır.
        </p>
      </div>
    </footer>
  );
}
