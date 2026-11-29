import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Overlay.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  reducedMotion: boolean;
  /** Show the round × button. Off when the content has its own Back button. */
  showClose?: boolean;
};

/**
 * Full-screen layer over the table. The table stays visible, blurred, around
 * the content. Closes with the × button, Escape, or a click on the blurred area.
 * Locks page scroll (so the postcard doesn't move) while open.
 */
export function Overlay({ open, onClose, label, children, reducedMotion, showClose = true }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    (closeRef.current ?? dialogRef.current)?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      (returnFocus.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  // Rendered at the end of <body>, above the 3D postcard's layers.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.35, ease: "easeOut" }}
          onClick={(e) => {
            // Clicks on the blurred area (not on the content) close it.
            if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.backdrop) onClose();
          }}
        >
          {showClose && (
          <button ref={closeRef} className={styles.close} onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          )}
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
