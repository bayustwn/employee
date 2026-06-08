import { type ReactNode, useEffect, useState } from "react"
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from "./api"
import { AuthContext, type AuthStatus } from "./auth-context"
import { type AuthUser, type LoginCredentials } from "./types"

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [status, setStatus] = useState<AuthStatus>("checking")
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((response) => {
        if (!active) return
        setUser(response.user)
        setStatus("authenticated")
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setStatus("guest")
      })

    return () => {
      active = false
    }
  }, [])

  async function login(credentials: LoginCredentials) {
    const response = await loginRequest(credentials)
    setUser(response.user)
    setStatus("authenticated")
  }

  async function logout() {
    await logoutRequest()
    setUser(null)
    setStatus("guest")
  }

  return (
    <AuthContext.Provider value={{ status, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
