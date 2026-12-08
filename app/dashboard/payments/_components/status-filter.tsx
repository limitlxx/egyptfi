"use client"

import { useState } from "react"
import { Funnel } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { STATUS_FILTERS, type PaymentStatusFilter } from "@/lib/payment-filters"

interface StatusFilterProps {
  value: PaymentStatusFilter
  onChange: (value: PaymentStatusFilter) => void
}

/** The Filter button. While a status is chosen the button names it, so the state is readable, not just coloured. */
export function StatusFilter({ value, onChange }: StatusFilterProps) {
  const [open, setOpen] = useState(false)
  const active = STATUS_FILTERS.find((option) => option.value === value)
  const isFiltered = value !== "all"

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          className="h-14 shrink-0 gap-2.5 rounded-full px-5 md:h-16"
          aria-label={isFiltered ? `Filter payments, showing ${active?.label}` : "Filter payments"}
        >
          <Funnel className="size-6" aria-hidden />
          {isFiltered ? active?.label : "Filter"}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 rounded-2xl p-3">
        <RadioGroup
          value={value}
          onValueChange={(next) => {
            onChange(next as PaymentStatusFilter)
            setOpen(false)
          }}
          aria-label="Payment status"
          className="gap-0"
        >
          {STATUS_FILTERS.map((option) => (
            <Label
              key={option.value}
              htmlFor={`status-${option.value}`}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm font-normal hover:bg-muted"
            >
              <RadioGroupItem id={`status-${option.value}`} value={option.value} className="border-muted-foreground" />
              {option.label}
            </Label>
          ))}
        </RadioGroup>
      </PopoverContent>
    </Popover>
  )
}
