"use client";

import { motion, type HTMLMotionProps, type Variants } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils/cn";

interface FadeInProps extends HTMLMotionProps<"div"> {
  delay?: number;
  duration?: number;
  y?: number;
  once?: boolean;
  amount?: number;
  mode?: "standalone" | "child";
}

export function FadeIn({
  children,
  className,
  delay = 0,
  duration = 0.55,
  y = 24,
  once = true,
  amount = 0.25,
  mode = "standalone",
  transition,
  ...props
}: FadeInProps) {
  const prefersReducedMotion = useReducedMotion();

  const variants: Variants = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : y,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  const motionTransition = prefersReducedMotion
    ? { duration: 0 }
    : {
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1] as const,
      };

  if (mode === "child") {
    return (
      <motion.div
        className={cn(className)}
        variants={variants}
        transition={{ ...motionTransition, ...transition }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={cn(className)}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      transition={{ ...motionTransition, ...transition }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
