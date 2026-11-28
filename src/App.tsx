import { Screen01 } from "./screens/screen-01/Screen01";

export default function App() {
  return (
    <main>
      {/* Visually hidden page title for screen readers; final wording TBD with Ayushi. */}
      <h1 className="visually-hidden">Ayushi Gupta — Portfolio</h1>
      {/* One screen only for now: scrolling drives the postcard, nothing scrolls away. */}
      <Screen01 />
    </main>
  );
}
