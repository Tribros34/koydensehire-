"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { createListing, updateListing } from "@/lib/listings/actions";
import { LISTING_CATEGORIES } from "@/types";
import type { Listing } from "@/types";

interface ListingFormProps {
  farmerId: string;
  listing?: Listing;
  mode: "create" | "edit";
}

const UNITS = [
  { value: "kg", label: "kg" },
  { value: "liter", label: "Litre" },
  { value: "piece", label: "Adet" },
  { value: "bundle", label: "Demet" },
  { value: "box", label: "Kutu" },
  { value: "crate", label: "Kasa" },
];

export function ListingForm({ farmerId, listing, mode }: ListingFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(listing?.title ?? "");
  const [description, setDescription] = useState(listing?.description ?? "");
  const [price, setPrice] = useState(listing?.price?.toString() ?? "");
  const [unit, setUnit] = useState(listing?.unit ?? "");
  const [category, setCategory] = useState(listing?.category ?? "");
  const [existingUrls, setExistingUrls] = useState<string[]>(
    listing?.image_urls ?? []
  );
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const remaining = 5 - existingUrls.length - newFiles.length;
    setNewFiles((prev) => [...prev, ...files.slice(0, remaining)]);
    e.target.value = "";
  };

  const removeExisting = (url: string) => {
    setExistingUrls((prev) => prev.filter((u) => u !== url));
  };

  const removeNew = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (): Promise<string[]> => {
    if (newFiles.length === 0) return existingUrls;
    const supabase = createClient();
    const uploaded: string[] = [];

    for (const file of newFiles) {
      const ext = file.name.split(".").pop();
      const path = `${farmerId}/${listing?.id ?? crypto.randomUUID()}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("listing-images")
        .upload(path, file, { upsert: true });

      if (error) {
        toast.error(`"${file.name}" yüklenemedi.`);
        continue;
      }

      const { data } = supabase.storage
        .from("listing-images")
        .getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }

    return [...existingUrls, ...uploaded];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return toast.error("Ürün adı zorunludur.");
    if (existingUrls.length + newFiles.length === 0)
      return toast.error("En az bir fotoğraf ekleyin.");
    if (!price || isNaN(Number(price)))
      return toast.error("Geçerli bir fiyat girin.");
    if (!unit) return toast.error("Birim seçin.");
    if (!category) return toast.error("Kategori seçin.");

    setUploading(true);
    let imageUrls: string[];
    try {
      imageUrls = await uploadImages();
    } catch {
      toast.error("Fotoğraflar yüklenirken hata oluştu.");
      setUploading(false);
      return;
    }
    setUploading(false);

    const data = {
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      unit,
      category,
      image_urls: imageUrls,
    };

    startTransition(async () => {
      if (mode === "create") {
        const result = await createListing(data);
        if (result?.error) toast.error(result.error);
        else toast.success("İlan başarıyla oluşturuldu!");
      } else if (listing) {
        const result = await updateListing(listing.id, data);
        if (result?.error) toast.error(result.error);
        else toast.success("İlan güncellendi!");
      }
    });
  };

  const totalImages = existingUrls.length + newFiles.length;
  const isLoading = uploading || isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Product title */}
      <div className="space-y-2">
        <Label htmlFor="title">
          Ürün adı <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="Örn: Taze Domates, Köy Yumurtası…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">
          Ürün açıklaması <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="description"
          placeholder="Ürününüzü kısaca tanıtın: nasıl yetiştirildiği, özellikleri, tazeliği…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          required
        />
      </div>

      {/* Price + Unit */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">
            Fiyat (₺) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>
            Birim <span className="text-destructive">*</span>
          </Label>
          <Select value={unit} onValueChange={setUnit} required>
            <SelectTrigger>
              <SelectValue placeholder="Seçin…" />
            </SelectTrigger>
            <SelectContent>
              {UNITS.map((u) => (
                <SelectItem key={u.value} value={u.value}>
                  {u.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label>
          Kategori <span className="text-destructive">*</span>
        </Label>
        <Select value={category} onValueChange={setCategory} required>
          <SelectTrigger>
            <SelectValue placeholder="Kategori seçin…" />
          </SelectTrigger>
          <SelectContent>
            {LISTING_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Image upload */}
      <div className="space-y-3">
        <Label>
          Ürün fotoğrafları <span className="text-destructive">*</span>
        </Label>
        <p className="text-xs text-muted-foreground">
          Telefonunuzdan ürün fotoğrafı seçebilir veya kamera ile çekebilirsiniz.
          En fazla 5 fotoğraf.
        </p>

        {/* Existing + new previews */}
        {totalImages > 0 && (
          <div className="flex flex-wrap gap-3">
            {existingUrls.map((url) => (
              <div key={url} className="relative h-24 w-24 overflow-hidden rounded-xl">
                <Image src={url} alt="Ürün" fill className="object-cover" />
                <button
                  type="button"
                  onClick={() => removeExisting(url)}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {newFiles.map((file, i) => (
              <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={URL.createObjectURL(file)}
                  alt="Yeni"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeNew(i)}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Upload button */}
        {totalImages < 5 && (
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-sm text-muted-foreground transition-colors hover:bg-muted/50">
            <Upload className="h-6 w-6" />
            <span className="font-medium">Fotoğraf seç veya çek</span>
            <span className="text-xs">JPG, PNG — maks. 10 MB</span>
            <input
              type="file"
              accept="image/*"
              multiple
              capture="environment"
              className="sr-only"
              onChange={handleFileChange}
            />
          </label>
        )}
      </div>

      {/* Submit */}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isLoading}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {mode === "create"
          ? isLoading
            ? "İlan yayınlanıyor…"
            : "İlanı Yayınla"
          : isLoading
            ? "Kaydediliyor…"
            : "Değişiklikleri Kaydet"}
      </Button>
    </form>
  );
}
