import type { PresenceEvent } from "@/hooks/use-party-room"

export type PresenceSummary = {
  latest: PresenceEvent
  title: string
  detail: string
}

const people = (count: number) => (count === 1 ? "1 person" : `${count} people`)

// Folds the live events into one line. Only each client's latest event counts,
// so a reconnect (leave, then join) reads as a single arrival.
export const summarisePresence = (
  events: PresenceEvent[],
): PresenceSummary | null => {
  const current = [
    ...new Map(events.map((event) => [event.clientId, event])).values(),
  ].sort((a, b) => a.id - b.id)
  if (current.length === 0) return null

  const joins = current.filter((event) => event.event === "join")
  const leaves = current.length - joins.length
  const latest = joins.at(-1) ?? current[current.length - 1]

  if (current.length === 1)
    return {
      latest,
      title: latest.name,
      detail: latest.event === "join" ? "joined the room" : "left the room",
    }
  if (leaves === 0)
    return {
      latest,
      title: `${people(joins.length)} joined`,
      detail: "the room",
    }
  if (joins.length === 0)
    return { latest, title: `${people(leaves)} left`, detail: "the room" }
  return {
    latest,
    title: `${people(joins.length)} joined`,
    detail: `${leaves} left`,
  }
}
