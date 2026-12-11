import { CircleAlertIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"

// Defined outside the component so the ref stays the same between renders, and
// this runs only when the alert appears.
function scrollIntoView(element: HTMLDivElement | null) {
  element?.scrollIntoView({ block: "nearest" })
}

/** An error about the whole form, such as one returned by the server. */
export function FormAlert({ message }: { message: string }) {
  return (
    <Alert ref={scrollIntoView} variant="destructive" className="scroll-my-4">
      <CircleAlertIcon />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
