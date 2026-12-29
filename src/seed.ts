import type { Report } from "./types";

export const SEED_REPORTS: Report[] = [
  {
    id: "seed-1",
    title: "Deep pothole near the bus stop",
    description:
      "A deep pothole has opened beside the Amravati bus stop. Two-wheelers swerve into traffic after rain.",
    location: "Rajapeth bus stop, Amravati",
    category: "pothole",
    urgency: "high",
    department: "Public Works — Roads",
    complaint:
      "To the Public Works — Roads,\n\nPlease repair the deep pothole beside Rajapeth bus stop. Two-wheelers are swerving into traffic after rain.\n\nSubmitted through CivicSnap.",
    status: "in_progress",
    upvotes: 18,
    createdAt: "2026-12-20T08:10:00.000Z",
    analysisMode: "mock",
  },
  {
    id: "seed-2",
    title: "Streetlight dark for a week",
    description:
      "The streetlight outside the girls hostel has been dark for a week. The lane is unsafe at night.",
    location: "Hostel lane, Badnera Road",
    category: "streetlight",
    urgency: "high",
    department: "Electrical Maintenance",
    complaint:
      "To Electrical Maintenance,\n\nThe streetlight outside the girls hostel on Badnera Road has been dark for a week. Please restore lighting.\n\nSubmitted through CivicSnap.",
    status: "reported",
    upvotes: 24,
    createdAt: "2026-12-21T18:40:00.000Z",
    analysisMode: "mock",
  },
  {
    id: "seed-3",
    title: "Garbage pile behind the market",
    description:
      "Garbage has piled up behind the vegetable market for four days. The smell is strong and dogs scatter the waste.",
    location: "Cotton Market rear lane",
    category: "garbage",
    urgency: "high",
    department: "Sanitation Department",
    complaint:
      "To the Sanitation Department,\n\nPlease clear the garbage pile behind Cotton Market. Waste has remained for four days.\n\nSubmitted through CivicSnap.",
    status: "reported",
    upvotes: 31,
    createdAt: "2026-12-22T06:15:00.000Z",
    analysisMode: "mock",
  },
  {
    id: "seed-4",
    title: "Leaking water pipe on school road",
    description:
      "A drinking-water pipe is leaking near the primary school gate. Water is pooling on the road.",
    location: "Primary school gate, Jaistambh Chowk",
    category: "water",
    urgency: "medium",
    department: "Water Supply and Drainage",
    complaint:
      "To Water Supply and Drainage,\n\nA pipe is leaking near the primary school gate at Jaistambh Chowk. Please repair it before the pool grows.\n\nSubmitted through CivicSnap.",
    status: "resolved",
    upvotes: 9,
    createdAt: "2026-12-18T11:05:00.000Z",
    analysisMode: "mock",
  },
  {
    id: "seed-5",
    title: "Open manhole after drain work",
    description:
      "Workers left a manhole open near the clinic. It is a danger for children walking home from school.",
    location: "Clinic road, Irwin Square",
    category: "pothole",
    urgency: "critical",
    department: "Public Works — Roads",
    complaint:
      "To Public Works — Roads,\n\nAn open manhole remains near the clinic on Irwin Square. Please cover it immediately.\n\nSubmitted through CivicSnap.",
    status: "in_progress",
    upvotes: 42,
    createdAt: "2026-12-23T15:20:00.000Z",
    analysisMode: "mock",
  },
  {
    id: "seed-6",
    title: "Clogged drain flooding the footpath",
    description:
      "The drain in front of the library is clogged. After yesterday's rain the footpath flooded.",
    location: "City library footpath",
    category: "water",
    urgency: "medium",
    department: "Water Supply and Drainage",
    complaint:
      "To Water Supply and Drainage,\n\nPlease clear the clogged drain in front of the city library. The footpath flooded after rain.\n\nSubmitted through CivicSnap.",
    status: "reported",
    upvotes: 7,
    createdAt: "2026-12-24T09:00:00.000Z",
    analysisMode: "mock",
  },
];
