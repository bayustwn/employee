import { Navigate, Outlet, useLocation } from "react-router-dom"
import { RouteLoading } from "@/components/route-loading"
import { useAuth } from "@/features/auth/use-auth"

export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === "checking") {
    return <RouteLoading />
  }

  if (status === "guest") {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
