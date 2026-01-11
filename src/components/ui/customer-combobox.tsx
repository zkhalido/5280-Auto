"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverPortal
} from "@/components/ui/popover"
import type { Customer } from "@/lib/types"

interface CustomerComboboxProps {
    customers: Customer[];
    selectedCustomerId: string;
    onSelectCustomer: (customerId: string) => void;
    className?: string;
}

export function CustomerCombobox({ customers, selectedCustomerId, onSelectCustomer, className }: CustomerComboboxProps) {
  const [open, setOpen] = React.useState(false)

  const sortedCustomers = React.useMemo(() => {
    return [...(customers || [])].sort((a, b) => a.name.localeCompare(b.name));
  }, [customers]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
        >
          {selectedCustomerId
            ? sortedCustomers.find((customer) => customer.id === selectedCustomerId)?.name
            : "Select a customer"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent 
            className="w-[--radix-popover-trigger-width] p-0" 
            align="start"
            position="popper"
        >
          <Command>
            <CommandInput placeholder="Search customer..." />
            <CommandList>
              <CommandEmpty>No customer found.</CommandEmpty>
              <CommandGroup>
                {sortedCustomers.map((customer) => (
                  <CommandItem
                    key={customer.id}
                    value={customer.name}
                    onSelect={() => {
                      onSelectCustomer(customer.id)
                      setOpen(false)
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedCustomerId === customer.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {customer.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  )
}
