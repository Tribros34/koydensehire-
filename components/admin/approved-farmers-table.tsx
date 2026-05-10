"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ExternalLink, UserX, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { removeFarmer } from "@/lib/farmers/actions";
import type { Farmer } from "@/types";

interface Props {
  farmers: Farmer[];
}

export function ApprovedFarmersTable({ farmers }: Props) {
  const [isPending, startTransition] = useTransition();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const confirmFarmer = farmers.find((f) => f.id === confirmId);

  const handleRemove = (farmerId: string) => {
    startTransition(async () => {
      const result = await removeFarmer(farmerId);
      if (result?.error) toast.error(result.error);
      else toast.success("Üretici platformdan kaldırıldı.");
      setConfirmId(null);
    });
  };

  if (farmers.length === 0) {
    return (
      <div className="rounded-xl border bg-card py-12 text-center">
        <p className="text-sm text-muted-foreground">
          Onaylı üretici yok.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ad Soyad</TableHead>
            <TableHead>Telefon</TableHead>
            <TableHead className="hidden md:table-cell">Konum</TableHead>
            <TableHead className="hidden lg:table-cell">Katılım</TableHead>
            <TableHead className="text-right">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {farmers.map((farmer) => (
            <TableRow key={farmer.id}>
              <TableCell className="font-medium">{farmer.full_name}</TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {farmer.phone_number}
              </TableCell>
              <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                {[farmer.village, farmer.district, farmer.city]
                  .filter(Boolean)
                  .join(", ") || "—"}
              </TableCell>
              <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                {formatDate(farmer.created_at)}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <Button asChild size="sm" variant="outline" className="gap-1">
                    <Link href={`/farmers/${farmer.id}`} target="_blank">
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Profil</span>
                    </Link>
                  </Button>

                  <Dialog
                    open={confirmId === farmer.id}
                    onOpenChange={(o) => !o && setConfirmId(null)}
                  >
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1 text-destructive hover:text-destructive"
                        onClick={() => setConfirmId(farmer.id)}
                      >
                        <UserX className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Kaldır</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Üreticiyi kaldır</DialogTitle>
                        <DialogDescription>
                          <strong>{confirmFarmer?.full_name}</strong> adlı
                          üreticiyi platformdan kaldırmak istediğinizden emin
                          misiniz? İlanları artık görünmeyecektir.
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
                          onClick={() => handleRemove(farmer.id)}
                        >
                          {isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          Evet, Kaldır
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
