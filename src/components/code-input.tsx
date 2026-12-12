"use client";

import { cn } from "@/lib/utils";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";

/**
 * A 6-digit code, from an authenticator app or an email, shown as two groups
 * of three slots. Pasting "123 456" or "123-456" fills every slot, and phones
 * offer a code from a message they just received.
 */
export function CodeInput({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof InputOTP>,
  "children" | "maxLength" | "pattern"
>) {
  return (
    <InputOTP
      maxLength={6}
      pattern="digits"
      autoComplete="one-time-code"
      textAlign="center"
      className={cn("justify-center", className)}
      {...props}
    >
      <Slots indexes={[0, 1, 2]} />
      <InputOTPSeparator />
      <Slots indexes={[3, 4, 5]} />
    </InputOTP>
  );
}

function Slots({ indexes }: { indexes: number[] }) {
  return (
    <InputOTPGroup>
      {indexes.map((index) => (
        <InputOTPSlot
          key={index}
          index={index}
          className="size-10 text-base font-medium sm:size-11 sm:text-lg"
        />
      ))}
    </InputOTPGroup>
  );
}
