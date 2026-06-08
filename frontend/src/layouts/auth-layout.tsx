import { type ReactNode } from "react"
import brandMarkUrl from "@/assets/login-brand-mark.svg"
import panelPatternUrl from "@/assets/login-panel-pattern.svg"

type AuthLayoutProps = {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-background text-foreground lg:grid-cols-[57%_43%]">
      <section className="relative hidden overflow-hidden bg-brand-panel px-14 py-12 text-white lg:flex lg:flex-col xl:px-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_10%,rgba(255,255,255,0.16),transparent_24%),linear-gradient(145deg,rgba(255,255,255,0.08),transparent_42%)]" />
        <img
          src={panelPatternUrl}
          alt=""
          className="pointer-events-none absolute -right-36 top-0 h-[760px] w-[760px] select-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[520px] pt-2">
          <img src={brandMarkUrl} alt="Employee" className="mb-10 size-[68px]" />
          <h1 className="max-w-md text-[64px] font-semibold leading-[0.98] tracking-[-0.045em] xl:text-[68px]">
            Hello
            <br />
            Sales Team.
          </h1>
          <p className="mt-7 max-w-[430px] text-[15px] leading-6 text-white/80">
            Manage field sales attendance, location monitoring, and team visibility from one secure workspace.
          </p>
        </div>

        <p className="relative z-10 mt-auto text-[13px] text-white/48">
          © 2026 Employee. All rights reserved.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-10 lg:px-12 xl:px-16">
        <div className="w-full max-w-[390px]">{children}</div>
      </section>
    </main>
  )
}
