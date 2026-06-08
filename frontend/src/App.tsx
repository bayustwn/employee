import { BrowserRouter } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import { AppErrorBoundary } from "@/components/app-error-boundary"
import { AuthProvider } from "@/features/auth/auth-provider"
import { AppRoutes } from "@/routes/app-routes"

function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            border: "1px solid var(--border)",
            background: "var(--card)",
            color: "var(--foreground)",
            boxShadow: "0 18px 50px rgba(15, 23, 42, 0.14)",
          },
          success: {
            iconTheme: {
              primary: "var(--primary)",
              secondary: "var(--primary-foreground)",
            },
          },
          error: {
            iconTheme: {
              primary: "var(--destructive)",
              secondary: "var(--destructive-foreground)",
            },
          },
        }}
      />
    </AppErrorBoundary>
  )
}

export default App
