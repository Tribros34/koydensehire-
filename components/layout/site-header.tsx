import Link from "next/link";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Sprout className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-base font-bold text-foreground">
            Köyden Şehre
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Ürünler
          </Link>
          <Link
            href="/auth/register"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Üretici Başvurusu
          </Link>
          <Link
            href="/auth/login"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Üretici Girişi
          </Link>
        </nav>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <Button asChild size="sm" className="hidden md:inline-flex">
            <Link href="/auth/register">Ürünlerini Yayınla</Link>
          </Button>
          {/* Mobile menu placeholder — simple links for MVP */}
          <div className="flex gap-2 md:hidden">
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth/login">Giriş</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/auth/register">Başvur</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
