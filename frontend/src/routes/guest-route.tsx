import { Navigate, Outlet } from "react-router-dom"
import { RouteLoading } from "@/components/route-loading"
import { useAuth } from "@/features/auth/use-auth"

export function GuestRoute() {
  const { status } = useAuth()

  if (status === "checking") {
    return <RouteLoading />
  }

  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
