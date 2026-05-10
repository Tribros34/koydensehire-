"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Sprout, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "pending" | "rejected";
    text: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    startTransition(async () => {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        toast.error("E-posta veya şifre hatalı.");
        return;
      }

      const user = data.user;

      // Check if admin
      const { data: admin } = await supabase
        .from("admins")
        .select("id")
        .eq("id", user.id)
        .single();

      if (admin) {
        router.push("/admin");
        router.refresh();
        return;
      }

      // Check if farmer
      const { data: farmer } = await supabase
        .from("farmers")
        .select("status")
        .eq("id", user.id)
        .single();

      if (!farmer) {
        await supabase.auth.signOut();
        toast.error("Hesap bulunamadı.");
        return;
      }

      if (farmer.status === "approved") {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      // Not yet approved — sign out and show status
      await supabase.auth.signOut();

      if (farmer.status === "pending") {
        setStatusMessage({
          type: "pending",
          text: "Başvurunuz henüz onay bekliyor. Onaylandığında giriş yapabilirsiniz.",
        });
      } else {
        setStatusMessage({
          type: "rejected",
          text: "Başvurunuz şu anda aktif değil. Detaylı bilgi için site yönetimiyle iletişime geçebilirsiniz.",
        });
      }
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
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
          <p className="text-sm text-muted-foreground">Üretici ve Yönetici Girişi</p>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle>Giriş Yap</CardTitle>
            <CardDescription>
              Hesabınıza giriş yapın.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {statusMessage && (
              <div
                className={`mb-4 rounded-xl border p-4 text-sm ${
                  statusMessage.type === "pending"
                    ? "border-yellow-200 bg-yellow-50 text-yellow-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="ornek@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Şifre</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isPending}
              >
                {isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isPending ? "Giriş yapılıyor…" : "Giriş Yap"}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Üretici hesabınız yok mu?{" "}
              <Link
                href="/auth/register"
                className="font-medium text-primary hover:underline"
              >
                Başvuru yapın
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
