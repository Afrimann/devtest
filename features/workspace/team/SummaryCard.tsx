import { motion } from "framer-motion";

const fadeSlideUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function SummaryCard({
  icon: Icon,
  label,
  value,
  sub,
  index,
  isLoading = false,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  sub: string;
  index: number;
  isLoading?: boolean;
}) {
  return (
    <motion.div
      variants={fadeSlideUp}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
      className="bg-white rounded-2xl px-5 py-4 flex items-center gap-4"
      style={{ border: "1px solid var(--color-border-card)" }}
    >
      {isLoading ? (
        <>
          <div
            className="rounded-xl shrink-0 animate-pulse"
            style={{ width: 40, height: 40, backgroundColor: "var(--color-surface-hover)" }}
          />
          <div className="flex flex-col gap-2 flex-1">
            <div
              className="rounded animate-pulse"
              style={{ width: 40, height: 20, backgroundColor: "var(--color-surface-hover)" }}
            />
            <div
              className="rounded animate-pulse"
              style={{ width: 72, height: 12, backgroundColor: "var(--color-surface-hover)" }}
            />
          </div>
          <div
            className="rounded animate-pulse ml-auto"
            style={{ width: 56, height: 12, backgroundColor: "var(--color-surface-hover)" }}
          />
        </>
      ) : (
        <>
          <div
            className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 40, height: 40, backgroundColor: "var(--color-success-muted)" }}
          >
            <Icon size={18} className="text-primary-bright" />
          </div>
          <div>
            <p
              className="font-bold text-xl leading-none"
              style={{ color: "var(--color-heading)" }}
            >
              {value}
            </p>
            <p className="text-sm mt-1" style={{ color: "var(--color-subtle)" }}>
              {label}
            </p>
          </div>
          <p className="ml-auto text-sm font-medium" style={{ color: "var(--color-primary-bright)" }}>
            {sub}
          </p>
        </>
      )}
    </motion.div>
  );
}
