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
  startOfDay,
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
  value = { from: undefined, to: undefined },
  onChange,
  unavailableDates = [],
  minNights = 2,
  maxNights = 30,
  loading = false,
  availabilityError,
  onRetryAvailability,
}) => {
  const today = startOfToday();

  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(startOfMonth(today));
  const [activeField, setActiveField] = useState("check-in");

  const unavailableSet = useMemo(
    () => new Set(unavailableDates),
    [unavailableDates],
  );

  const selectedNights =
    value.from && value.to ? differenceInCalendarDays(value.to, value.from) : 0;

  const isDisabled = (date) => {
    const day = startOfDay(date);

    if (isBefore(day, today)) {
      return true;
    }

    const dateKey = format(day, "yyyy-MM-dd");

    const isSelectingCheckout = Boolean(value.from && !value.to);

    if (!isSelectingCheckout) {
      return unavailableSet.has(dateKey);
    }

    if (isBefore(day, value.from)) {
      return true;
    }

    if (isSameDay(day, value.from)) {
      return true;
    }

    const nights = differenceInCalendarDays(day, value.from);

    if (nights < minNights || nights > maxNights) {
      return true;
    }

    return unavailableDates.some((unavailableDate) => {
      const blockedNight = parseISO(unavailableDate);

      return !isBefore(blockedNight, value.from) && isBefore(blockedNight, day);
    });
  };

  const handleSelect = (range) => {
    const nextRange = {
      from: range?.from,
      to: range?.to,
    };

    onChange?.(nextRange);

    if (nextRange.from && !nextRange.to) {
      setActiveField("check-out");
    } else if (nextRange.from && nextRange.to) {
      setActiveField("complete");
    } else {
      setActiveField("check-in");
    }
  };

  const handleClear = () => {
    onChange?.({
      from: undefined,
      to: undefined,
    });

    setActiveField("check-in");
  };

  const handleChooseField = (field) => {
    if (field === "check-in") {
      onChange?.({ from: undefined, to: undefined });
      setActiveField("check-in");
      return;
    }

    if (!value.from) {
      setActiveField("check-in");
      return;
    }

    onChange?.({ from: value.from, to: undefined });
    setActiveField("check-out");
  };

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);

    if (nextOpen) {
      setActiveField(value.from && !value.to ? "check-out" : "check-in");
    }
  };

  const dateLabel = (date) => (date ? format(date, "dd MMM yyyy") : "Add date");

  const lastMonth = endOfMonth(addMonths(today, 12));

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-auto w-full justify-between rounded-xl px-4 py-3 text-left"
        >
          <div className="grid flex-1 grid-cols-2 gap-3">
            <div
              className={`min-w-0 rounded-lg p-2 transition-colors ${
                value.from
                  ? "bg-primary/10 ring-1 ring-primary"
                  : activeField === "check-in"
                    ? "bg-accent ring-1 ring-primary"
                    : ""
              }`}
            >
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Check-in
              </p>

              <p className="truncate text-sm font-medium">
                {dateLabel(value.from)}
              </p>
            </div>

            <div
              className={`min-w-0 rounded-lg border-l p-2 pl-3 transition-colors ${
                value.to
                  ? "bg-primary/10 ring-1 ring-primary"
                  : activeField === "check-out"
                    ? "bg-accent ring-1 ring-primary"
                    : ""
              }`}
            >
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Checkout
              </p>

              <p className="truncate text-sm font-medium">
                {dateLabel(value.to)}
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
                : activeField === "check-out"
                  ? "Now select your checkout date"
                  : "Select your check-in date"}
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

        <div
          className="mb-3 grid grid-cols-2 gap-2"
          role="group"
          aria-label="Choose which stay date to select"
        >
          <Button
            type="button"
            variant={
              activeField === "check-in" || Boolean(value.from)
                ? "default"
                : "outline"
            }
            aria-pressed={activeField === "check-in"}
            onClick={() => handleChooseField("check-in")}
          >
            Check-in{value.from ? ` · ${format(value.from, "dd MMM")}` : ""}
          </Button>
          <Button
            type="button"
            variant={
              activeField === "check-out" || Boolean(value.to)
                ? "default"
                : "outline"
            }
            aria-pressed={activeField === "check-out"}
            disabled={!value.from}
            onClick={() => handleChooseField("check-out")}
          >
            Checkout{value.to ? ` · ${format(value.to, "dd MMM")}` : ""}
          </Button>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            Checking availability...
          </div>
        ) : availabilityError ? (
          <div
            className="flex h-64 flex-col items-center justify-center gap-3 text-center text-sm"
            role="alert"
          >
            <p>Could not load booked dates. Try again before choosing dates.</p>
            <Button
              type="button"
              variant="outline"
              onClick={onRetryAvailability}
            >
              Retry
            </Button>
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
            disabled={
              !value.from ||
              !value.to ||
              selectedNights < minNights ||
              selectedNights > maxNights
            }
          >
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DateRangePicker;
