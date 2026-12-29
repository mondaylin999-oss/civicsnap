export type Category = "pothole" | "streetlight" | "garbage" | "water" | "other";
export type Urgency = "low" | "medium" | "high" | "critical";
export type Status = "reported" | "in_progress" | "resolved";

export type Analysis = {
  mode: "mock" | "live";
  category: Category;
  categoryLabel: string;
  urgency: Urgency;
  department: string;
  complaint: string;
  summary: string;
  confidence: number;
  note?: string;
};

export type Report = {
  id: string;
  title: string;
  description: string;
  location: string;
  photoDataUrl?: string;
  category: Category;
  urgency: Urgency;
  department: string;
  complaint: string;
  status: Status;
  upvotes: number;
  createdAt: string;
  analysisMode: "mock" | "live";
};

export const CATEGORY_LABELS: Record<Category, string> = {
  pothole: "Pothole / road",
  streetlight: "Streetlight",
  garbage: "Garbage",
  water: "Water / drain",
  other: "Other",
};

export const STATUS_LABELS: Record<Status, string> = {
  reported: "Reported",
  in_progress: "In progress",
  resolved: "Resolved",
};
