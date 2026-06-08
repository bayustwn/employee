import { cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { afterEach, describe, expect, it, vi } from "vitest"
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context"
import { GuestRoute } from "./guest-route"
import { ProtectedRoute } from "./protected-route"

const authenticatedAuth: AuthContextValue = {
  status: "authenticated",
  user: {
    id: "user-1",
    username: "admin",
    email: "admin@example.com",
  },
  login: vi.fn(),
  logout: vi.fn(),
}

const guestAuth: AuthContextValue = {
  status: "guest",
  user: null,
  login: vi.fn(),
  logout: vi.fn(),
}

function renderRoutes(auth: AuthContextValue, initialPath: string) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<div>Login Page</div>} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Dashboard Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe("auth route guards", () => {
  afterEach(() => {
    cleanup()
  })

  it("redirects guests from dashboard to login", async () => {
    renderRoutes(guestAuth, "/dashboard")

    expect(await screen.findByText("Login Page")).toBeInTheDocument()
  })

  it("redirects authenticated users from login to dashboard", async () => {
    renderRoutes(authenticatedAuth, "/login")

    expect(await screen.findByText("Dashboard Page")).toBeInTheDocument()
  })

  it("allows authenticated users to access dashboard", () => {
    renderRoutes(authenticatedAuth, "/dashboard")

    expect(screen.getByText("Dashboard Page")).toBeInTheDocument()
  })

  it("allows guests to access login", () => {
    renderRoutes(guestAuth, "/login")

    expect(screen.getByText("Login Page")).toBeInTheDocument()
  })
})
