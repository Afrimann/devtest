"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, animate } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { useSubscribePublicEvent, usePublicEventSubscription } from "@/lib/hooks/useEvents";
import {
  getOrCreateEventSubscriberId,
  readLocalRsvp,
  writeLocalRsvp,
} from "@/lib/utils/event-subscriber";

const HOLD_MS = 700;
const MAX_VISIBLE_SEATS = 11;

function seatOffsets(count: number): number[] {
  const n = Math.max(1, count);
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return -40 + t * 80;
  });
}

function GatheringVisual({
  others,
  going,
  holdProgress,
  pending,
}: {
  others: number;
  going: boolean;
  holdProgress: number;
  pending: boolean;
}) {
  const otherCount = Math.min(Math.max(others, 0), MAX_VISIBLE_SEATS);
  const visibleSlots = Math.max(otherCount, 3);
  const offsets = seatOffsets(visibleSlots);

  return (
    <div className="relative mx-auto h-40 w-full max-w-sm select-none" aria-hidden>
      <div
        className="absolute left-1/2 bottom-4 h-10 w-56 -translate-x-1/2 rounded-[100%] opacity-70"
        style={{
          background: "radial-gradient(ellipse, var(--color-success-muted) 0%, transparent 70%)",
        }}
      />

      {offsets.map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x = Math.sin(rad) * 110;
        const y = 22 - Math.cos(rad) * 44;
        const filled = i < otherCount;
        return (
          <motion.div
            key={`seat-${i}`}
            className="absolute left-1/2 top-1/2"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: filled ? 1 : 0.28, scale: 1 }}
            transition={{ delay: i * 0.03, type: "spring", stiffness: 320, damping: 22 }}
            style={{ x: x - 14, y: y - 14 }}
          >
            <div
              className="h-7 w-7 rounded-full border-2 border-white shadow-sm"
              style={{
                backgroundColor: filled
                  ? i % 3 === 0
                    ? "var(--color-primary)"
                    : i % 3 === 1
                      ? "var(--color-primary-bright)"
                      : "#86b89a"
                  : "var(--color-surface-hover)",
              }}
            />
          </motion.div>
        );
      })}

      <div className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2">
        <div className="relative flex h-16 w-16 items-center justify-center">
          {!going && (
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 64 64" width={64} height={64}>
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="3"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 28}`}
                strokeDashoffset={`${2 * Math.PI * 28 * (1 - holdProgress)}`}
              />
            </svg>
          )}

          <AnimatePresence mode="wait">
            {going ? (
              <motion.div
                key="you"
                className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-md"
                initial={{ scale: 0.4, y: 14, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 16 }}
              >
                {pending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Check size={22} strokeWidth={2.75} />
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-primary/45 bg-success-muted"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{
                  scale: holdProgress > 0 ? 1 + holdProgress * 0.08 : [1, 1.05, 1],
                  opacity: 1,
                }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={
                  holdProgress > 0
                    ? { duration: 0.05 }
                    : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                }
              >
                {pending ? (
                  <Loader2 size={18} className="animate-spin text-primary" />
                ) : (
                  <span className="text-lg font-semibold leading-none text-primary">+</span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {!going && holdProgress === 0 && !pending && (
        <motion.p
          className="absolute -bottom-0.5 left-0 right-0 text-center text-sm text-subtle"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        >
          Hold to take your seat
        </motion.p>
      )}
      {going && !pending && (
        <p className="absolute -bottom-0.5 left-0 right-0 text-center text-sm font-medium text-success-text">
          You&apos;re coming
        </p>
      )}
    </div>
  );
}

export default function EventRsvpInteraction({
  eventId,
  subscriberCount,
}: {
  eventId: string;
  subscriberCount?: number;
}) {
  const [subscriberKey, setSubscriberKey] = useState("");
  const [going, setGoing] = useState(false);
  const subscription = usePublicEventSubscription(eventId, subscriberKey || undefined);
  const subscribe = useSubscribePublicEvent(eventId);
  const pending = subscribe.isPending;
  const checking = !!subscriberKey && subscription.isLoading;

  const holdProgress = useMotionValue(0);
  const [progress, setProgress] = useState(0);
  const holdAnim = useRef<ReturnType<typeof animate> | null>(null);
  const completedHold = useRef(false);

  useEffect(() => {
    setSubscriberKey(getOrCreateEventSubscriberId());
  }, [eventId]);

  // Prefer server status; fall back to localStorage while the check loads / if it fails.
  useEffect(() => {
    if (!subscriberKey) return;
    if (subscription.isSuccess) {
      const subscribed = !!subscription.data?.data.subscribed;
      setGoing(subscribed);
      writeLocalRsvp(eventId, subscribed);
      return;
    }
    if (subscription.isError || (!subscription.isFetching && !subscription.data)) {
      setGoing(readLocalRsvp(eventId));
    }
  }, [
    eventId,
    subscriberKey,
    subscription.isSuccess,
    subscription.isError,
    subscription.isFetching,
    subscription.data,
  ]);

  useEffect(() => {
    if (subscribe.isSuccess) setGoing(true);
  }, [subscribe.isSuccess]);

  useEffect(() => holdProgress.on("change", (v) => setProgress(v)), [holdProgress]);

  function startHold() {
    if (!subscriberKey || pending || going || checking) return;
    completedHold.current = false;
    holdAnim.current?.stop();
    holdAnim.current = animate(holdProgress, 1, {
      duration: HOLD_MS / 1000,
      ease: "linear",
      onComplete: () => {
        completedHold.current = true;
        holdProgress.set(0);
        subscribe.mutate(subscriberKey);
      },
    });
  }

  function endHold() {
    if (completedHold.current) return;
    holdAnim.current?.stop();
    holdAnim.current = animate(holdProgress, 0, { duration: 0.18 });
  }

  const count = subscriberCount ?? 0;
  const others = Math.max(0, going ? count - 1 : count);

  return (
    <div className="rounded-2xl bg-white border border-border-card p-5 sm:p-6 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-subtle">
            Will you be there?
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {checking
              ? "Checking your RSVP…"
              : going
                ? "Your seat is saved. See you at the event."
                : "Hold the empty seat to join the gathering."}
          </p>
        </div>
        {/* {typeof subscriberCount === 'number' && (
          <motion.p
            key={count}
            className="shrink-0 text-sm font-semibold text-heading tabular-nums"
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            {count} going
          </motion.p>
        )} */}
      </div>

      {checking ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 size={22} className="animate-spin text-primary" />
        </div>
      ) : going ? (
        <div className="relative rounded-xl pt-3 pb-2" aria-label="You have RSVP'd to this event">
          <GatheringVisual others={others} going holdProgress={0} pending={pending} />
        </div>
      ) : (
        <button
          type="button"
          disabled={pending || !subscriberKey}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            startHold();
          }}
          onPointerUp={endHold}
          onPointerCancel={endHold}
          onLostPointerCapture={endHold}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              startHold();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") endHold();
          }}
          className="relative touch-none rounded-xl pt-3 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60"
          aria-label="Hold to RSVP that you are coming"
        >
          <GatheringVisual
            others={others}
            going={false}
            holdProgress={progress}
            pending={pending}
          />
        </button>
      )}
    </div>
  );
}
