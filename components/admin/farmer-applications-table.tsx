"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, X, Trash2, Loader2 } from "lucide-react";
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
import {
  approveFarmer,
  rejectFarmer,
  deleteFarmerApplication,
} from "@/lib/farmers/actions";
import type { Farmer } from "@/types";

interface Props {
  farmers: Farmer[];
}

type ActionType = "approve" | "reject" | "delete";

export function FarmerApplicationsTable({ farmers }: Props) {
  const [isPending, startTransition] = useTransition();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    farmerId: string;
    type: ActionType;
    name: string;
  } | null>(null);

  const handleAction = (farmerId: string, type: ActionType) => {
    setActiveId(farmerId);
    startTransition(async () => {
      let result;
      if (type === "approve") result = await approveFarmer(farmerId);
      else if (type === "reject") result = await rejectFarmer(farmerId);
      else result = await deleteFarmerApplication(farmerId);

      if (result?.error) toast.error(result.error);
      else {
        const messages = {
          approve: "Üretici onaylandı.",
          reject: "Üretici reddedildi.",
          delete: "Başvuru silindi.",
        };
        toast.success(messages[type]);
      }
      setActiveId(null);
      setConfirmAction(null);
    });
  };

  if (farmers.length === 0) {
    return (
      <div className="rounded-xl border bg-card py-12 text-center">
        <p className="text-sm text-muted-foreground">
          Bekleyen başvuru yok.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ad Soyad</TableHead>
              <TableHead>Telefon</TableHead>
              <TableHead className="hidden md:table-cell">Konum</TableHead>
              <TableHead className="hidden lg:table-cell">Tarih</TableHead>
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
                    {/* Approve */}
                    <Button
                      size="sm"
                      className="gap-1"
                      disabled={isPending && activeId === farmer.id}
                      onClick={() => handleAction(farmer.id, "approve")}
                    >
                      {isPending && activeId === farmer.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      <span className="hidden sm:inline">Onayla</span>
                    </Button>

                    {/* Reject */}
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1"
                      disabled={isPending && activeId === farmer.id}
                      onClick={() => handleAction(farmer.id, "reject")}
                    >
                      <X className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Reddet</span>
                    </Button>

                    {/* Delete with confirm */}
                    <Dialog
                      open={confirmAction?.farmerId === farmer.id}
                      onOpenChange={(o) => !o && setConfirmAction(null)}
                    >
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() =>
                            setConfirmAction({
                              farmerId: farmer.id,
                              type: "delete",
                              name: farmer.full_name,
                            })
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Başvuruyu sil</DialogTitle>
                          <DialogDescription>
                            <strong>{confirmAction?.name}</strong> adlı kişinin
                            başvurusunu silmek istediğinizden emin misiniz?
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setConfirmAction(null)}
                            disabled={isPending}
                          >
                            İptal
                          </Button>
                          <Button
                            variant="destructive"
                            disabled={isPending}
                            onClick={() =>
                              confirmAction &&
                              handleAction(
                                confirmAction.farmerId,
                                confirmAction.type
                              )
                            }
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
    </>
  );
}
