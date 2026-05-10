"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Trash2, Loader2, ExternalLink } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { formatDate } from "@/lib/utils";
import { adminDeleteListing } from "@/lib/listings/actions";
import type { Listing } from "@/types";

interface Props {
  listings: Listing[];
}

export function AdminListingsTable({ listings }: Props) {
  const [isPending, startTransition] = useTransition();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const confirmListing = listings.find((l) => l.id === confirmId);

  const handleDelete = (listingId: string) => {
    startTransition(async () => {
      const result = await adminDeleteListing(listingId);
      if (result?.error) toast.error(result.error);
      else toast.success("İlan silindi.");
      setConfirmId(null);
    });
  };

  if (listings.length === 0) {
    return (
      <div className="rounded-xl border bg-card py-12 text-center">
        <p className="text-sm text-muted-foreground">Henüz ilan yok.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>İlan</TableHead>
            <TableHead className="hidden md:table-cell">Üretici</TableHead>
            <TableHead className="hidden md:table-cell">Kategori</TableHead>
            <TableHead className="hidden lg:table-cell">Tarih</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead className="text-right">İşlem</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {listings.map((listing) => (
            <TableRow key={listing.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {listing.image_urls?.[0] ? (
                      <Image
                        src={listing.image_urls[0]}
                        alt={listing.title}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-base">
                        🌿
                      </span>
                    )}
                  </div>
                  <span className="max-w-[160px] truncate text-sm font-medium">
                    {listing.title}
                  </span>
                </div>
              </TableCell>
              <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                {listing.farmer?.full_name ?? "—"}
              </TableCell>
              <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                {listing.category ?? "—"}
              </TableCell>
              <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                {formatDate(listing.created_at)}
              </TableCell>
              <TableCell>
                <Badge
                  variant={listing.status === "active" ? "success" : "secondary"}
                >
                  {listing.status === "active" ? "Aktif" : "Pasif"}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <Button asChild size="sm" variant="ghost">
                    <Link href={`/listing/${listing.id}`} target="_blank">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Button>

                  <Dialog
                    open={confirmId === listing.id}
                    onOpenChange={(o) => !o && setConfirmId(null)}
                  >
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setConfirmId(listing.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>İlanı sil</DialogTitle>
                        <DialogDescription>
                          <strong>{confirmListing?.title}</strong> adlı ilanı
                          silmek istediğinizden emin misiniz?
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setConfirmId(null)}
                          disabled={isPending}
                        >
                          İptal
                        </Button>
                        <Button
                          variant="destructive"
                          disabled={isPending}
                          onClick={() => handleDelete(listing.id)}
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
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
