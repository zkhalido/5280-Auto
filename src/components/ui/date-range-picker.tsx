"use client"

import * as React from "react"
import { format, startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { type DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface DateRangePickerProps extends React.ComponentProps<"div"> {
  date: DateRange | undefined
  setDate: (date: DateRange | undefined) => void
}

export function DateRangePicker({
  className,
  date,
  setDate,
}: DateRangePickerProps) {

    const handlePreset = (preset: 'today' | 'last7' | 'last30' | 'thisMonth' | 'lastMonth' | 'clear') => {
        const now = new Date();
        let from: Date | undefined;
        let to: Date | undefined;

        switch (preset) {
            case 'today':
                from = startOfDay(now);
                to = endOfDay(now);
                break;
            case 'last7':
                from = startOfDay(subDays(now, 6));
                to = endOfDay(now);
                break;
            case 'last30':
                from = startOfDay(subDays(now, 29));
                to = endOfDay(now);
                break;
            case 'thisMonth':
                from = startOfMonth(now);
                to = endOfMonth(now);
                break;
            case 'lastMonth':
                const lastMonthStart = startOfMonth(subMonths(now, 1));
                const lastMonthEnd = endOfMonth(subMonths(now, 1));
                from = lastMonthStart;
                to = lastMonthEnd;
                break;
            case 'clear':
                from = undefined;
                to = undefined;
                break;
        }
        
        setDate({ from, to });
    }

  return (
    <div className={cn("grid gap-2", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[260px] justify-start text-left font-normal",
              !date?.from && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[260px]" align="end">
            <DropdownMenuItem onClick={() => handlePreset('today')}>Today</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handlePreset('last7')}>Last 7 days</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handlePreset('last30')}>Last 30 days</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handlePreset('thisMonth')}>This Month</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handlePreset('lastMonth')}>Last Month</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
                onClick={() => handlePreset('clear')}
                className="text-destructive focus:text-destructive"
            >
                Clear
            </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
