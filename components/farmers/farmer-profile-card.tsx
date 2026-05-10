import { MapPin, Phone } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatLocation } from "@/lib/utils";
import type { Farmer } from "@/types";

interface FarmerProfileCardProps {
  farmer: Farmer;
  showWhatsApp?: boolean;
}

export function FarmerProfileCard({
  farmer,
  showWhatsApp = false,
}: FarmerProfileCardProps) {
  const initials = farmer.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const location = formatLocation(farmer.city, farmer.district, farmer.village);
  const whatsappUrl = `https://wa.me/${farmer.phone_number.replace(/\D/g, "")}`;

  return (
    <div className="flex flex-col gap-4">
      {/* Avatar + name */}
      <div className="flex items-center gap-4">
        <Avatar className="h-14 w-14 text-base">
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-lg font-bold">{farmer.full_name}</h2>
          <Badge variant="success" className="mt-0.5">
            Onaylı Üretici
          </Badge>
        </div>
      </div>

      {/* Location */}
      {location && (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0 text-primary" />
          {location}
        </p>
      )}

      {/* Bio */}
      {farmer.bio && (
        <p className="text-sm leading-relaxed text-foreground">{farmer.bio}</p>
      )}

      {/* WhatsApp */}
      {showWhatsApp && (
        <Button
          asChild
          className="gap-2 bg-[#25D366] text-white hover:bg-[#1fbd59]"
          size="lg"
        >
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Phone className="h-4 w-4" />
            WhatsApp ile İletişime Geç
          </a>
        </Button>
      )}
    </div>
  );
}
