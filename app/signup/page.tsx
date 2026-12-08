import type { Metadata } from "next"
import { AuthFlow } from "@/components/auth/auth-flow"

export const metadata: Metadata = { title: "Sign up | EgyptFi" }

export default function SignupPage() {
  return <AuthFlow mode="signup" />
}
