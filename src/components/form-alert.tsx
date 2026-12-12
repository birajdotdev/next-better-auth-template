import { CircleAlertIcon } from "lucide-react";

import { Callout, CalloutDescription } from "@/components/callout";

// Defined outside the component so the ref stays the same between renders, and
// this runs only when the alert appears.
function scrollIntoView(element: HTMLDivElement | null) {
  element?.scrollIntoView({ block: "nearest" });
}

/** An error about the whole form, such as one returned by the server. */
export function FormAlert({ message }: { message: string }) {
  return (
    <Callout ref={scrollIntoView} variant="destructive" className="scroll-my-4">
      <CircleAlertIcon />
      <CalloutDescription>{message}</CalloutDescription>
    </Callout>
  );
}
