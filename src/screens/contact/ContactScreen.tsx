import { useState, type FormEvent } from "react";
import { CONTACT } from "../../config";
import { notesEnabled, sendNote } from "./sendNote";
import styles from "./ContactScreen.module.css";

const A = import.meta.env.BASE_URL + "assets/screen-01/";
const GRASS = import.meta.env.BASE_URL + "assets/world/grass-tile";
const img = (n: string) => `image-set(url("${A}${n}@1x.webp") 1x, url("${A}${n}@2x.webp") 2x)`;

type Status = "idle" | "sending" | "sent" | "error";

/**
 * S03 — Contact: social links + one "Send a note to me" postcard.
 * PROVISIONAL layout and styling (Ayushi will replace with her Figma design).
 */
export function ContactScreen() {
  const [status, setStatus] = useState<Status>("idle");
  const [name, setName] = useState("");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("website")) return; // honeypot: bots fill hidden fields
    setStatus("sending");
    try {
      await sendNote({
        name: String(f.get("name") ?? ""),
        email: String(f.get("email") ?? ""),
        message: String(f.get("message") ?? ""),
      });
      setName(String(f.get("name") ?? "").trim());
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const links = [
    { label: "LinkedIn", href: CONTACT.linkedin, icon: "in" },
    { label: "Email", href: `mailto:${CONTACT.email}`, icon: "@", text: CONTACT.email },
    ...(CONTACT.behance ? [{ label: "Behance", href: CONTACT.behance, icon: "Bē" }] : []),
  ];

  return (
    <section className={styles.screen} aria-labelledby="contact-title" style={{ backgroundImage: `image-set(url("${GRASS}@1x.webp") 1x, url("${GRASS}@2x.webp") 2x)` }}>
      <h2 id="contact-title" className={styles.title}>say hello</h2>

      <div className={styles.layout}>
        <ul className={styles.links} aria-label="Find me elsewhere">
          {links.map((l, i) => (
            <li key={l.label} style={{ ["--r" as string]: `${[-4, 3, -2][i % 3]}deg` }}>
              <a className={styles.stamp} href={l.href} target={l.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">
                <span className={styles.stampIcon} aria-hidden="true">{l.icon}</span>
                <span className={styles.stampLabel}>{l.label}</span>
                {l.text && <span className={styles.stampText}>{l.text}</span>}
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.card} style={{ backgroundImage: img("postcard-pattern") }}>
          <div className={styles.paper} style={{ backgroundImage: img("postcard-paper") }}>
            {status === "sent" ? (
              <div className={styles.thanks} role="status">
                <p className={styles.hand}>thank you{name ? `, ${name}` : ""}!</p>
                <p>Your note is on its way to me. I'll write back soon.</p>
                <button type="button" className={styles.linkButton} onClick={() => setStatus("idle")}>
                  Send another note
                </button>
              </div>
            ) : notesEnabled() ? (
              <form className={styles.form} onSubmit={onSubmit}>
                <p className={styles.hand}>send a note to me</p>
                <label className={styles.field}>
                  <span>Your name *</span>
                  <input name="name" required maxLength={100} autoComplete="name" />
                </label>
                <label className={styles.field}>
                  <span>Your email *</span>
                  <input name="email" type="email" required maxLength={200} autoComplete="email" />
                </label>
                <label className={`${styles.field} ${styles.grow}`}>
                  <span>Note *</span>
                  <textarea name="message" required maxLength={2000} rows={4} />
                </label>
                {/* Hidden from people; catches spam bots. */}
                <input className={styles.honeypot} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <div className={styles.actions}>
                  {status === "error" && (
                    <span className={styles.error} role="alert">
                      Couldn't send. Please try again, or email me at {CONTACT.email}.
                    </span>
                  )}
                  <button className={styles.send} disabled={status === "sending"}>
                    {status === "sending" ? "Sending…" : "Send it ✉"}
                  </button>
                </div>
              </form>
            ) : (
              <div className={styles.thanks}>
                <p className={styles.hand}>send a note to me</p>
                <p>
                  Write to me at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
