import { useRef, useState, type FormEvent } from "react";
import { sendNote } from "../contact/sendNote";
import styles from "./Home.module.css";

type Oval = { cx: number; cy: number; rx: number; ry: number; rotate: number; textRotate: number };

/** Chalk text: typed characters fade in like chalk on the board; the real field sits on top. */
function ChalkField({
  multiline,
  value,
  onChange,
  className,
  ...rest
}: {
  multiline?: boolean;
  value: string;
  onChange: (v: string) => void;
  className: string;
  name: string;
  placeholder: string;
  "aria-label": string;
  maxLength: number;
  required?: boolean;
  type?: string;
  autoComplete?: string;
}) {
  const mirrorRef = useRef<HTMLDivElement>(null);
  const sync = (el: HTMLInputElement | HTMLTextAreaElement) => {
    if (mirrorRef.current) {
      mirrorRef.current.scrollTop = el.scrollTop;
      mirrorRef.current.scrollLeft = el.scrollLeft;
    }
  };
  const common = {
    ...rest,
    value,
    className: styles.chalkInput,
    spellCheck: false,
    onScroll: (e: React.UIEvent<HTMLInputElement | HTMLTextAreaElement>) => sync(e.currentTarget),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange(e.target.value);
      requestAnimationFrame(() => sync(e.target));
    },
  };
  return (
    <div className={`${styles.chalkField} ${className}`} data-multiline={multiline ? "true" : "false"}>
      <div ref={mirrorRef} className={styles.chalkMirror} aria-hidden="true">
        {value
          ? [...value].map((ch, i) => (
              <span key={i} className={styles.chalkChar}>
                {ch}
              </span>
            ))
          : <span className={styles.chalkPlaceholder}>{rest.placeholder}</span>}
      </div>
      {multiline ? <textarea {...common} placeholder="" /> : <input {...common} placeholder="" />}
    </div>
  );
}

type State = "idle" | "sending" | "sent" | "error";

/**
 * "Leave a Note here :)" — write on the wooden chalkboard: the note, then sign
 * with a name (needed) and an email (optional). Send sits on the grass below.
 * Everything on the board is turned to line up with the oval.
 */
export function ChalkNote({ oval, send, scale = 1 }: { oval: Oval; send: { cx: number; cy: number; w: number; h: number }; scale?: number }) {
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<State>("idle");
  const [sentTo, setSentTo] = useState("");
  const ready = message.trim() !== "" && name.trim() !== "" && state !== "sending";

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!ready) return;
    if (trap) return; // bots fill the hidden field
    setState("sending");
    try {
      await sendNote({ name, email, message });
      setSentTo(name.trim());
      setState("sent");
      setMessage("");
      setName("");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  const W = oval.rx * 2;
  const H = oval.ry * 2;
  // The writing is turned to textRotate; the oval itself sits at `rotate`, so inside
  // the writing's frame it is tilted by the difference. The title follows the
  // top of that tilted oval, just inside the wood.
  const tilt = oval.rotate - oval.textRotate;
  const t = (tilt * Math.PI) / 180;
  const a = oval.rx - 32, b = oval.ry - 32;
  const pt = (deg: number) => {
    const u = (deg * Math.PI) / 180;
    const x = a * Math.cos(u), y = b * Math.sin(u);
    return `${(oval.rx + x * Math.cos(t) - y * Math.sin(t)).toFixed(1)} ${(oval.ry + x * Math.sin(t) + y * Math.cos(t)).toFixed(1)}`;
  };
  const arc = `M ${pt(205)} A ${a} ${b} ${tilt} 0 1 ${pt(335)}`;

  return (
    <>
      <form
        id="chalk-note"
        className={styles.board}
        onSubmit={submit}
        data-state={state}
        style={{ left: oval.cx - oval.rx, top: oval.cy - oval.ry, width: W, height: H, transform: `rotate(${oval.textRotate}deg) scale(${scale})` }}
        aria-label="Leave a note for Ayushi"
      >
        <svg className={styles.boardTitle} viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
          <defs>
            <path id="note-arc" d={arc} />
          </defs>
          <text>
            <textPath href="#note-arc" startOffset="50%" textAnchor="middle">
              Leave a Note here :)
            </textPath>
          </text>
        </svg>
        <h3 className="visually-hidden">Leave a note here</h3>

        {state === "sent" ? (
          <div className={styles.thanks} role="status">
            <p className={styles.thanksTitle}>Thank you, {sentTo}.</p>
            <p>Your note is on its way to me.</p>
          </div>
        ) : (
          <>
            <ChalkField
              multiline
              className={styles.fieldMessage}
              name="message"
              value={message}
              onChange={setMessage}
              placeholder="Write your note here…"
              aria-label="Your note"
              maxLength={600}
              required
            />
            <div className={styles.signRow}>
              <span className={styles.signLabel} aria-hidden="true">— signed,</span>
              <ChalkField
                className={styles.fieldName}
                name="name"
                value={name}
                onChange={setName}
                placeholder="your name"
                aria-label="Your name"
                maxLength={100}
                required
                autoComplete="name"
              />
            </div>
            <ChalkField
              className={styles.fieldEmail}
              name="email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="your email"
              aria-label="Your email (optional)"
              maxLength={200}
              autoComplete="email"
            />
            {state === "error" && (
              <p className={styles.chalkError} role="alert">
                That didn't send. Try again?
              </p>
            )}
            <input
              className="visually-hidden"
              tabIndex={-1}
              autoComplete="off"
              name="website"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
              aria-hidden="true"
            />
          </>
        )}
        {/* Chalk dust swept across as the board is wiped. */}
        <span className={styles.wipe} aria-hidden="true" />
      </form>
      {state !== "sent" && (
        <button
          type="submit"
          form="chalk-note"
          className={styles.sendNote}
          disabled={!ready}
          style={{ left: send.cx - send.w / 2, top: send.cy - send.h / 2, width: send.w, height: send.h }}
        >
          {state === "sending" ? "Sending…" : "Send note →"}
        </button>
      )}
    </>
  );
}
