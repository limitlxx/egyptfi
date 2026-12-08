"use client"

import Link from "next/link"
import type { ComponentProps, Key, ReactNode } from "react"
import { motion } from "framer-motion"
import { TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/empty-state"
import { cn } from "@/lib/utils"
import { duration, ease } from "@/lib/motion"

export interface DataTableColumn<T> {
  id: string
  header: string
  cell: (row: T) => ReactNode
  /** Width and alignment classes for the header and cells, for example `w-[26%] text-right`. */
  className?: string
}

type EmptyStateProps = Omit<ComponentProps<typeof EmptyState>, "className">

interface DataTableProps<T> {
  /** Names the table for screen readers. Also used in the loading and error announcements. */
  caption: string
  columns: readonly DataTableColumn<T>[]
  rows: readonly T[]
  getRowKey: (row: T) => Key
  /** Layout for one row below `md`, where the table collapses to stacked rows. */
  renderCard: (row: T) => ReactNode
  /** Makes each row a link. The first column holds the link and stretches over the row; cards become links too. */
  getRowHref?: (row: T) => string
  isLoading?: boolean
  /** Plain-language error. When set, the rows are replaced by the error state with a retry. */
  error?: string | null
  onRetry?: () => void
  empty: EmptyStateProps
  skeletonRows?: number
  className?: string
}

const STAGGER_STEP = 0.05
const STAGGER_CAP = 8

function rowMotion(index: number) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: duration.base, ease, delay: Math.min(index, STAGGER_CAP) * STAGGER_STEP },
  }
}

/**
 * Table from `md`, stacked rows below it, with the four states every async list needs:
 * skeleton rows, empty, error with retry, and the rows. Rows enter with a 50ms stagger (opacity and
 * transform only, capped so long lists do not lag; reduced motion keeps opacity only via MotionConfig).
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  renderCard,
  getRowHref,
  isLoading = false,
  error = null,
  onRetry,
  empty,
  skeletonRows = 5,
  className,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)} role="status" aria-busy="true">
        <span className="sr-only">Loading {caption.toLowerCase()}</span>
        {Array.from({ length: skeletonRows }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <EmptyState
        className={className}
        icon={TriangleAlert}
        title={`We couldn't load ${caption.toLowerCase()}`}
        description={error}
        action={
          onRetry && (
            <Button className="min-h-11" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      />
    )
  }

  if (rows.length === 0) return <EmptyState className={className} {...empty} />

  return (
    <div className={className}>
      <table className="hidden w-full text-left md:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-hairline text-base text-muted-foreground">
            {columns.map((column) => (
              <th key={column.id} scope="col" className={cn("px-2.5 py-1.5 pb-3.5 font-normal", column.className)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <motion.tr
              key={getRowKey(row)}
              {...rowMotion(index)}
              className={cn(
                "border-b border-hairline text-base text-copy-secondary last:border-0",
                getRowHref && "relative transition-colors hover:bg-muted/50 focus-within:bg-muted/50",
              )}
            >
              {columns.map((column, columnIndex) => (
                <td key={column.id} className={cn("px-2.5 py-5", column.className)}>
                  {getRowHref && columnIndex === 0 ? (
                    <Link
                      href={getRowHref(row)}
                      className="block outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
                    >
                      {column.cell(row)}
                    </Link>
                  ) : (
                    column.cell(row)
                  )}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-hairline md:hidden" aria-label={caption}>
        {rows.map((row, index) => (
          <motion.li key={getRowKey(row)} {...rowMotion(index)} className="text-sm text-copy-secondary">
            {getRowHref ? (
              <Link
                href={getRowHref(row)}
                className="block py-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                {renderCard(row)}
              </Link>
            ) : (
              <div className="py-4">{renderCard(row)}</div>
            )}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
