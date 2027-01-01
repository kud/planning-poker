import type { Message, RoomState } from "./types"

// What the server says about this socket's place in the room before (or
// instead of) the room state: waiting on the host, denied, or turned away.
export type RoomGate = "pending" | "denied" | "room-full" | null

export type Seat = {
  selfId: string | null
  gate: RoomGate
  // Whether the server behind the current socket has sent `welcome`.
  welcomed: boolean
}

export const INITIAL_SEAT: Seat = { selfId: null, gate: null, welcomed: false }

// A worker that predates `welcome` seats this client under its legacy public
// id and signals the approval queue through the room state alone.
const legacyGate = (state: RoomState, selfId: string): RoomGate => {
  if (state.participants[selfId]) return null
  if (state.pending?.[selfId]) return "pending"
  return state.requireApproval ? "denied" : null
}

// Returns the same object when the frame changes nothing.
export const nextSeat = (
  seat: Seat,
  msg: Message,
  legacyClientId: string,
): Seat => {
  if (msg.type === "welcome")
    return { ...seat, selfId: msg.clientId, welcomed: true }
  if (msg.type === "waiting") return { ...seat, gate: msg.status }
  if (msg.type === "rejected") return { ...seat, gate: "room-full" }
  if (msg.type !== "state") return seat

  const selfId = seat.welcomed ? seat.selfId : legacyClientId
  const gate = seat.welcomed ? null : legacyGate(msg.state, legacyClientId)
  if (selfId === seat.selfId && gate === seat.gate) return seat
  return { ...seat, selfId, gate }
}

// The next socket may reach a different version of the worker.
export const socketClosed = (seat: Seat): Seat =>
  seat.welcomed ? { ...seat, welcomed: false } : seat
