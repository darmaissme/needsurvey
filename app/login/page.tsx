import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-[420px] flex-col justify-center px-5 py-16 sm:py-24">
      <div className="rounded-md border border-[#E4E4E7] bg-white p-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0F5C6E]">
          Akses Internal
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
          Masuk Admin NeedSurvey
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
          Halaman ini khusus tim pengelola survey. Responden tidak memerlukan
          login dan dapat langsung membuka tautan survey yang dibagikan.
        </p>

        <div className="mt-6 border-t border-[#E4E4E7] pt-6">
          <Suspense
            fallback={
              <div className="h-44 animate-pulse rounded-sm bg-[#F4F4F2]" />
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
