import { Brand } from "@/components/brand";

// The frame every auth page shares: the brand over a centered column. Each
// page renders only its own card.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <Brand className="self-center" />
        {children}
      </div>
    </div>
  );
}
