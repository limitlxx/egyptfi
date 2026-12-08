import Link from "next/link"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/empty-state"

export default function NotificationsPage() {
  return (
    <EmptyState
      icon={Bell}
      className="py-24"
      title="No notifications yet"
      description="We'll tell you here when a payment lands, a settlement completes or verification needs your attention."
      action={
        <Button asChild variant="outline" className="min-h-11 rounded-full px-6">
          <Link href="/dashboard">Back to overview</Link>
        </Button>
      }
    />
  )
}
