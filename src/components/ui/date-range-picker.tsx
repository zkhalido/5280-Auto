"use client"

import * as React from "react"
import { format, startOfDay, endOfDay, subDays, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "./separator"

interface DateRangePickerProps extends React.ComponentProps<"div"> {
  date: DateRange | undefined
  setDate: (date: DateRange | undefined) => void
}

export function DateRangePicker({
  className,
  date,
  setDate,
}: DateRangePickerProps) {
    const [isOpen, setIsOpen] = React.useState(false);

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
        setIsOpen(false);
    }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[260px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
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
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 flex" align="end">
          <div className="flex flex-col space-y-1 p-2 border-r">
             <Button variant="ghost" className="justify-start h-8 px-2" onClick={() => handlePreset('today')}>Today</Button>
             <Button variant="ghost" className="justify-start h-8 px-2" onClick={() => handlePreset('last7')}>Last 7 days</Button>
             <Button variant="ghost" className="justify-start h-8 px-2" onClick={() => handlePreset('last30')}>Last 30 days</Button>
             <Button variant="ghost" className="justify-start h-8 px-2" onClick={() => handlePreset('thisMonth')}>This Month</Button>
             <Button variant="ghost" className="justify-start h-8 px-2" onClick={() => handlePreset('lastMonth')}>Last Month</Button>
             <Separator className="my-2" />
             <Button variant="ghost" className="justify-start h-8 px-2 text-destructive hover:text-destructive" onClick={() => handlePreset('clear')}>Clear</Button>
          </div>
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
