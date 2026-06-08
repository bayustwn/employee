import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { Toaster } from "react-hot-toast"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { afterEach, describe, expect, it, vi } from "vitest"
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context"
import { LoginPage } from "./login-page"

function renderLoginPage(overrides?: Partial<AuthContextValue>) {
  const auth: AuthContextValue = {
    status: "guest",
    user: null,
    login: vi.fn(),
    logout: vi.fn(),
    ...overrides,
  }

  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </MemoryRouter>
      <Toaster />
    </AuthContext.Provider>,
  )

  return auth
}

describe("LoginPage", () => {
  afterEach(() => {
    cleanup()
  })

  it("shows validation errors for empty credentials", async () => {
    renderLoginPage()

    fireEvent.submit(screen.getByRole("button", { name: /login now/i }))

    expect(await screen.findByText("Username or email is required.")).toBeInTheDocument()
    expect(await screen.findByText("Password must be at least 8 characters.")).toBeInTheDocument()
  })

  it("shows server errors without navigating away", async () => {
    const login = vi.fn().mockRejectedValue(new Error("Invalid username or password."))
    renderLoginPage({ login })

    fireEvent.change(screen.getByPlaceholderText("Username or email"), {
      target: { value: "admin" },
    })
    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "ChangeMe123!" },
    })
    fireEvent.submit(screen.getByRole("button", { name: /login now/i }))

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({ identifier: "admin", password: "ChangeMe123!" })
    })
    expect(await screen.findByText("Invalid username or password.")).toBeInTheDocument()
    expect(screen.queryByText("Dashboard Page")).not.toBeInTheDocument()
  })
})
