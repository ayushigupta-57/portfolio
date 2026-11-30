import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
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
  readOnly?: boolean;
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
export function ChalkNote({
  oval,
  send,
  scale = 1,
  compose = false,
}: {
  oval: Oval;
  send: { cx: number; cy: number; w: number; h: number };
  scale?: number;
  /** Phones: tapping the board opens a full compose sheet instead of typing on the tiny board. */
  compose?: boolean;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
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

  useEffect(() => {
    if (state === "sent") setSheetOpen(false);
  }, [state]);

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
              readOnly={compose}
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
                readOnly={compose}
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
              readOnly={compose}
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
        {compose && state !== "sent" && (
          <button type="button" className={styles.boardTap} onClick={() => setSheetOpen(true)} aria-label="Write a note" />
        )}
        {/* Chalk dust swept across as the board is wiped. */}
        <span className={styles.wipe} aria-hidden="true" />
      </form>
      {compose && sheetOpen && (
        <ComposeSheet
          message={message}
          name={name}
          email={email}
          setMessage={setMessage}
          setName={setName}
          setEmail={setEmail}
          sending={state === "sending"}
          error={state === "error"}
          canSend={ready}
          onCancel={() => setSheetOpen(false)}
          onSend={async () => {
            await submit();
          }}
        />
      )}
      {state !== "sent" && (
        <button
          type={compose ? "button" : "submit"}
          form={compose ? undefined : "chalk-note"}
          onClick={compose ? () => setSheetOpen(true) : undefined}
          className={styles.sendNote}
          disabled={!compose && !ready}
          style={{ left: send.cx - send.w / 2, top: send.cy - send.h / 2, width: send.w, height: send.h }}
        >
          {state === "sending" ? "Sending…" : "Send note →"}
        </button>
      )}
    </>
  );
}

/**
 * Phone compose sheet, in the style of iOS: a sheet rising from the bottom with
 * Cancel / title / Send in its header and an inset grouped list of fields.
 */
function ComposeSheet(props: {
  message: string;
  name: string;
  email: string;
  setMessage: (v: string) => void;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  sending: boolean;
  error: boolean;
  canSend: boolean;
  onCancel: () => void;
  onSend: () => void;
}) {
  const noteRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    noteRef.current?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && props.onCancel();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(
    <div className={styles.iosBackdrop} onClick={props.onCancel}>
      <div className={styles.iosSheet} role="dialog" aria-modal="true" aria-labelledby="ios-sheet-title" onClick={(e) => e.stopPropagation()}>
        <div className={styles.iosGrabber} aria-hidden="true" />
        <header className={styles.iosHeader}>
          <button type="button" className={styles.iosTextButton} onClick={props.onCancel}>
            Cancel
          </button>
          <h2 id="ios-sheet-title" className={styles.iosTitle}>
            Leave a Note
          </h2>
          <button
            type="button"
            className={styles.iosTextButton}
            data-strong="true"
            disabled={!props.canSend || props.sending}
            onClick={props.onSend}
          >
            {props.sending ? "Sending…" : "Send"}
          </button>
        </header>
        <div className={styles.iosBody}>
          <div className={styles.iosGroup}>
            <textarea
              ref={noteRef}
              className={styles.iosNote}
              placeholder="Write your note here…"
              value={props.message}
              maxLength={600}
              onChange={(e) => props.setMessage(e.target.value)}
              aria-label="Your note"
            />
          </div>
          <p className={styles.iosCaption}>It'll appear on the chalkboard as you write.</p>
          <div className={styles.iosGroup}>
            <label className={styles.iosRow}>
              <span>Name</span>
              <input value={props.name} onChange={(e) => props.setName(e.target.value)} placeholder="Required" autoComplete="name" maxLength={100} />
            </label>
            <label className={styles.iosRow}>
              <span>Email</span>
              <input
                type="email"
                value={props.email}
                onChange={(e) => props.setEmail(e.target.value)}
                placeholder="Optional"
                autoComplete="email"
                maxLength={200}
                inputMode="email"
              />
            </label>
          </div>
          {props.error && (
            <p className={styles.iosError} role="alert">
              That didn't send. Check your connection and try again.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
