"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { Announcement } from "@/components/room-view"
import { playAhem } from "@/lib/sounds"

// A poke replayed from another player: same id only fires once.
export type RemotePoke = { id: number; variant?: string } | null

const SMALL_TALK: Announcement[] = [
  {
    emoji: "🎩",
    title: "House rules",
    sub: "Whatever happens at this table stays in the retro.",
  },
  {
    emoji: "🃏",
    title: "Pro tip",
    sub: "A 13 is just a 21 that hasn't met the backend yet.",
  },
  {
    emoji: "🤫",
    title: "Between us",
    sub: "The coffee card never means coffee. It means the meeting ran long.",
  },
  {
    emoji: "♠️",
    title: "I've seen things",
    sub: "Teams estimating in hours. We don't speak of them.",
  },
  {
    emoji: "📐",
    title: "Fibonacci, naturally",
    sub: "Uncertainty grows faster than your sprint does.",
  },
  {
    emoji: "🐈",
    title: "Mind the cat",
    sub: "Judging your velocity. Quietly.",
  },
  {
    emoji: "🎲",
    title: "Fair warning",
    sub: "You can't bluff at planning poker. People still try.",
  },
  {
    emoji: "🤵",
    title: "At your service",
    sub: "Cards shuffled, table clean, opinions ready.",
  },
  {
    emoji: "⏳",
    title: "An observation",
    sub: "The story said 'quick fix'. The story always says that.",
  },
  {
    emoji: "🧠",
    title: "Wisdom",
    sub: "If two engineers agree instantly, one of them didn't read the ticket.",
  },
  {
    emoji: "🍝",
    title: "Tonight's special",
    sub: "Spaghetti. It's always spaghetti under there.",
  },
  {
    emoji: "📞",
    title: "Reminder",
    sub: "'It works on my machine' is not a valid estimate.",
  },
  {
    emoji: "🔮",
    title: "I foresee",
    sub: "This 3-pointer becoming an 8 by Thursday.",
  },
  {
    emoji: "🫠",
    title: "Gentle truth",
    sub: "The definition of done was a group hallucination.",
  },
  {
    emoji: "🦗",
    title: "...",
    sub: "That's the sound of the silence after 'any questions?'",
  },
  {
    emoji: "💼",
    title: "Career advice",
    sub: "Estimate in the morning. Regret in the afternoon.",
  },
  {
    emoji: "🪤",
    title: "Careful",
    sub: "'While we're in there...' has ended more sprints than any bug.",
  },
  {
    emoji: "🧾",
    title: "The fine print",
    sub: "Story points are imaginary. The deadline is not.",
  },
  {
    emoji: "🛟",
    title: "House policy",
    sub: "We don't say 'just'. 'Just' is how the 1 becomes a 5.",
  },
  {
    emoji: "🐘",
    title: "Re: the room",
    sub: "Yes, everyone's also thinking about the legacy migration.",
  },
  {
    emoji: "☕",
    title: "Barista's note",
    sub: "Decaf at standup. We've all seen what the other kind does.",
  },
  {
    emoji: "🎰",
    title: "Odds update",
    sub: "House says someone re-opens this ticket within a fortnight.",
  },
  {
    emoji: "🧶",
    title: "Untangling",
    sub: "'It's just a config change' — famous last words, framed on my wall.",
  },
]

const PIXEL = 6

const SKIN = "#e8b88a"
const HAIR = "#3f2d23"
const TUX = "#1b2030"
const TUX_DARK = "#12161f"
const SHIRT = "#f8fafc"
const TIE = "#b91c1c"
const EYE = "#1c1917"
const SHOE = "#0a0c12"

const DEALER_PIXELS: Array<[number, number, number, number, string]> = [
  [4, 0, 5, 1, HAIR],
  [3, 1, 7, 1, HAIR],
  [3, 2, 1, 2, HAIR],
  [9, 2, 1, 2, HAIR],
  [4, 2, 5, 3, SKIN],
  [5, 3, 1, 1, EYE],
  [7, 3, 1, 1, EYE],
  [5, 5, 3, 1, SKIN],
  [3, 6, 7, 1, TUX],
  [6, 6, 1, 1, SHIRT],
  [2, 7, 9, 1, TUX],
  [5, 7, 3, 1, SHIRT],
  [6, 7, 1, 1, TIE],
  [2, 8, 2, 4, TUX],
  [9, 8, 2, 4, TUX],
  [4, 8, 5, 4, TUX],
  [6, 8, 1, 3, SHIRT],
  [4, 9, 1, 2, TUX_DARK],
  [8, 9, 1, 2, TUX_DARK],
  [2, 12, 1, 1, SKIN],
  [10, 12, 1, 1, SKIN],
  [4, 12, 5, 2, TUX],
  [4, 14, 2, 4, TUX_DARK],
  [7, 14, 2, 4, TUX_DARK],
  [3, 18, 3, 1, SHOE],
  [7, 18, 3, 1, SHOE],
]

