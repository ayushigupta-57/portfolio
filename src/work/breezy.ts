/**
 * Breezy case study — content from Figma "Breezy / v4 story deck (off-white)".
 * Each section is Ayushi's Figma frame exported as an image (1920 wide, 1x for now);
 * `text` is the section's words for screen readers and search.
 */
export type Section = { img: string; w: number; h: number; text: string };
export type Chapter = { id: string; title: string; sections: Section[] };

const s = (img: string, h: number, text: string): Section => ({ img, w: 1920, h, text });

export type Intro = {
  kicker: string;
  heading: string;
  oneLiner: string;
  /** Big figures row: value + short caption. */
  stats: { label: string; value: string; caption: string }[];
  /** My role: three areas, each with a short line. */
  role: { title: string; text: string }[];
  summary: string[];
  play?: { label: string; href: string };
};

export const BREEZY: { title: string; intro: Intro; chapters: Chapter[] } = {
  title: "Breezy — breathe easy",
  // Editorial opening. Facts from Ayushi; wording provisional until she approves it.
  intro: {
    kicker: "Academic project · Healthcare · Interaction & game design",
    heading: "Breezy",
    oneLiner: "Turning breathing practice into play",
    stats: [
      { label: "Timeline", value: "3 wks", caption: "From brief to working prototype" },
      { label: "Team", value: "5", caption: "Designers, one shared kit" },
      { label: "Games", value: "4", caption: "Four places, four kinds of breath" },
      { label: "Age group", value: "5–10", caption: "Years, with an adult nearby" },
    ],
    role: [
      { title: "Experience", text: "The loop from breath to screen: how intensity and duration drive the game." },
      { title: "Interaction", text: "Game UI, progression and the four worlds, shaped with the team." },
      { title: "Visual system", text: "Brand, characters, illustration and the box the kit comes in." },
    ],
    summary: [
      "Breathing practice is part of everyday care for children with mild breathing problems, but it is invisible and repetitive, so practice slips. Breezy makes each breath visible. A child blows into a recorder flute; a pressure sensor and an Arduino read the breath, and a frog hops, an owl glides, a bird sings or a garden grows in response.",
      "Each of the four games practises a different kind of breath, and a quick soft-and-strong blow at the start sets every child's own range, so a short breath never feels like failing.",
    ],
    play: { label: "Play Breezy", href: "https://breezy-sage.vercel.app" },
  },
  chapters: [
    { id: "intro", title: "Opening", sections: [s("01-hook", 1009, "Academic project · UX design. Healthcare · interaction design · game design. Breathe easy with Breezy!")] },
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
        s("12-expressions", 480, "Expressions of the frog, owl, bird and butterfly."),
        s("13-motion-h", 252, "Character motion"),
        s("14-motion", 480, "Character motion: frog jump loop, owl fly loop, bird fly loop, butterfly fly loop."),
      ],
    },
    { id: "worlds", title: "Worlds", sections: [s("15-worlds", 1961, "Four worlds, four palettes: a leafy pond, a red-curtained stage, a sunny garden and a glowing cave.")] },
    { id: "brand", title: "Brand", sections: [s("16-brand", 1820, "Soft, round and easy to read. The rounded wordmark and its smile set the tone. Headings in Fredoka, body text in Nunito.")] },
    { id: "system", title: "The system", sections: [s("17-system", 1882, "One breath, one system: flute, sensor and Arduino, game in the browser. Photographs of the tangible interaction set.")] },
    { id: "packaging", title: "Packaging", sections: [s("18-packaging", 1805, "Unboxing is part of the play. A printed box with pop-up elements, compartments for the flute, sensor and tube, and origami sheets. In the box: recorder flute, clear tube, pressure sensor, Arduino, sensor enclosure, USB cable, instructions and QR code, origami activity.")] },
    { id: "thanks", title: "Thank you", sections: [s("19-thanks", 983, "Thank you.")] },
  ],
};
