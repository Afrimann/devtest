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
      style={{ border: "1px solid #f0f0f0" }}
    >
      {isLoading ? (
        <>
          <div
            className="rounded-xl shrink-0 animate-pulse"
            style={{ width: 40, height: 40, backgroundColor: "#f3f4f6" }}
          />
          <div className="flex flex-col gap-2 flex-1">
            <div
              className="rounded animate-pulse"
              style={{ width: 40, height: 20, backgroundColor: "#f3f4f6" }}
            />
            <div
              className="rounded animate-pulse"
              style={{ width: 72, height: 12, backgroundColor: "#f3f4f6" }}
            />
          </div>
          <div
            className="rounded animate-pulse ml-auto"
            style={{ width: 56, height: 12, backgroundColor: "#f3f4f6" }}
          />
        </>
      ) : (
        <>
          <div
            className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 40, height: 40, backgroundColor: "#e8f5ee" }}
          >
            <Icon size={18} color="#2E9E52" />
          </div>
          <div>
            <p
              className="font-bold text-xl leading-none"
              style={{ color: "#111827" }}
            >
              {value}
            </p>
            <p className="text-xs mt-1" style={{ color: "#9ca3af" }}>
              {label}
            </p>
          </div>
          <p className="ml-auto text-xs font-medium" style={{ color: "#2E9E52" }}>
            {sub}
          </p>
        </>
      )}
    </motion.div>
  );
}
