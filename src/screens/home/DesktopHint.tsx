import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./Home.module.css";

const KEY = "desktop-hint-seen";

/**
 * Phones only, once per visit: an iOS-style alert suggesting a bigger screen,
 * with the option to carry on here or copy the link to open later.
 */
export function DesktopHint() {
  const [open, setOpen] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [copied, setCopied] = useState(false);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      // Private mode: it just shows again next time.
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className={styles.iosAlertBackdrop}>
      <div className={styles.iosAlert} role="alertdialog" aria-modal="true" aria-labelledby="dh-title" aria-describedby="dh-body">
        <div className={styles.iosAlertText}>
          <h2 id="dh-title">Best on a bigger screen</h2>
          <p id="dh-body">This portfolio is full of little things to play with, and they shine on a laptop or desktop. You can still look around here.</p>
        </div>
        <button
          type="button"
          className={styles.iosAlertButton}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.origin);
              setCopied(true);
              setTimeout(close, 900);
            } catch {
              close();
            }
          }}
        >
          {copied ? "Link copied ✓" : "Copy link for later"}
        </button>
        <button type="button" className={styles.iosAlertButton} data-strong="true" onClick={close} autoFocus>
          Continue on phone
        </button>
      </div>
    </div>,
    document.body,
  );
}