export const DealerSprite = () => (
  <svg
    width={13 * PIXEL}
    height={19 * PIXEL}
    viewBox="0 0 13 19"
    shapeRendering="crispEdges"
    aria-hidden
  >
    {DEALER_PIXELS.map(([x, y, w, h, fill], i) => (
      <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
    ))}
  </svg>
)

export const PixelDealer = ({
  announcement,
  onPoke,
  remotePoke,
}: {
  announcement: Announcement | null
  onPoke?: (variant?: string) => void
  remotePoke?: RemotePoke
}) => (
  <PixelDealerInner
    announcement={announcement}
    onPoke={onPoke}
    remotePoke={remotePoke}
  />
)

const PixelDealerInner = ({
  announcement,
  onPoke,
  remotePoke,
}: {
  announcement: Announcement | null
  onPoke?: (variant?: string) => void
  remotePoke?: RemotePoke
}) => {
  const [chat, setChat] = useState<Announcement | null>(null)
  const lastQuip = useRef(-1)
  const chatTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Show a specific quip (so a remote poke makes everyone hear the same line).
  const quipAt = (index: number) => {
    playAhem()
    lastQuip.current = index
    setChat(SMALL_TALK[index])
    if (chatTimer.current) clearTimeout(chatTimer.current)
    chatTimer.current = setTimeout(() => setChat(null), 3500)
  }

  const speak = () => {
    let index = Math.floor(Math.random() * SMALL_TALK.length)
    if (index === lastQuip.current) index = (index + 1) % SMALL_TALK.length
    quipAt(index)
    onPoke?.(String(index))
  }

  // Replay a poke from another player: same quip, no re-broadcast.
  const lastRemote = useRef(0)
  useEffect(() => {
    if (!remotePoke || remotePoke.id === lastRemote.current) return
    lastRemote.current = remotePoke.id
    const index = Number(remotePoke.variant)
    quipAt(Number.isInteger(index) && SMALL_TALK[index] ? index : 0)
  }, [remotePoke])

  const bubble = announcement ?? chat

  // The bubble sits under the seats and cards (see SEAT_LAYER in room-view).
  // Where the margin beside the table is wide enough it opens outward, away
  // from the felt; otherwise it opens upward, narrow enough to stop short of the card ring.

  return (
    <div className="absolute -left-[19%] -bottom-[4%] z-10 flex flex-col items-start pointer-events-none">
      <AnimatePresence mode="wait">
        {bubble && (
          <motion.div
            key={bubble.title}
            initial={{ opacity: 0, y: 10, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 340, damping: 24 }}
            className="absolute bottom-full left-0 mb-10 w-44 min-[1280px]:mb-3 min-[1280px]:left-auto min-[1280px]:right-0 min-[1280px]:w-64"
          >
            <div className="rounded-2xl border border-yellow-500/40 bg-[#10131f]/95 backdrop-blur-md px-4 py-3 shadow-[0_10px_32px_rgba(0,0,0,0.5),0_0_18px_rgba(234,179,8,0.18)]">
              <div className="flex items-start gap-3">
                <span className="text-2xl leading-none">{bubble.emoji}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-yellow-100 leading-snug">
                    {bubble.title}
                  </p>
                  <p className="text-xs text-yellow-200/70 italic leading-snug mt-1">
                    {bubble.sub}
                  </p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-1 left-7 min-[1280px]:left-auto min-[1280px]:right-7 w-2.5 h-2.5 rotate-45 border-b border-r border-yellow-500/40 bg-[#10131f]" />
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        data-prop="dealer"
        onClick={speak}
        className="pointer-events-auto cursor-pointer"
        animate={
          bubble
            ? { rotate: [0, 7, 7, 0], y: 0 }
            : { y: [0, -1.5, 0], rotate: 0 }
        }
        transition={
          bubble
            ? { duration: 1.1, times: [0, 0.25, 0.7, 1], ease: "easeInOut" }
            : { duration: 3, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ transformOrigin: "bottom center" }}
      >
        <DealerSprite />
      </motion.div>
    </div>
  )
}
