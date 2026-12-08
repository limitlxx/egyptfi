"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  DEFAULT_FILTERS,
  filtersToSearch,
  parseFilters,
  type PaymentFilters,
} from "@/lib/payment-filters"

const URL_DELAY_MS = 250

export interface PaymentFiltersState {
  filters: PaymentFilters
  setStatus: (status: PaymentFilters["status"]) => void
  setQuery: (query: string) => void
  clear: () => void
}

/**
 * Filter state for the payments list, mirrored into the URL (`?status=&q=`) so a refresh or Back keeps it.
 * Typing updates the list at once; the URL follows after a short pause so history is not flooded.
 * A change that arrives from outside (for example the top bar search linking here) replaces the state,
 * but the echo of our own write does not, so a slow URL update can never overwrite what was just typed.
 */
export function usePaymentFilters(): PaymentFiltersState {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [filters, setFilters] = useState<PaymentFilters>(() => parseFilters(params))
  const lastWritten = useRef(filtersToSearch(filters))

  const paramsSearch = filtersToSearch(parseFilters(params))
  useEffect(() => {
    if (paramsSearch === lastWritten.current) return
    lastWritten.current = paramsSearch
    setFilters(parseFilters(new URLSearchParams(paramsSearch)))
  }, [paramsSearch])

  useEffect(() => {
    const search = filtersToSearch(filters)
    if (search === lastWritten.current) return
    const timer = setTimeout(() => {
      lastWritten.current = search
      router.replace(`${pathname}${search}`, { scroll: false })
    }, URL_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters, pathname, router])

  const setStatus = useCallback((status: PaymentFilters["status"]) => setFilters((f) => ({ ...f, status })), [])
  const setQuery = useCallback((query: string) => setFilters((f) => ({ ...f, query })), [])
  const clear = useCallback(() => setFilters(DEFAULT_FILTERS), [])

  return { filters, setStatus, setQuery, clear }
}
