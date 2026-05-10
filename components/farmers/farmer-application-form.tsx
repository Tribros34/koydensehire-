"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function FarmerApplicationForm() {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    district: "",
    village: "",
    bio: "",
    password: "",
    confirmPassword: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error("Şifreler eşleşmiyor.");
      return;
    }
    if (form.password.length < 8) {
      toast.error("Şifre en az 8 karakter olmalıdır.");
      return;
    }

    startTransition(async () => {
      const supabase = createClient();

      // 1. Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      });

      if (authError || !authData.user) {
        toast.error(authError?.message ?? "Kayıt oluşturulamadı.");
        return;
      }

      // 2. Insert farmer profile
      const { error: farmerError } = await supabase.from("farmers").insert({
        id: authData.user.id,
        full_name: form.fullName,
        phone_number: form.phone,
        city: form.city || null,
        district: form.district || null,
        village: form.village || null,
        bio: form.bio || null,
        status: "pending",
      });

      if (farmerError) {
        toast.error("Profil oluşturulamadı. Lütfen tekrar deneyin.");
        return;
      }

      // 3. Sign out immediately (they must wait for approval)
      await supabase.auth.signOut();

      setSubmitted(true);
    });
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <CheckCircle2 className="h-14 w-14 text-primary" />
        <h2 className="text-xl font-semibold">Başvurunuz alındı!</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Yönetici onayından sonra sisteme giriş yapabilirsiniz. E-posta
          adresinizi kontrol etmeyi unutmayın.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName">
            Ad Soyad <span className="text-destructive">*</span>
          </Label>
          <Input
            id="fullName"
            placeholder="Ahmet Yılmaz"
            value={form.fullName}
            onChange={set("fullName")}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">
            Telefon Numarası <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="05XX XXX XX XX"
            value={form.phone}
            onChange={set("phone")}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">
          E-posta <span className="text-destructive">*</span>
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="ahmet@ornek.com"
          value={form.email}
          onChange={set("email")}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="city">İl</Label>
          <Input
            id="city"
            placeholder="İzmir"
            value={form.city}
            onChange={set("city")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="district">İlçe</Label>
          <Input
            id="district"
            placeholder="Kemalpaşa"
            value={form.district}
            onChange={set("district")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="village">Köy / Mahalle</Label>
          <Input
            id="village"
            placeholder="Köyün adı"
            value={form.village}
            onChange={set("village")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Üretim hakkında kısa bilgi</Label>
        <Textarea
          id="bio"
          placeholder="Hangi ürünleri yetiştiriyorsunuz? Nasıl üretiyorsunuz? Kendinizi tanıtın…"
          value={form.bio}
          onChange={set("bio")}
          rows={4}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">
            Şifre <span className="text-destructive">*</span>
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="En az 8 karakter"
            value={form.password}
            onChange={set("password")}
            required
            minLength={8}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">
            Şifre Tekrar <span className="text-destructive">*</span>
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Şifrenizi tekrar girin"
            value={form.confirmPassword}
            onChange={set("confirmPassword")}
            required
          />
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isPending ? "Başvuru gönderiliyor…" : "Başvuruyu Gönder"}
      </Button>
    </form>
  );
}
