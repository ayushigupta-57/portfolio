/** Shared shape of a case study shown over the table. */

/** One Figma frame exported as an image (1920 wide). `text` is its words for screen
 *  readers and search. `video`: an animated slide (looping, muted); `img` is then its
 *  still first frame, shown to people who prefer reduced motion. */
export type Section = { img: string; w: number; h: number; text: string; video?: string };
export type Chapter = { id: string; title: string; sections: Section[] };

/** Opening, written the way the reference writes it: a title, two plain
 *  first-person sentences, then a row of short facts. */
export type Intro = {
  title: string;
  description: string;
  facts: { label: string; value: string }[];
  /** Buttons under the facts, side by side (e.g. play the game, open a prototype). */
  buttons?: { label: string; href: string }[];
  /** A quieter link beside it; an internal /work/... address opens that case study over the table. */
  related?: { label: string; href: string };
  /** The project card, shown postmarked beside the title. */
  card: string;
};

export type CaseStudy = {
  id: string;
  /** Its own address, so a link opens it directly over the table. */
  path: string;
  /** Folder under public/work/ holding the slides. */
  dir: string;
  label: string;
  /** Sheet colour, matched to the slides' background so they sit seamlessly. */
  paper: string;
  intro: Intro;
  chapters: Chapter[];
};
