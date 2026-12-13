"use client";

import { motion, type HTMLMotionProps, type Variants } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils/cn";

interface StaggerChildrenProps extends HTMLMotionProps<"div"> {
  delayChildren?: number;
  stagger?: number;
  once?: boolean;
  amount?: number;
}

export function StaggerChildren({
  children,
  className,
  delayChildren = 0.08,
  stagger = 0.12,
  once = true,
  amount = 0.15,
  ...props
}: StaggerChildrenProps) {
  const prefersReducedMotion = useReducedMotion();

  const variants: Variants = {
    hidden: {},
    visible: {
      transition: prefersReducedMotion
        ? { duration: 0 }
        : {
            delayChildren,
            staggerChildren: stagger,
          },
    },
  };

  return (
    <motion.div
      className={cn(className)}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
