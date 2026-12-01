"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isBefore,
  isSameDay,
  parseISO,
  startOfMonth,
  startOfToday,
} from "date-fns";

import { CalendarDays, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const DateRangePicker = ({
  value,
  onChange,
  unavailableDates = [],
  minNights = 1,
  maxNights = 30,
  loading = false,
}) => {
  const today = startOfToday();

  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(startOfMonth(today));

  const unavailableSet = useMemo(
    () => new Set(unavailableDates),
    [unavailableDates],
  );

  const isDisabled = (date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (isBefore(day, today)) {
      return true;
    }

    const dateKey = format(day, "yyyy-MM-dd");

    if (!value?.from) {
      return unavailableSet.has(dateKey);
    }

    const checkIn = value.from;

    if (isBefore(day, checkIn)) {
      return true;
    }

    if (isSameDay(day, checkIn)) {
      return false;
    }

    const nights = differenceInCalendarDays(day, checkIn);

    if (nights < minNights || nights > maxNights) {
      return true;
    }

    return unavailableDates.some((unavailableDate) => {
      const blockedNight = parseISO(unavailableDate);

      return !isBefore(blockedNight, checkIn) && isBefore(blockedNight, day);
    });
  };

  const handleSelect = (range) => {
    onChange?.({
      from: range?.from,
      to: range?.to,
    });
  };

  const handleClear = () => {
    onChange?.({
      from: undefined,
      to: undefined,
    });
  };

  const dateLabel = (date) => (date ? format(date, "dd MMM yyyy") : "Add date");

  const selectedNights =
    value?.from && value?.to
      ? differenceInCalendarDays(value.to, value.from)
      : 0;

  const lastMonth = endOfMonth(addMonths(today, 12));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-auto w-full justify-between rounded-xl px-4 py-3 text-left"
        >
          <div className="grid flex-1 grid-cols-2 gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Check-in
              </p>

              <p className="truncate text-sm font-medium">
                {dateLabel(value?.from)}
              </p>
            </div>

            <div className="min-w-0 border-l pl-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Checkout
              </p>

              <p className="truncate text-sm font-medium">
                {dateLabel(value?.to)}
              </p>
            </div>
          </div>

          <CalendarDays className="ml-3 size-5 shrink-0" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-auto max-w-[calc(100vw-2rem)] p-3"
      >
        <div className="mb-3 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold">Select dates</p>

            <p className="text-xs text-muted-foreground">
              {selectedNights > 0
                ? `${selectedNights} nights selected`
                : "Add your check-in and checkout dates"}
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleClear}
            aria-label="Clear selected dates"
          >
            <X className="size-4" />
          </Button>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            Checking availability...
          </div>
        ) : (
          <div
            key={format(month, "yyyy-MM")}
            className="calendar-month-transition"
          >
            <Calendar
              mode="range"
              selected={value}
              onSelect={handleSelect}
              month={month}
              onMonthChange={setMonth}
              numberOfMonths={2}
              disabled={isDisabled}
              excludeDisabled
              startMonth={startOfMonth(today)}
              endMonth={lastMonth}
              showOutsideDays={false}
              className="rounded-md"
            />
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
          <p className="text-xs text-muted-foreground">
            Minimum {minNights} · Maximum {maxNights} nights
          </p>

          <Button
            type="button"
            size="sm"
            onClick={() => setOpen(false)}
            disabled={!value?.from || !value?.to || selectedNights < minNights}
          >
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DateRangePicker;
