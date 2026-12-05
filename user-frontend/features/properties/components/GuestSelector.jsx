"use client";

import { useState } from "react";
import { Minus, Plus, ChevronDown, ChevronUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const GuestCounter = ({
  title,
  description,
  value,
  min = 0,
  max = 10,
  onChange,
}) => {
  return (
    <div className="flex items-center justify-between py-4">
      <div>
        <p className="font-semibold text-[#222222]">{title}</p>

        <p className="text-sm text-gray-500">{description}</p>
      </div>

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="size-8 rounded-full"
        >
          <Minus size={14} />
        </Button>

        <span className="w-4 text-center text-sm">{value}</span>

        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="size-8 rounded-full"
        >
          <Plus size={14} />
        </Button>
      </div>
    </div>
  );
};

const GuestSelector = ({ maxGuests = 10, value, onChange }) => {
  const [open, setOpen] = useState(false);

  const guests = value || {
    adults: 1,
    children: 0,
    infants: 0,
    pets: 0,
  };

  const totalGuests = guests.adults + guests.children;

  const updateGuest = (type, count) => {
    onChange?.({
      ...guests,
      [type]: count,
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between p-3 text-left"
        >
          <div>
            <span className="block text-[10px] font-bold">GUESTS</span>

            <span className="mt-1 block text-sm">
              {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
              {guests.infants > 0 && `, ${guests.infants} infants`}
              {guests.pets > 0 && `, ${guests.pets} pets`}
            </span>
          </div>

          {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-[320px] max-w-[calc(100vw-2rem)] rounded-xl p-4 shadow-xl"
      >
        <div className="max-h-80 overflow-y-auto">
          <GuestCounter
            title="Adults"
            description="Age 13+"
            value={guests.adults}
            min={1}
            max={Math.max(1, maxGuests - guests.children - guests.infants)}
            onChange={(count) => updateGuest("adults", count)}
          />

          <Separator />

          <GuestCounter
            title="Children"
            description="Ages 2–12"
            value={guests.children}
            max={Math.max(0, maxGuests - guests.adults - guests.infants)}
            onChange={(count) => updateGuest("children", count)}
          />

          <Separator />

          <GuestCounter
            title="Infants"
            description="Under 2"
            value={guests.infants}
            max={Math.max(
              0,
              Math.min(5, maxGuests - guests.adults - guests.children),
            )}
            onChange={(count) => updateGuest("infants", count)}
          />

          <Separator />

          <GuestCounter
            title="Pets"
            description="Service animals aren't pets"
            value={guests.pets}
            max={5}
            onChange={(count) => updateGuest("pets", count)}
          />
        </div>

        <div className="mt-3 flex justify-end">
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            className="font-semibold underline"
          >
            Close
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default GuestSelector;
