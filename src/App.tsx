import { useMemo, useState, type FormEvent } from "react";
import { loadReports, loadVotes, resetReports, saveReports, saveVotes } from "./storage";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type Analysis,
  type Category,
  type Report,
  type Status,
} from "./types";

const ANALYZE_STEPS = [
  "Reading the resident's words",
  "Matching the issue to a department",
  "Drafting a formal complaint",
];

async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const max = 900;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not read the photo");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.72);
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function App() {
  const [reports, setReports] = useState<Report[]>(() => loadReports());
  const [votes, setVotes] = useState<string[]>(() => loadVotes());
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [photoName, setPhotoName] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [notice, setNotice] = useState("");

  const visible = useMemo(() => {
    return reports
      .filter((report) => (categoryFilter === "all" ? true : report.category === categoryFilter))
      .filter((report) => (statusFilter === "all" ? true : report.status === statusFilter))
      .sort((a, b) => b.upvotes - a.upvotes || b.createdAt.localeCompare(a.createdAt));
  }, [reports, categoryFilter, statusFilter]);

  const openCount = reports.filter((report) => report.status !== "resolved").length;
  const inProgressCount = reports.filter((report) => report.status === "in_progress").length;
  const resolvedCount = reports.filter((report) => report.status === "resolved").length;

  function persist(next: Report[]) {
    setReports(next);
    saveReports(next);
  }

  async function onPhoto(file: File | undefined) {
    if (!file) {
      setPhotoDataUrl(undefined);
      setPhotoName("");
      return;
    }
    try {
      setPhotoDataUrl(await fileToDataUrl(file));
      setPhotoName(file.name);
    } catch {
      setError("That photo could not be read. Try a JPG or PNG.");
    }
  }

  async function analyze(event?: FormEvent) {
    event?.preventDefault();
    setError("");
    setNotice("");
    setAnalysis(null);
    if (description.trim().length < 8) {
      setError("Describe the issue in a sentence so the AI trigger has something to classify.");
      return;
    }
    setAnalyzing(true);
    setStep(0);
    const started = Date.now();
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          location,
          hasPhoto: Boolean(photoDataUrl),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Analyze failed");
      for (let i = 0; i < ANALYZE_STEPS.length; i += 1) {
        setStep(i);
        await wait(420);
      }
      const elapsed = Date.now() - started;
      if (elapsed < 1400) await wait(1400 - elapsed);
      setAnalysis(payload as Analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analyze failed");
    } finally {
      setAnalyzing(false);
    }
  }

  function submitReport() {
    if (!analysis) {
      setError("Run Analyze with AI before submitting, so the report has a category and complaint.");
      return;
    }
    const title = description.trim().split(/[.!?]/)[0].slice(0, 72);
    const report: Report = {
      id: `rpt-${Date.now()}`,
      title,
      description: description.trim(),
      location: location.trim() || "Location not given",
      photoDataUrl,
      category: analysis.category,
      urgency: analysis.urgency,
      department: analysis.department,
      complaint: analysis.complaint,
      status: "reported",
      upvotes: 1,
      createdAt: new Date().toISOString(),
      analysisMode: analysis.mode,
    };
    persist([report, ...reports]);
    setDescription("");
    setLocation("");
    setPhotoDataUrl(undefined);
    setPhotoName("");
    setAnalysis(null);
    setNotice("Report posted to the community board.");
  }

  function upvote(id: string) {
    if (votes.includes(id)) return;
    const nextVotes = [...votes, id];
    setVotes(nextVotes);
    saveVotes(nextVotes);
    persist(reports.map((report) => (report.id === id ? { ...report, upvotes: report.upvotes + 1 } : report)));
  }

  function updateStatus(id: string, status: Status) {
    persist(reports.map((report) => (report.id === id ? { ...report, status } : report)));
  }

  function restoreDemo() {
    const seeded = resetReports();
    setReports(seeded);
    setVotes([]);
    setNotice("Demo reports restored.");
  }

  return (
    <div className="page">
      <header className="topbar">
        <a className="brand" href="#top">
          <span className="mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="28" height="28">
              <rect width="64" height="64" rx="16" fill="#0c2744" />
              <path d="M16 42c10-16 22-16 32 0" fill="none" stroke="#e39b12" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="32" cy="24" r="6.5" fill="#f4f7fb" />
            </svg>
          </span>
          <span>
            <strong>CivicSnap</strong>
            <em>Neighbourhood reports</em>
          </span>
        </a>
        <nav className="topnav" aria-label="Demo sections">
          <a href="#report">Report</a>
          <a href="#board">Board</a>
        </nav>
        <div className="top-actions">
          <span className="demo-chip">Demo · stored in this browser</span>
          <button type="button" className="ghost" onClick={restoreDemo}>
            Restore demo data
          </button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Vibe-A-Thon 2026 · CivicSnap</p>
          <h1>Snap the problem. Send a complaint the ward office can act on.</h1>
          <p className="lede">
            Residents describe a pothole, dark street, garbage pile, or leak in plain words.
            The AI action trigger classifies it, sets urgency, names the department, and drafts the complaint.
          </p>
        </div>
        <div className="stats" aria-label="Board summary">
          <article>
            <strong>{openCount}</strong>
            <span className="wide-only">open reports on this device</span>
            <span className="narrow-only">open</span>
          </article>
          <article>
            <strong>{inProgressCount}</strong>
            <span>in progress</span>
          </article>
          <article>
            <strong>{resolvedCount}</strong>
            <span>resolved</span>
          </article>
        </div>
      </section>

      <main className="workspace">
        <section className="panel composer" id="report">
          <div className="panel-head">
            <p className="kicker">Step 1</p>
            <h2>Report an issue</h2>
            <p>Describe what you saw, then run the AI trigger before posting.</p>
          </div>
          <form onSubmit={analyze}>
            <label>
              What did you see?
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: The streetlight outside the clinic has been dark for three nights."
                rows={5}
              />
            </label>
            <label>
              Location
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Street, landmark, or ward"
              />
            </label>
            <label className="file">
              Optional photo
              <span className="file-box">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onPhoto(e.target.files?.[0])}
                />
                <span>{photoName || "JPG or PNG, stored only in this browser"}</span>
              </span>
            </label>
            {photoDataUrl ? <img className="preview" src={photoDataUrl} alt="Issue preview" /> : null}
            <button type="submit" className="primary" disabled={analyzing}>
              {analyzing ? "Analyzing…" : "Analyze with AI"}
            </button>
          </form>

          {analyzing ? (
            <div className="loader" aria-live="polite">
              <div className="pulse" />
              <ol>
                {ANALYZE_STEPS.map((label, index) => (
                  <li key={label} className={index <= step ? "on" : ""}>
                    {label}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {error ? <p className="error">{error}</p> : null}
          {notice ? <p className="notice">{notice}</p> : null}

          {analysis ? (
            <div className="result">
              <div className="result-head">
                <span className={`pill ${analysis.urgency}`}>{analysis.urgency} urgency</span>
                <span className="mode">{analysis.mode === "live" ? "Live AI" : "Offline demo AI"}</span>
              </div>
              <h3>{analysis.categoryLabel}</h3>
              <p>{analysis.summary}</p>
              <dl>
                <div>
                  <dt>Department</dt>
                  <dd>{analysis.department}</dd>
                </div>
                <div>
                  <dt>Confidence</dt>
                  <dd>{Math.round(analysis.confidence * 100)}%</dd>
                </div>
              </dl>
              {analysis.note ? <p className="note">{analysis.note}</p> : null}
              <label>
                Drafted complaint
                <textarea value={analysis.complaint} readOnly rows={8} />
              </label>
              <button type="button" className="primary" onClick={submitReport}>
                Post to community board
              </button>
            </div>
          ) : null}
        </section>

        <section className="panel board" id="board">
          <div className="board-head">
            <div>
              <p className="kicker">Community</p>
              <h2>Community board</h2>
              <p>Sorted by upvotes so repeated neighbourhood problems rise first.</p>
            </div>
            <span className="count-chip">{visible.length} shown</span>
          </div>
          <div className="filters">
            <div className="chip-row" role="group" aria-label="Category">
              <button
                type="button"
                className={categoryFilter === "all" ? "chip on" : "chip"}
                onClick={() => setCategoryFilter("all")}
              >
                All categories
              </button>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={categoryFilter === value ? "chip on" : "chip"}
                  onClick={() => setCategoryFilter(value as Category)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label>
              Status
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as Status | "all")}>
                <option value="all">All statuses</option>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="cards">
            {visible.map((report) => (
              <article key={report.id} className={`card urgency-${report.urgency}`}>
                <div className="card-top">
                  <span className={`pill ${report.urgency}`}>{report.urgency}</span>
                  <span className="cat">{CATEGORY_LABELS[report.category]}</span>
                </div>
                <h3>{report.title}</h3>
                <p>{report.description}</p>
                <p className="meta">
                  {report.location} · {report.department}
                </p>
                {report.photoDataUrl ? <img src={report.photoDataUrl} alt="" className="thumb" /> : null}
                <div className="card-actions">
                  <button type="button" onClick={() => upvote(report.id)} disabled={votes.includes(report.id)}>
                    {votes.includes(report.id) ? "Upvoted" : "Upvote"} · {report.upvotes}
                  </button>
                  <select
                    value={report.status}
                    onChange={(e) => updateStatus(report.id, e.target.value as Status)}
                    aria-label={`Status for ${report.title}`}
                  >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
            {visible.length === 0 ? <p className="empty">No reports match these filters.</p> : null}
          </div>
        </section>
      </main>

      <footer className="site-foot">
        Demo · stored in this browser. Reports stay here after reload. Restore demo data resets the board.
      </footer>
    </div>
  );
}
