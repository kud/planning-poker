import { describe, expect, it } from "vitest"
import type { Message, RoomState } from "./types"
import { INITIAL_SEAT, nextSeat, socketClosed, type Seat } from "./room-seat"

const person = {
  id: "x",
  name: "Juniper",
  avatar: "",
  vote: null,
  isHost: false,
}

const stateFrame = (over: Partial<RoomState> = {}): Message => ({
  type: "state",
  state: {
    participants: {},
    pending: {},
    requireApproval: false,
    ...over,
  } as RoomState,
})

const play = (frames: Message[], from: Seat = INITIAL_SEAT) =>
  frames.reduce((seat, frame) => nextSeat(seat, frame, "legacy"), from)

describe("seat against a worker that sends welcome", () => {
  const welcome: Message = { type: "welcome", clientId: "derived" }

  it("takes its id from the welcome frame", () => {
    const seat = play([welcome, stateFrame()])
    expect(seat).toMatchObject({ selfId: "derived", gate: null })
  })

  it("follows the gate frames and clears the gate once admitted", () => {
    const waiting = play([welcome, { type: "waiting", status: "pending" }])
    expect(waiting.gate).toBe("pending")
    expect(play([stateFrame()], waiting).gate).toBeNull()
    expect(play([{ type: "waiting", status: "denied" }], waiting).gate).toBe(
      "denied",
    )
  })

  it("shows the full room when turned away", () => {
    expect(play([{ type: "rejected", reason: "room-full" }]).gate).toBe(
      "room-full",
    )
  })
})

describe("seat against a worker that predates welcome", () => {
  it("falls back to the legacy id", () => {
    const seat = play([stateFrame({ participants: { legacy: person } })])
    expect(seat).toMatchObject({ selfId: "legacy", gate: null })
  })

  it("reads the approval queue from the room state", () => {
    const pending = play([
      stateFrame({ requireApproval: true, pending: { legacy: person } }),
    ])
    expect(pending.gate).toBe("pending")
    expect(play([stateFrame({ requireApproval: true })], pending).gate).toBe(
      "denied",
    )
  })
})

describe("seat across a worker change", () => {
  it("switches to the derived id when the next socket is welcomed", () => {
    const old = play([stateFrame({ participants: { legacy: person } })])
    const upgraded = play(
      [{ type: "welcome", clientId: "derived" }, stateFrame()],
      socketClosed(old),
    )
    expect(upgraded.selfId).toBe("derived")
  })

  it("returns to the legacy id if the worker is rolled back", () => {
    const current = play([{ type: "welcome", clientId: "derived" }])
    const rolledBack = play([stateFrame()], socketClosed(current))
    expect(rolledBack.selfId).toBe("legacy")
  })
})
