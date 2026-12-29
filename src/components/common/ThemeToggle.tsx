import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { Cloud, Moon, Sparkles, SunMedium } from "lucide-react";
import { useTheme } from "@/contexts/theme.context";

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const shouldReduceMotion = useReducedMotion() === true;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`group relative inline-flex h-11 w-[5.25rem] items-center overflow-hidden rounded-full border p-1 shadow-lg backdrop-blur-xl transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        isDark
          ? "border-indigo-100/15 bg-gradient-to-r from-slate-950 via-indigo-950 to-emerald-950 shadow-black/30"
          : "border-amber-500/35 bg-gradient-to-r from-sky-300 via-amber-100 to-orange-200 shadow-amber-900/15"
      }`}
      aria-label={`Switch to ${isDark ? "day" : "night"} mode`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? "day" : "night"} mode`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        <motion.span
          className={`absolute right-3 top-2 ${
            isDark ? "text-emerald-100/70" : "text-sky-700/60"
          }`}
          animate={
            shouldReduceMotion
              ? { opacity: isDark ? 1 : 0.72 }
              : {
                  x: isDark ? 0 : [0, 2, 0],
                  y: isDark ? 0 : [0, -1, 0],
                  opacity: isDark ? 0 : 0.72,
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <Cloud className="h-5 w-5" />
        </motion.span>
        <span
          className={`absolute inset-x-0 bottom-0 h-3 transition-colors duration-500 ${
            isDark ? "bg-emerald-400/10" : "bg-emerald-500/20"
          }`}
        />
        {[
          "left-[1.05rem] top-2",
          "left-[2.1rem] top-[1.15rem]",
          "right-3 top-2",
        ].map((position, index) => (
          <motion.span
            key={position}
            className={`absolute h-1 w-1 rounded-full bg-amber-50 ${
              isDark ? "visible" : "invisible"
            } ${position}`}
            animate={
              shouldReduceMotion
                ? { opacity: isDark ? 0.8 : 0 }
                : { opacity: isDark ? [0.35, 1, 0.35] : 0 }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : {
                    duration: 2.4,
                    repeat: Infinity,
                    delay: index * 0.45,
                    ease: "easeInOut",
                  }
            }
          />
        ))}
      </span>
      <motion.span
        initial={false}
        animate={{ x: isDark ? 40 : 0 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 360, damping: 28 }
        }
        className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border shadow-[0_5px_14px_rgba(15,23,42,0.2)] ${
          isDark
            ? "border-white/70 bg-slate-100 text-slate-800"
            : "border-white/80 bg-white text-amber-500"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, scale: 0.65, rotate: isDark ? 35 : -35 }
            }
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, scale: 0.65, rotate: isDark ? -35 : 35 }
            }
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
          >
            {isDark ? (
              <Moon className="h-5 w-5 fill-slate-700" />
            ) : (
              <SunMedium className="h-5 w-5" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.span>
      <Sparkles
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[0.35rem] right-[0.55rem] z-20 h-2.5 w-2.5 text-amber-100 transition-opacity duration-300 ${
          isDark ? "opacity-80" : "opacity-0"
        }`}
      />
    </button>
  );
};
