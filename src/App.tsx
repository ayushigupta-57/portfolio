import { World } from "./world/World";

/**
 * "World" version: the whole portfolio as one draggable picnic scene.
 * (The scroll version lives on the preview/screen-02-panels branch.)
 */
export default function App() {
  return (
    <main>
      <h1 className="visually-hidden">Ayushi Gupta — Portfolio</h1>
      <World />
    </main>
  );
}
