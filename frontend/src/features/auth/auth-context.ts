import { createContext } from "react"
import { type AuthUser, type LoginCredentials } from "./types"

export type AuthStatus = "checking" | "authenticated" | "guest"

export type AuthContextValue = {
  status: AuthStatus
  user: AuthUser | null
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
