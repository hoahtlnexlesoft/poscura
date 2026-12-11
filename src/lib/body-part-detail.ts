import type { Level, PartId } from "@/components/PostureSummary";

/* Body part details (text and numbers as in the revamp, poscurarevampt.vercel.app/body-part/<part>).
 * Two views: from a Session Report (one check) and from the Dashboard (last 30 days). */

export type JointAngle = { name: string; level: Level; avg: string; delta: string; worse: boolean };
export type SeriousMoment = { name: string; when: string; deg: string; label: "Adjust" | "Poor" };
export type PartDetail = {
  name: string;
  level: Level;
  /** chart series names, in legend order */
  joints: string[];
  angles: JointAngle[];
  session: { score: number; yMax: number; series: number[][] };
  overview: { score: number; yMax: number; series: number[][]; serious: SeriousMoment[] };
  workplace?: string[];
  habits: { k: string; v: string }[];
  advice: string[];
};

export const SESSION_META = { date: "Dec 11, 2026", time: "11:00", duration: "90 min", from: "11:00", to: "12:30" };
export const OVERVIEW_META = { range: "Last 30 days", checks: "7 checks", total: "520 min", latest: "Dec 11, 2026 · 11:00", ticks: ["Nov 26", "Dec 10", "Today"] };

const HABIT_REST = { k: "Rest when in pain", v: "Rest 15–30 min." };
const HABIT_SIT = { k: "Sitting limit", v: "Stand up and move every 30–35 min." };

export const PART_DETAIL: Record<PartId, PartDetail> = {
  head: {
    name: "Head & Neck",
    level: "Slight",
    joints: ["Head tilt", "Head forward", "Neck bend"],
    angles: [
      { name: "Head tilt", level: "Balanced", avg: "8°", delta: "1°", worse: true },
      { name: "Head forward", level: "Balanced", avg: "8°", delta: "1°", worse: true },
      { name: "Neck bend", level: "Slight", avg: "18°", delta: "5°", worse: true },
    ],
    session: {
      score: 84, yMax: 24,
      series: [
        [3, 5, 8, 8, 7, 6, 7, 7, 5, 3, 3, 5, 6, 6, 6, 7, 8, 8, 6, 4, 3, 5, 5, 4, 4, 6, 8, 8, 7, 5],
        [4, 4, 6, 8, 9, 7, 6, 5, 6, 5, 3, 3, 5, 7, 8, 7, 6, 7, 7, 6, 3, 3, 4, 6, 6, 5, 6, 8, 8, 7],
        [5, 6, 10, 12, 11, 11, 14, 15, 22, 22, 22, 22, 22, 22, 8, 10, 14, 16, 14, 11, 9, 10, 9, 21, 21, 21, 21, 21, 21, 12],
      ],
    },
    overview: {
      score: 84, yMax: 20,
      series: [[8, 11, 12, 11, 10, 8, 7], [12, 9, 10, 11, 9, 8, 7], [16, 15, 13, 14, 8, 18, 13]],
      serious: [
        { name: "Neck bend", when: "Today, 09:18 · for 15 min 50 s", deg: "24°", label: "Adjust" },
        { name: "Neck bend", when: "Yesterday, 14:22 · for 1 min 30 s", deg: "33°", label: "Poor" },
        { name: "Neck bend", when: "Sat, Nov 14, 10:40 · for 15 min 50 s", deg: "21°", label: "Adjust" },
        { name: "Neck bend", when: "Mon, Nov 9, 14:52 · for 1 min 30 s", deg: "31°", label: "Poor" },
        { name: "Neck bend", when: "Tue, Nov 3, 09:02 · for 1 min 30 s", deg: "36°", label: "Poor" },
      ],
    },
    workplace: ["Keep your head back over your shoulders to ease your neck."],
    habits: [HABIT_REST, { k: "Posture", v: "Screen at eye level." }, HABIT_SIT],
    advice: ["Pain spreading to your elbow or hand", "Numbness in your hand or arm that stays"],
  },
  shoulders: {
    name: "Shoulders & Upper Back",
    level: "Slight",
    joints: ["Shoulder alignment", "Rounded shoulders"],
    angles: [
      { name: "Shoulder alignment", level: "Slight", avg: "13°", delta: "6°", worse: true },
      { name: "Rounded shoulders", level: "Slight", avg: "26°", delta: "14°", worse: true },
    ],
    session: {
      score: 85, yMax: 16,
      series: [
        [8, 6, 5, 5, 5, 4, 3, 4, 6, 8, 8, 7, 6, 7, 7, 4, 3, 3, 5, 6, 6, 6, 7, 8, 8, 5, 4, 4, 5, 5],
        [12, 11, 12, 12, 10, 6, 4, 7, 10, 10, 10, 11, 14, 15, 12, 8, 6, 8, 8, 7, 7, 9, 13, 15, 12, 10, 10, 10, 8, 5],
      ],
    },
    overview: {
      score: 85, yMax: 28,
      series: [[7, 7, 12, 7, 14, 13, 7], [27, 19, 13, 23, 8, 26, 12]],
      serious: [
        { name: "Shoulder alignment", when: "Today, 09:40 · for 15 min 50 s", deg: "23°", label: "Adjust" },
        { name: "Rounded shoulders", when: "Today, 09:47 · for 1 min 30 s", deg: "49°", label: "Poor" },
        { name: "Rounded shoulders", when: "Yesterday, 14:05 · for 1 min 30 s", deg: "47°", label: "Poor" },
        { name: "Shoulder alignment", when: "Yesterday, 19:32 · for 15 min 50 s", deg: "24°", label: "Adjust" },
        { name: "Shoulder alignment", when: "Sat, Nov 14, 11:02 · for 15 min 50 s", deg: "21°", label: "Adjust" },
        { name: "Rounded shoulders", when: "Mon, Nov 9, 15:20 · for 15 min 50 s", deg: "33°", label: "Adjust" },
      ],
    },
    habits: [HABIT_REST, { k: "Posture", v: "Forearms on the desk, elbows near 90°." }, HABIT_SIT],
    advice: ["Pain spreading down your arm", "Numbness in your hand or arm that stays", "Pain at night or trouble lifting your arm"],
  },
  spine: {
    name: "Spine & Torso",
    level: "Balanced",
    joints: ["Spine lean"],
    angles: [{ name: "Spine lean", level: "Balanced", avg: "7°", delta: "2°", worse: false }],
    session: {
      score: 94, yMax: 20,
      series: [[11, 10, 7, 6, 6, 6, 5, 4, 6, 9, 11, 9, 8, 8, 9, 7, 4, 18, 18, 18, 18, 18, 18, 10, 11, 9, 5, 4, 5, 6]],
    },
    overview: {
      score: 94, yMax: 12,
      series: [[11, 7, 4, 7, 4, 7, 9]],
      serious: [
        { name: "Spine lean", when: "Today, 11:52 · for 15 min 50 s", deg: "18°", label: "Adjust" },
        { name: "Spine lean", when: "Tue, Nov 3, 09:30 · for 15 min 50 s", deg: "18°", label: "Adjust" },
      ],
    },
    workplace: ["Sit tall with weight on both hips to rest your lower back."],
    habits: [HABIT_REST, { k: "Posture", v: "Back against the chair, feet flat on the floor." }, HABIT_SIT],
    advice: ["Pain spreading down your leg", "Numbness or weakness in your leg or foot"],
  },
};
