"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { approveFarmer } from "@/lib/farmers/actions";

export function ApproveRejectedButton({ farmerId }: { farmerId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleApprove = () => {
    startTransition(async () => {
      const result = await approveFarmer(farmerId);
      if (result?.error) toast.error(result.error);
      else toast.success("Üretici onaylandı.");
    });
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleApprove}
      disabled={isPending}
      className="gap-1"
    >
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Check className="h-3.5 w-3.5" />
      )}
      Onayla
    </Button>
  );
}
