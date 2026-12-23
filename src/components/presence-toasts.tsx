"use client"

import { useEffect } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import type { PresenceEvent } from "@/hooks/use-party-room"
import { avatarUrl } from "@/lib/avatar"
import { summarisePresence, type PresenceSummary } from "@/lib/presence"

const welcomeConfetti = () => {
  import("canvas-confetti").then(({ default: confetti }) => {
    confetti({
      particleCount: 50,
      spread: 55,
      startVelocity: 28,
      origin: { x: 0.04, y: 0.92 },
      angle: 65,
      colors: ["#34d399", "#6ee7b7", "#a78bfa", "#fbbf24"],
    })
  })
}

type Theme = "dark" | "light"

const TOAST_STYLES = {
  dark: {
    join: "border-emerald-400/40 bg-[#0d1117]/90 text-emerald-50 shadow-[0_0_28px_rgba(16,185,129,0.28)]",
    leave:
      "border-white/10 bg-[#0d1117]/90 text-slate-300 shadow-[0_8px_24px_rgba(0,0,0,0.45)]",
    sub: { join: "text-emerald-300/70", leave: "text-slate-500" },
  },
  light: {
    join: "border-emerald-500/40 bg-white/95 text-emerald-900 shadow-[0_0_28px_rgba(16,185,129,0.22)]",
    leave:
      "border-slate-200 bg-white/95 text-slate-600 shadow-[0_8px_24px_rgba(15,23,42,0.12)]",
    sub: { join: "text-emerald-600/70", leave: "text-slate-400" },
  },
}

const PresenceToast = ({
  summary,
  theme,
}: {
  summary: PresenceSummary
  theme: Theme
}) => {
  const { latest: presence, title, detail } = summary
  const isJoin = presence.event === "join"
  const styles = TOAST_STYLES[theme]
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (isJoin && !reduceMotion) welcomeConfetti()
  }, [isJoin, reduceMotion])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -32, scale: 0.85 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -24, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className={`relative flex items-center gap-2.5 rounded-full border-2 px-3 py-2 backdrop-blur-md ${
        isJoin ? styles.join : styles.leave
      }`}
    >
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl(presence.avatar || presence.name)}
          alt={presence.name}
          className="w-8 h-8 rounded-lg"
        />
        {isJoin && (
          <motion.span
            className="absolute inset-0 rounded-lg ring-2 ring-emerald-400/70"
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.6 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        )}
      </div>

      <div className="flex flex-col leading-tight pr-1">
        <span className="text-sm font-semibold max-w-40 truncate">
          {title}
        </span>
        <span className={`text-[11px] ${styles.sub[presence.event]}`}>
          {detail}
        </span>
      </div>

      <motion.span
        className="text-lg"
        initial={{ scale: 0, rotate: isJoin ? -30 : 0 }}
        animate={
          isJoin
            ? { scale: [0, 1.3, 1], rotate: [-30, 12, 0] }
            : { scale: 1, rotate: [0, 18, -8, 12, 0] }
        }
        transition={{ duration: isJoin ? 0.6 : 0.9, ease: "easeOut" }}
      >
        {isJoin ? "✨" : "👋"}
      </motion.span>
    </motion.div>
  )
}

// One pill however many people arrive: a stack would climb over the seats. It
// sits over the header on mobile and beside the hand on desktop.
export const PresenceToasts = ({
  events,
  theme,
}: {
  events: PresenceEvent[]
  theme: Theme
}) => {
  const summary = summarisePresence(events)
  return (
    <div className="fixed inset-x-0 top-3 z-50 flex justify-center pointer-events-none md:inset-x-auto md:top-auto md:bottom-6 md:left-4">
      <AnimatePresence initial={false}>
        {summary && (
          <PresenceToast key="presence" summary={summary} theme={theme} />
        )}
      </AnimatePresence>
    </div>
  )
}
