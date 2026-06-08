import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import toast from "react-hot-toast"
import { useForm } from "react-hook-form"
import { useLocation, useNavigate } from "react-router-dom"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/features/auth/use-auth"
import { AuthLayout } from "@/layouts/auth-layout"

type LocationState = {
  from?: {
    pathname?: string
  }
}

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Username or email is required.").max(254),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<LoginFormValues>({
    defaultValues: {
      identifier: "",
      password: "",
    },
    resolver: zodResolver(loginSchema),
  })

  const redirectTo = (location.state as LocationState | null)?.from?.pathname ?? "/dashboard"

  async function onSubmit(values: LoginFormValues) {
    try {
      await login(values)
      toast.success("Login successful. Redirecting to dashboard.")
      navigate(redirectTo, { replace: true })
    } catch (loginError) {
      toast.error(loginError instanceof Error ? loginError.message : "Unable to sign in.")
    }
  }

  return (
    <AuthLayout>
      <div className="mb-9">
        <h2 className="text-[34px] font-bold leading-tight tracking-[-0.04em] text-foreground">
          Welcome Back!
        </h2>
        <p className="mt-2.5 text-[14px] leading-5 text-muted-foreground">
          Sign in to continue monitoring your field operations workspace.
        </p>
      </div>

      <form className="grid gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-2.5">
          <Label htmlFor="identifier" className="sr-only">
            Username or email
          </Label>
          <Input
            id="identifier"
            autoComplete="username"
            placeholder="Username or email"
            aria-invalid={Boolean(errors.identifier)}
            aria-describedby={errors.identifier ? "identifier-error" : undefined}
            className="h-12 rounded-none border-x-0 border-t-0 bg-transparent px-0 text-[15px] shadow-none focus-visible:ring-0"
            {...register("identifier")}
          />
          {errors.identifier ? (
            <p id="identifier-error" className="text-[13px] leading-5 text-destructive">
              {errors.identifier.message}
            </p>
          ) : null}
        </div>
        <div className="grid gap-2.5">
          <Label htmlFor="password" className="sr-only">
            Password
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            className="h-12 rounded-none border-x-0 border-t-0 bg-transparent px-0 text-[15px] shadow-none focus-visible:ring-0"
            {...register("password")}
          />
          {errors.password ? (
            <p id="password-error" className="text-[13px] leading-5 text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>
        <Button
          type="submit"
          className="mt-1.5 h-12 w-full rounded-xl bg-brand-action text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(20,20,20,0.12)] hover:bg-brand-action-hover"
          disabled={isSubmitting}
        >
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Login Now
        </Button>
      </form>
    </AuthLayout>
  )
}
