import { Screen01 } from "./screens/screen-01/Screen01";

export default function App() {
  // Case studies (/work/<name>) open over the table, so every address renders the table.
  return (
    <main>
      {/* Visually hidden page title for screen readers; final wording TBD with Ayushi. */}
      <h1 className="visually-hidden">Ayushi Gupta — Portfolio</h1>
      {/* One continuous table: flip, drag-out, project spread, then down to "say hello". */}
      <Screen01 />
    </main>
  );
}
