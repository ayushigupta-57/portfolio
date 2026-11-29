import { ContactScreen } from "./screens/contact/ContactScreen";
import { Screen01 } from "./screens/screen-01/Screen01";

export default function App() {
  return (
    <main>
      {/* Visually hidden page title for screen readers; final wording TBD with Ayushi. */}
      <h1 className="visually-hidden">Ayushi Gupta — Portfolio</h1>
      {/* Screens 1–2: scrolling drives the postcard flip and the drag-out. */}
      <Screen01 />
      {/* Screen 3: one more scroll leads down to the contact screen. */}
      <ContactScreen />
    </main>
  );
}
