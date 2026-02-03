"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, X } from "lucide-react"
import { type DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DateRangePickerProps extends React.ComponentProps<"div"> {
  date: DateRange | undefined
  setDate: (date: DateRange | undefined) => void
}

export function DateRangePicker({
  className,
  date,
  setDate,
}: DateRangePickerProps) {

  const handleDateChange = (field: 'from' | 'to', value: string) => {
    const newDate = value ? new Date(value + 'T00:00:00') : undefined; // Add time to avoid timezone issues
    if (newDate && !isNaN(newDate.getTime())) {
      setDate({ ...date, [field]: newDate });
    } else {
      setDate({ ...date, [field]: undefined });
    }
  };

  const clearDates = () => {
    setDate(undefined);
  }

  // Format date for input field type="date", which requires 'yyyy-MM-dd'
  const fromValue = date?.from ? format(date.from, 'yyyy-MM-dd') : '';
  const toValue = date?.to ? format(date.to, 'yyyy-MM-dd') : '';

  const displayValue = date?.from
    ? (date.to
        ? `${format(date.from, "LLL dd, y")} - ${format(date.to, "LLL dd, y")}`
        : format(date.from, "LLL dd, y"))
    : "Pick a date range";

  return (
    <div className={cn("grid gap-2", className)}>
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                    "w-full sm:w-[260px] justify-start text-left font-normal",
                    !date?.from && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    <span className="truncate">{displayValue}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-4 space-y-4" align="end">
                <div className="flex gap-2 items-end">
                    <div className="grid gap-2">
                        <Label htmlFor="from-date">From</Label>
                        <Input
                            id="from-date"
                            type="date"
                            value={fromValue}
                            onChange={(e) => handleDateChange('from', e.target.value)}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="to-date">To</Label>
                        <Input
                            id="to-date"
                            type="date"
                            value={toValue}
                            onChange={(e) => handleDateChange('to', e.target.value)}
                            min={fromValue}
                        />
                    </div>
                     <Button variant="ghost" size="icon" onClick={clearDates} disabled={!date?.from}>
                        <X className="h-4 w-4" />
                        <span className="sr-only">Clear dates</span>
                    </Button>
                </div>
            </PopoverContent>
      </Popover>
    </div>
  )
}
