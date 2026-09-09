"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { motion, MotionConfig, useInView } from "framer-motion";
import {
  containerVariantsSlow,
  itemVariants,
  sectionVariants,
} from "@/src/utils/animations/variants";

export default function FinalCta() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        id="contact"
        ref={ref}
        className="relative py-24 lg:py-28 overflow-hidden bg-linear-to-br from-[#0f2a1a] via-primary-dark to-[#0f2a1a]"
        variants={sectionVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        {/* Decorative glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute -top-40 left-1/4 w-96 h-96 bg-primary-glow/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 right-1/4 w-120 h-120 bg-primary-bright/15 rounded-full blur-3xl" />
        </div>
        {/* Faint grid texture for depth */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
          aria-hidden="true"
        />

        <motion.div
          className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
          variants={containerVariantsSlow}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          <motion.h2
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white leading-tight tracking-tight"
            variants={itemVariants}
          >
            Ready to turn your outreach
            <br className="hidden sm:block" /> into a movement?
          </motion.h2>

          <motion.p
            className="mt-5 text-base lg:text-lg text-white/70 max-w-xl mx-auto leading-relaxed"
            variants={itemVariants}
          >
            Join the evangelists and churches already tracking every contact
            from first hello to Sunday service. Free to start, no card required.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3"
            variants={itemVariants}
          >
            <Link
              href="/auth/signup"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-primary-dark font-semibold rounded-xl
                         hover:bg-white/90 hover:shadow-2xl hover:shadow-black/20 hover:scale-[1.03]
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white
                         focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark
                         transition-all duration-200"
            >
              Sign up free
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white/10 backdrop-blur-md border border-white/25 text-white font-semibold rounded-xl
                         hover:bg-white/20 hover:border-white/40 hover:scale-[1.03]
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white
                         focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark
                         transition-all duration-200"
            >
              Sign in
            </Link>
          </motion.div>
        </motion.div>
      </motion.section>
    </MotionConfig>
  );
}
