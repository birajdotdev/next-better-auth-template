import { BadgeCheckIcon, CircleAlertIcon } from "lucide-react"

import { initials } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

const memberSince = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

export function AccountOverview({
  name,
  email,
  image,
  emailVerified,
  createdAt,
  signInMethods,
  activeSessions,
}: {
  name: string
  email: string
  image: string | null | undefined
  emailVerified: boolean
  createdAt: Date
  signInMethods: number
  activeSessions: number
}) {
  const stats = [
    { label: "Sign-in methods", value: signInMethods },
    { label: "Active sessions", value: activeSessions },
    { label: "Member since", value: memberSince.format(createdAt) },
  ]

  return (
    <Card className="flex-row flex-wrap gap-0 py-0">
      <div className="flex min-w-0 flex-[1_1_20rem] items-center gap-4 p-6">
        <Avatar className="size-16">
          {image && <AvatarImage src={image} alt="" />}
          <AvatarFallback className="text-xl font-semibold">
            {initials(name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-lg font-semibold">{name}</p>
            {emailVerified ? (
              <Badge variant="outline">
                <BadgeCheckIcon data-icon="inline-start" />
                Verified
              </Badge>
            ) : (
              <Badge variant="destructive">
                <CircleAlertIcon data-icon="inline-start" />
                Unverified
              </Badge>
            )}
          </div>
          <p className="truncate text-muted-foreground">{email}</p>
        </div>
      </div>
      <dl className="grid flex-[1_1_26rem] grid-cols-3 border-t sm:border-t-0 sm:border-l">
        {stats.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col justify-center gap-1 px-6 py-5 not-first:border-l"
          >
            <dt className="text-xs font-medium text-muted-foreground">
              {label}
            </dt>
            <dd className="text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
