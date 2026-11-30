/**
 * Oral Care Ecosystem case study — content from Figma "Resume and Portfolio /
 * Portfolio- OraCare / Case Study Final — Refined" (the grey background frame left out).
 * Each section is Ayushi's frame exported as an image (1920 wide).
 */
import type { CaseStudy, Section } from "./types";

const s = (img: string, h: number, text: string): Section => ({ img, w: 1920, h, text });

export const ORACARE: CaseStudy = {
  id: "oracare",
  path: "/work/oral-care",
  dir: "oracare",
  label: "Oral Care Ecosystem case study",
  paper: "#ffffff",
  // Facts from the Figma frames; wording is a draft until Ayushi approves it.
  intro: {
    title: "An Accessible Oral Care Ecosystem",
    description:
      "A connected oral care system for older adults in India: a community kiosk that scans teeth and explains the results in the local language, and a companion app that turns that advice into a daily routine. I led the research and ideation, brought separate concepts together into one connected system, and designed the companion app.",
    facts: [
      { label: "Role", value: "Research, ideation & system design" },
      { label: "Team", value: "4 members" },
      { label: "Timeline", value: "4 weeks" },
      { label: "For", value: "Adults aged 50–65" },
      { label: "Status", value: "Concept" },
    ],
    card: "ticket-oce",
  },
  chapters: [
    { id: "cover", title: "Opening", sections: [s("01-cover", 1080, "UX case study · Service design · Systems thinking. An Accessible Oral Care Ecosystem: designing a community-rooted oral care ecosystem for India's ageing population. Duration 4 weeks, team of 4 members.")] },
    { id: "problem", title: "The problem", sections: [s("03-problem", 1659, "The problem didn't start at the dentist. Poor oral hygiene links to systemic conditions like cardiovascular disease and diabetes; oral diseases affect nearly 3.5 billion people (WHO, 2022). 25 participants surveyed, including 12 older adults aged 50–65, caregivers, family members and 6 dental practitioners. 7 in 12 older adults do not visit dentists if there is no pain. 10 in 12 feel a lack of nearby facilities and rely on home remedies. Pain becomes the trigger; prevention is an afterthought.")] },
    { id: "users", title: "Who it's for", sections: [s("04-users", 2670, "The user was never alone. Older adults aged 50–65 from tier 1–3 Indian cities and their support system: family and caregivers, trained local community workers, NGOs and local organisations, dental professionals, and Public Health Dentistry. Broader questions: what does oral care look like in everyday life; why doesn't awareness become action; where does care break between home, community and clinic; what role do family and local support play. Pain points found through a flow model, visible influences through a cultural model, trigger situations through a sequence model.")] },
    { id: "journey", title: "Journey", sections: [s("05-journey", 1838, "The problem wasn't happening in a vacuum. The data pointed to a behaviour gap, mapped through affinity mapping. Journey map: notices pain, self-manages with home remedies, decides to see a doctor after unbearable pain, travels long distances, waits at reception, consults the dentist, does not understand the medical jargon, goes home stressed, now what?")] },
    { id: "personas", title: "Behavioural friction", sections: [s("06-personas", 1282, "Behavioural friction in their words. The Reactive Evader: losing teeth is part of getting old, why spend money with no pain; dental phobia, cost fear, fatalism; reactive care can turn into preventive habit. The Overwhelmed Patient: couldn't read the small label text and forgot the instructions; accessibility issues, jargon, forgetfulness; confusion can be solved through visual guidance. The Rigid Traditionalist: brushed with home-made powders all their life and doesn't trust doctors; harsh brushing, trust issues; trust can be built through local guidance.")] },
    { id: "reframe", title: "The question", sections: [s("07-reframe", 1150, "We reframed the problem: how might we make preventive oral healthcare accessible, affordable and physically manageable for elderly individuals in low-resource settings? Awareness to daily care breaks for lack of clarity, guidance and support; it becomes understand, access, act, continue.")] },
    { id: "opportunities", title: "Opportunities", sections: [s("08-opportunities", 1150, "Three opportunity areas: de-mystify (understand) — make dental information visual, simple and locally understandable; localise (trust) — bring screening and guidance into familiar community spaces; nudge (continue) — support small, repeatable actions after people return home.")] },
    {
      id: "ideation",
      title: "Ideation",
      sections: [
        s("09-ideation", 1150, "We ideated 15+ concept directions across physical products, digital tools, community services, behavioural nudges and diagnostic systems. Every direction came with its own constraint."),
        s("10-concepts", 2230, "Concepts that made us rethink; each solved one problem while inheriting another. AR toothbrush, for real-time feedback: high cost and calibration gaps. Automated kiosk, for sustained check-ups: lacks human warmth and follow-up. Standalone self-help app: digital barriers and fading motivation. Wearables for nudges: charging and self-consciousness. No single touchpoint could carry the whole burden."),
      ],
    },
    {
      id: "system",
      title: "The system",
      sections: [
        s("11-friction", 1150, "The friction points: we mapped the touchpoints and designed for the connections instead. Trained professionals at awareness camps, local volunteers from NGOs, older adults trusting people who speak their language, kiosk-to-app report transfer through a QR code, daily guidance through a WhatsApp community, and teeth mapping directed to dentists."),
        s("12-system", 1150, "The system design, with the kiosk at its heart. NGOs and Public Health Dentistry organise medical camps and train local people as staff. The kiosk provides an oral scan and health report, product purchase (a brush attachment and a smart mirror projector) and a local WhatsApp community. The oral companion app connects to dentists and family or caregivers."),
        s("12b-blueprint", 1927, "The service blueprint: one older adult's journey through the system and what makes it work behind the scenes, across seven stages: awareness, arrive at camp, oral scan, report and QR, product (optional), daily routine at home, follow-up care. For each stage it maps physical evidence, the older adult's actions, feelings and pain points (from unsure why to go if nothing hurts, to more confident about prevention), frontstage staff and app support, backstage work such as sterilising the device and flagging serious cases, and support processes run by NGOs, Public Health Dentistry, technicians and manufacturers."),
      ],
    },
    { id: "kiosk", title: "The kiosk", sections: [s("13-kiosk", 2470, "The kiosk: scan, visualise and recommend. Local staff greet the user and explain the process. The oral scan: the device is sterilised in front of the user, worn with staff support, teeth are scanned into a colour-coded map, staff explain the results, and the device is cleaned in full view. The kiosk generates a simplified report with a QR code to the digital report, companion app and local WhatsApp community; serious conditions are guided to a dental consultation. Products: a brush attachment that guides brushing with vibrations, lights and sound, and a smart mirror projector showing the colour-mapped teeth.")] },
    { id: "app", title: "Companion app", sections: [s("14-app", 1510, "The companion app translates information into a routine; I designed the bridge between the kiosk and everyday life. Interpret the kiosk report, guide step-by-step brushing routines, remind for daily consistency, reinforce with progress and simple feedback, and connect to caregivers, community and dentists.")] },
    { id: "matrix", title: "Friction matrix", sections: [s("15-matrix", 1150, "Systemic friction matrix. Cognitive: dense text and jargon, answered with large type, high contrast, visual cues and voice guidance. Physical: mobility and dexterity, answered with accessible community touchpoints and guided interaction. Financial: care seen as expensive, answered with community-based preventive access. Digital: technology as a barrier, answered with human-in-the-loop support, minimal interfaces and familiar platforms.")] },
    { id: "value", title: "Projected value", sections: [s("16-value", 1257, "Projected value for older adults: closer access, lower cognitive load, greater continuity and more confidence. For the ecosystem: community workers become a bridge to dental expertise, Public Health Dentistry gets a structured outreach model, and NGOs can support local coordination.")] },
    { id: "learnings", title: "Learnings", sections: [s("17-learnings", 920, "Learnings and challenges. The most important touchpoint isn't always an interface. Technology works better when it fits an existing social system. Systems thinking changed how I define a design problem: from what should I design, to what needs to connect for this to work. Not yet tested with users; next I'd pilot the kiosk flow at one camp.")] },
    { id: "thanks", title: "Thank you", sections: [s("18-thanks", 1080, "Thanks for reading.")] },
  ],
};
