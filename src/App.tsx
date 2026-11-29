import { Screen01 } from "./screens/screen-01/Screen01";
import { CaseStudy } from "./work/CaseStudy";

export default function App() {
  // Case studies live at /work/<name>; everything else is the table.
  if (window.location.pathname.replace(/\/$/, "") === "/work/breezy") return <CaseStudy />;
  return (
    <main>
      {/* Visually hidden page title for screen readers; final wording TBD with Ayushi. */}
      <h1 className="visually-hidden">Ayushi Gupta — Portfolio</h1>
      {/* One continuous table: flip, drag-out, project spread, then down to "say hello". */}
      <Screen01 />
    </main>
  );
}
