import { Screen01 } from "./screens/screen-01/Screen01";

export default function App() {
  return (
    <main>
      {/* Visually hidden page title for screen readers; final wording TBD with Ayushi. */}
      <h1 className="visually-hidden">Ayushi Gupta — Portfolio</h1>
      {/* One continuous table: scroll flips the postcard, pulls out the resume and
          cards, then slides down the world to the contact area. */}
      <Screen01 />
    </main>
  );
}
