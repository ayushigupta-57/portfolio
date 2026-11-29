/**
 * Oracare app case study — content from Figma "Oracare- Interface for Mobile /
 * Case Study — Oracare App". The duplicate cover, the Behance pointer and the
 * prototype/link button bar are left out: those links live in the opening instead.
 * Each section is Ayushi's frame exported as an image (1920 wide).
 */
import type { CaseStudy, Section } from "./types";

const s = (img: string, h: number, text: string): Section => ({ img, w: 1920, h, text });

export const ORACARE_APP: CaseStudy = {
  id: "oracare-app",
  path: "/work/oracare",
  dir: "oracare-app",
  label: "Oracare app case study",
  paper: "#ffffff",
  // Facts from the Figma frames; wording is a draft until Ayushi approves it.
  intro: {
    title: "Oracare",
    description:
      "A mobile companion that helps older adults in India keep up their oral care: it turns one scan at a dental camp into a daily routine, reminders and points that count as money off a visit. I designed the app end to end, from structure and flows to the design system and an accessibility audit.",
    facts: [
      { label: "Role", value: "UI/UX & design system" },
      { label: "Timeline", value: "1 week" },
      { label: "For", value: "Adults aged 50–65" },
      { label: "Platform", value: "Android" },
      { label: "Status", value: "Android APK" },
    ],
    // Figma prototypes (open in a new tab).
    buttons: [
      {
        label: "Onboarding prototype",
        href: "https://www.figma.com/proto/5nXv7wLJ0kaUqbMaIUDJ2O/Oracare--Interface-for-Mobile?node-id=374-1189&p=f&viewport=25%2C131%2C0.06&t=8XqXtX7hKEdIXXsX-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=374%3A1174&page-id=426%3A4271",
      },
      {
        label: "Daily user prototype",
        href: "https://www.figma.com/proto/5nXv7wLJ0kaUqbMaIUDJ2O/Oracare--Interface-for-Mobile?page-id=374%3A1173&node-id=439-3027&p=f&viewport=25%2C204%2C0.06&t=qqOP6eSpFFMvPSDd-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=439%3A3027",
      },
    ],
    card: "project-1",
  },
  chapters: [
    { id: "cover", title: "Opening", sections: [s("01-cover", 2300, "Oracare app design. UI/UX design, accessibility, health tech. 7 of 12 older adults we surveyed only see a dentist when it hurts. Oracare turns one scan into a daily habit: a mobile companion that helps older adults in India keep up their oral care without much effort.")] },
    { id: "context", title: "Where it fits", sections: [s("02-context", 1743, "Where the app fits in. Oracare is the everyday layer of a larger Oral Care Ecosystem, keeping care going between dental camp visits organised by Public Health Dentistry. The dental camp kiosk does an oral scan with local staff; the scan links by mobile number to the Oracare app, which turns it into a report, a daily routine, reminders and Health Points. It connects to a caretaker (reports and missed check-in alerts), a dentist (reviews scans, answers messages, books visits) and the community (peer discussions).")] },
    { id: "users", title: "Who it's for", sections: [s("03-users", 2000, "Who I designed for: an older adult aged 50–65 who installs the app at a dental camp with a volunteer, needs nudges to build a habit, understands best in their own language and is supported by a caretaker. Six decisions shaped the app: three fields, one confirmation; ask when needed, never block; a check-in that counts points; points you earn count in rupees; get a scan to generate a report; care beyond the user.")] },
    { id: "structure", title: "Structure", sections: [s("04-structure", 1545, "Four tabs, one floating helper. Bottom navigation: Home (quick actions, your doctor, first scan or oral health score, tip of the day, dental camps), Routine (morning and evening guided steps, finish and earn 20 HP, savings bar), Report (no report yet, or scan and tooth map, dentist's note, send to caretaker), Community (around you, WhatsApp group, dental camps, peer discussions). Always available: Profile behind the avatar, and the Care Hub floating on every tab for text and voice help, a symptom checker and booking.")] },
    {
      id: "flows",
      title: "User flows",
      sections: [
        { ...s("05-flow-first-poster", 1188, "Day one, at the dental camp: from scan to Home in eight steps, one decision per screen. Choose language, create profile, confirm scan, confirm location, select locality, caretaker details, time for reminders, Home. Every Not now or Don't allow still leads forward."), w: 1152, video: "05-flow-first" },
        { ...s("06-flow-daily-poster", 1200, "Every day after, one tap to check in: a reminder becomes a finished routine, and points become money off a visit. Reminder, guided routine, finish routine, +20 HP earned and savings, redeem HP at checkout. Missed the window? The caretaker gets an SMS, WhatsApp or email alert."), w: 1152, video: "06-flow-daily" },
      ],
    },
    {
      id: "decisions",
      title: "Six decisions",
      sections: [
        s("07-onboarding", 1599, "Decision 1: three fields, one confirmation. Most people install Oracare at a camp minutes after their scan, with a volunteer. Only name, age group and mobile; the number links the kiosk scan automatically; the camp and date are shown before linking to protect health data; +150 Health Points for the scan on day one."),
        s("08-permissions", 1599, "Decision 2: ask when needed, never block. Asking for every permission at once raises cognitive load for older users. The app explains why before Android asks; Android's dialog appears only after the user agrees; Don't allow opens a locality search, not a dead end."),
        s("09-checkin", 1599, "Decision 3: a check-in that counts points. A reminder is easy to dismiss and a self-reported done is easy to fake. I brushed on the lock screen opens the guided routine; points count only when it is finished; +20 HP and the week show right after; savings show in rupees."),
        s("10-points", 1599, "Decision 4: points you earn count in rupees. 10 HP equals 1 rupee, shown as money saved; points are pre-applied at checkout for up to 50% of the dentist's fee; one tap removes or re-applies them. +150 per kiosk scan, +20 per routine."),
        s("11-first-scan", 1599, "Decision 5: get a scan to generate a report. On day one there may be no scan, so no score and no report. No fake score: the first-time Home points to a kiosk; an honest empty state with a clear next step; the score appears once a scan is linked."),
        s("12-care-beyond", 1548, "Decision 6: care beyond the user. Oral care for older adults is rarely a solo effort. Choose a dentist by distance, language, fee and slots; history moves along when switching; a caretaker gets reports and missed check-in alerts; community WhatsApp groups are one tap away."),
      ],
    },
    { id: "accessibility", title: "Accessibility", sections: [s("13-accessibility", 1393, "Accessible by default, then audited. One type scale, 16 Indian languages, 44 px tap areas, one decision per screen, text size follows phone settings, voice where typing is hard. Contrast audit to WCAG AA: primary text 12.8:1, teal text on tint 5.5:1, teal link 5.3:1, secondary text 5.9:1 (was 4.1), white on buttons 5.3:1 (was 4.3).")] },
    { id: "system", title: "Design system", sections: [s("14-design-system", 3859, "From Material 3 to Oracare: 59 colour styles, 37 text styles, 39 tokens, 51 components with 114 variants. Roboto in 10 sizes. Outlined icons by default, filled only when selected. Material 3 colour roles rebuilt in Oracare teal, each label in its own on-colour so every cell is a contrast pairing. Logo and app icon: a tooth in orbit, care that keeps going around the user every day.")] },
    {
      id: "screens",
      title: "The rest of the app",
      sections: [
        s("15-secondary", 2800, "The rest of the app, checked against heuristics. Report: visibility of status and recognition rather than recall with a colour-coded tooth map. Care Hub: user control, and flexibility through suggestion pills or voice notes. Dental camps: match the real world with calendar dates, one clear Register action. Profile: consistent rows, help and support one tap away."),
        s("16-screen-wall", 1866, "Every screen, one system. Reusable cards, one teal palette and one type scale carry the whole app, from the camp to checkout."),
      ],
    },
    { id: "reflection", title: "Reflection", sections: [s("17-reflection", 1792, "What I learned and what's next. Remove decisions: older adults gained most when I asked for less. Trust comes first: permissions, points and data each needed a reason or a way back. Systems pay off early: one teal system made every later change faster. Oracare hasn't been tested with older adults yet; everything here is design rationale, not results. What I'd test next: camp onboarding in under five minutes, real check-ins, rupees versus points, low-vision reading.")] },
    { id: "thanks", title: "Thank you", sections: [s("18-thanks", 238, "Thanks for reading.")] },
  ],
};
