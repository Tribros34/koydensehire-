"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Trash2, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/utils";
import { deleteListing } from "@/lib/listings/actions";
import type { Listing } from "@/types";

interface FarmerListingCardProps {
  listing: Listing;
}

export function FarmerListingCard({ listing }: FarmerListingCardProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const mainImage = listing.image_urls?.[0];

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteListing(listing.id);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("İlan silindi.");
        setOpen(false);
      }
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex gap-4 p-4">
        {/* Thumbnail */}
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
          {mainImage ? (
            <Image
              src={mainImage}
              alt={listing.title}
              fill
              className="object-cover"
              sizes="80px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-2xl">
              🌿
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-semibold leading-snug">
              {listing.title}
            </h3>
            <Badge
              variant={listing.status === "active" ? "success" : "secondary"}
              className="shrink-0 text-xs"
            >
              {listing.status === "active" ? "Aktif" : "Pasif"}
            </Badge>
          </div>

          <p className="text-sm font-medium text-primary">
            {formatPrice(listing.price, listing.unit)}
          </p>
          {listing.category && (
            <p className="text-xs text-muted-foreground">{listing.category}</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <CardContent className="border-t px-4 py-3">
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/dashboard/listings/${listing.id}/edit`}>
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Düzenle
            </Link>
          </Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>İlanı sil</DialogTitle>
                <DialogDescription>
                  <strong>{listing.title}</strong> adlı ilanı silmek
                  istediğinizden emin misiniz? Bu işlem geri alınamaz.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={isPending}
                >
                  İptal
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isPending}
                >
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Evet, Sil
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}
