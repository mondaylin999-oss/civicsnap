const CATEGORIES = {
  pothole: {
    label: "Pothole / road damage",
    department: "Public Works — Roads",
    keywords: ["pothole", "potholes", "road", "asphalt", "crater", "broken road", "uneven road", "manhole"],
  },
  streetlight: {
    label: "Streetlight / electrical",
    department: "Electrical Maintenance",
    keywords: ["streetlight", "street light", "lamp", "dark street", "bulb", "light not working", "electric pole", "sparking"],
  },
  garbage: {
    label: "Garbage / sanitation",
    department: "Sanitation Department",
    keywords: ["garbage", "trash", "waste", "dump", "rubbish", "overflowing bin", "smell", "sanitation", "litter"],
  },
  water: {
    label: "Water leak / drainage",
    department: "Water Supply and Drainage",
    keywords: ["water", "leak", "pipe", "drain", "flood", "sewage", "tap", "overflow", "clogged"],
  },
  other: {
    label: "Other civic issue",
    department: "Ward Office — General Desk",
    keywords: [],
  },
};

const URGENCY_HINTS = [
  { level: "critical", words: ["accident", "injured", "danger", "electrocution", "sparking", "child", "school", "hospital", "collapsed", "open manhole"] },
  { level: "high", words: ["overflow", "flood", "blocked", "night", "dark", "days", "week", "smell", "mosquito"] },
  { level: "medium", words: ["broken", "leak", "pothole", "garbage"] },
];

function scoreCategory(text) {
  const lower = text.toLowerCase();
  let best = "other";
  let bestScore = 0;
  for (const [key, meta] of Object.entries(CATEGORIES)) {
    const score = meta.keywords.reduce((sum, word) => {
      if (!lower.includes(word)) return sum;
      return sum + Math.max(2, word.length);
    }, 0);
    if (score > bestScore) {
      best = key;
      bestScore = score;
    }
  }
  return best;
}

function scoreUrgency(text) {
  const lower = text.toLowerCase();
  for (const hint of URGENCY_HINTS) {
    if (hint.words.some((word) => lower.includes(word))) return hint.level;
  }
  return "low";
}

function draftComplaint({ description, location, category, urgency, department, photoNote }) {
  const place = location?.trim() || "the reported location";
  const photoLine = photoNote ? ` A photo is attached for verification.` : "";
  return [
    `To the ${department},`,
    ``,
    `I am writing to report a ${CATEGORIES[category].label.toLowerCase()} at ${place}.`,
    `Resident description: ${description.trim()}`,
    `Suggested urgency: ${urgency}.${photoLine}`,
    `Please inspect the site and arrange a repair or cleanup. Kindly update the ward office once the work is scheduled.`,
    ``,
    `Submitted through CivicSnap.`,
  ].join("\n");
}

export function mockAnalyze(input) {
  const description = String(input?.description || "").trim();
  if (description.length < 8) {
    throw new Error("Describe the issue in at least 8 characters.");
  }
  const location = String(input?.location || "").trim();
  const category = scoreCategory(description);
  const urgency = scoreUrgency(description);
  const department = CATEGORIES[category].department;
  const photoNote = Boolean(input?.hasPhoto);
  return {
    mode: "mock",
    category,
    categoryLabel: CATEGORIES[category].label,
    urgency,
    department,
    complaint: draftComplaint({ description, location, category, urgency, department, photoNote }),
    summary: `${CATEGORIES[category].label} routed to ${department} with ${urgency} urgency.`,
    confidence: category === "other" ? 0.46 : 0.82,
  };
}

function extractJson(text) {
  const match = String(text).match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Model did not return JSON");
  return JSON.parse(match[0]);
}

function normalizeLive(parsed, fallback) {
  const category = CATEGORIES[parsed.category] ? parsed.category : fallback.category;
  const urgency = ["low", "medium", "high", "critical"].includes(parsed.urgency)
    ? parsed.urgency
    : fallback.urgency;
  return {
    mode: "live",
    category,
    categoryLabel: CATEGORIES[category].label,
    urgency,
    department: parsed.department || CATEGORIES[category].department,
    complaint: parsed.complaint || fallback.complaint,
    summary: parsed.summary || fallback.summary,
    confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0.9,
  };
}

async function callGroq(prompt, apiKey) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You triage civic complaints. Reply with JSON only: category (pothole|streetlight|garbage|water|other), urgency (low|medium|high|critical), department, complaint, summary, confidence (0-1).",
        },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Groq error ${response.status}`);
  const data = await response.json();
  return extractJson(data.choices?.[0]?.message?.content || "");
}

async function callGemini(prompt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2 },
    }),
  });
  if (!response.ok) throw new Error(`Gemini error ${response.status}`);
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text).join("\n") || "";
  return extractJson(text);
}

export async function analyzeIssue(input, env = process.env) {
  const fallback = mockAnalyze(input);
  const prompt = [
    "Classify this citizen report and draft a formal complaint.",
    `Description: ${input.description}`,
    `Location: ${input.location || "not given"}`,
    `Photo attached: ${input.hasPhoto ? "yes" : "no"}`,
  ].join("\n");

  try {
    if (env.GROQ_API_KEY) {
      return normalizeLive(await callGroq(prompt, env.GROQ_API_KEY), fallback);
    }
    if (env.GEMINI_API_KEY) {
      return normalizeLive(await callGemini(prompt, env.GEMINI_API_KEY), fallback);
    }
  } catch {
    return { ...fallback, mode: "mock", note: "Live AI was unavailable, so the offline classifier ran instead." };
  }
  return fallback;
}
