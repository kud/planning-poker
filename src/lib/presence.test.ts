import { describe, expect, it } from "vitest"
import type { PresenceEvent } from "@/hooks/use-party-room"
import { summarisePresence } from "./presence"

const event = (
  id: number,
  clientId: string,
  kind: PresenceEvent["event"] = "join",
): PresenceEvent => ({
  id,
  clientId,
  event: kind,
  name: clientId,
  avatar: clientId,
})

describe("summarisePresence", () => {
  it("says nothing without events", () => {
    expect(summarisePresence([])).toBeNull()
  })

  it("names a lone arrival", () => {
    expect(summarisePresence([event(1, "Alice")])).toMatchObject({
      title: "Alice",
      detail: "joined the room",
    })
  })

  it("collapses several arrivals into a count", () => {
    expect(
      summarisePresence([event(1, "Alice"), event(2, "Bob")]),
    ).toMatchObject({ title: "2 people joined" })
  })

  it("counts a reconnect once", () => {
    expect(
      summarisePresence([event(1, "Alice", "leave"), event(2, "Alice")]),
    ).toMatchObject({ title: "Alice", detail: "joined the room" })
  })

  it("reports arrivals and departures together", () => {
    expect(
      summarisePresence([event(1, "Alice"), event(2, "Bob", "leave")]),
    ).toMatchObject({ title: "1 person joined", detail: "1 left" })
  })
})
