/**
 * Breezy case study — content from Figma "Breezy / v4 story deck (off-white)".
 * Each section is Ayushi's Figma frame exported as an image (1920 wide, 1x for now);
 * `text` is the section's words for screen readers and search.
 */
/** `video`: an animated slide (looping, muted); `img` is then its still first frame. */
export type Section = { img: string; w: number; h: number; text: string; video?: string };
export type Chapter = { id: string; title: string; sections: Section[] };

const s = (img: string, h: number, text: string): Section => ({ img, w: 1920, h, text });

/** Opening of the case study, written the way the reference writes it:
 *  a title, two plain first-person sentences, then a row of short facts. */
export type Intro = {
  title: string;
  description: string;
  facts: { label: string; value: string }[];
  play?: { label: string; href: string };
  /** The project card, shown postmarked beside the title. */
  card: string;
};

export const BREEZY: { title: string; intro: Intro; chapters: Chapter[] } = {
  title: "Breezy — breathe easy",
  // Facts from Ayushi; wording is a draft until she approves it.
  intro: {
    title: "Breezy",
    description:
      "A set of breathing games for children, played by blowing into a recorder flute, so breathing practice feels like play — whether it's calming nerves before a medical test or daily practice for mild asthma. We were a team of five; I shaped the experience, the interaction design, the visual system and the brand identity.",
    facts: [
      { label: "Role", value: "Experience, interaction, visual & brand" },
      { label: "Team", value: "5 designers" },
      { label: "Timeline", value: "3 weeks" },
      { label: "For", value: "Children aged 5–10" },
      { label: "Status", value: "Working prototype" },
    ],
    play: { label: "Play Breezy", href: "https://breezy-sage.vercel.app" },
    card: "project-3",
  },
  chapters: [
    { id: "intro", title: "Opening", sections: [{ ...s("01-hook-poster", 988, "Academic project · UX design. Healthcare · interaction design · game design. Breathe easy with Breezy!"), video: "01-hook" }] },
    { id: "overview", title: "Overview", sections: [s("02-overview", 1577, "Breezy turns breath into play. Children blow into a recorder flute connected to a pressure sensor; an Arduino sends each input to a game where animal characters respond. Games: 4, four places, four kinds of breath. Age group: 5–10 years. Game controller: a recorder flute with a pressure sensor. Project timeline: 3 weeks. My role: interaction design, experience design, visual system, brand identity, packaging design.")] },
    { id: "who", title: "Who it's for", sections: [s("03-who", 858, "Made for mild breathing problems, and for calming nerves before a medical test. For a child with mild asthma or a mild breathing problem: a daily practice that feels like play, with an adult nearby. For a child facing an anxious moment, like before a medical test.")] },
    { id: "problem", title: "The problem", sections: [s("04-problem", 2928, "Why practice breathing? 13% of the world's asthma is in India. 22.7% of young people with asthma have an anxiety disorder. 51% average adherence to preventer inhalers in children. Children lose interest when progress isn't visible. How might we make breathing practice feel like play, every day and in anxious moments?")] },
    { id: "gap", title: "The gap", sections: [s("05-gap", 1504, "Some tools use breath. Some feel like play. Breath but no play; screens but no breath; breath and play, abroad. Breezy: breath and play through a flute that children will enjoy, designed in India.")] },
    { id: "idea", title: "The idea", sections: [s("06-idea", 1186, "A flute turns breathing practice into game play. We needed an input a child would want to pick up, that asks for the same calm breath practice does.")] },
    { id: "how", title: "How it works", sections: [s("07-how", 2484, "One breath powers the whole game: breath, tube, pressure sensor, Arduino, game. A fair game for every breath: calibration before every game — establish the range, set the breath logic, adapt to the child.")] },
    { id: "games", title: "The games", sections: [s("08-games", 2027, "Four places, four kinds of breath: Lillypad Hop (short sharp puffs), The Cave (sustained exhale), Songbird Echo (rhythmic paced breathing), The Garden (progressively longer breaths).")] },
    { id: "experience", title: "The experience", sections: [s("09-experience", 972, "A short breath never feels like failing. The flow: open Breezy, connect the flute, soft and strong blow, choose a place, play, see results, collect stars. No losing; feedback in words; characters are feedback; results a parent can read.")] },
    {
      id: "characters",
      title: "Characters",
      sections: [
        s("10-characters", 1304, "A character for every breath: frog, owl, bird and butterfly, each with its own palette."),
        s("11-expressions-h", 252, "Expressions"),
        { ...s("12-expressions-poster", 480, "Expressions of the frog, owl, bluebird and butterfly, animated."), video: "12-expressions" },
        s("13-motion-h", 252, "Character motion"),
        { ...s("14-motion-poster", 480, "Character motion: frog jump loop, owl fly loop, bluebird fly loop, butterfly fly loop."), video: "14-motion" },
      ],
    },
    { id: "worlds", title: "Worlds", sections: [s("15-worlds", 1961, "Four worlds, four palettes: a leafy pond, a red-curtained stage, a sunny garden and a glowing cave.")] },
    { id: "brand", title: "Brand", sections: [s("16-brand", 1820, "Soft, round and easy to read. The rounded wordmark and its smile set the tone. Headings in Fredoka, body text in Nunito.")] },
    { id: "system", title: "The system", sections: [s("17-system", 1882, "One breath, one system: flute, sensor and Arduino, game in the browser. Photographs of the tangible interaction set.")] },
    { id: "packaging", title: "Packaging", sections: [s("18-packaging", 1805, "Unboxing is part of the play. A printed box with pop-up elements, compartments for the flute, sensor and tube, and origami sheets. In the box: recorder flute, clear tube, pressure sensor, Arduino, sensor enclosure, USB cable, instructions and QR code, origami activity.")] },
    { id: "thanks", title: "Thank you", sections: [s("19-thanks", 983, "Thank you.")] },
  ],
};
