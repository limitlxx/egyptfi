import type { Metadata } from "next"
import { AuthFlow } from "@/components/auth/auth-flow"

export const metadata: Metadata = { title: "Sign in | EgyptFi" }

export default function LoginPage() {
  return <AuthFlow mode="signin" />
}
