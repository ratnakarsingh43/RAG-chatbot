import React, { useState, useRef, useEffect } from "react";

const SUBJECTS = [

  { id: "dsa", name: "Data Structures & Algorithms", chunks: 482 },
  { id: "dbms", name: "Database Management Systems", chunks: 311 },
  { id: "os", name: "Operating Systems", chunks: 267 },
  { id: "cn", name: "Computer Networks", chunks: 198 },
  { id: "toc", name: "Theory of Computation", chunks: 0 },
  { id: "se", name: "Software Engineering", chunks: 0 },
];

const SEED_MESSAGES = {
  dsa: [
    { role: "user", text: "What's the difference between a stack and a queue?" },
    {
      role: "assistant",
      text:
        "A stack is LIFO (last in, first out) — the most recently added item is the first one removed, like a pile of plates. A queue is FIFO (first in, first out) — items are removed in the order they were added, like a line at a counter.",
      source: "unit3_notes.pdf · p.14",
    },
  ],
};

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5.2" stroke="#8b8b8b" strokeWidth="1.4" />
      <path d="M11 11L14.2 14.2" stroke="#8b8b8b" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
function ChevronDown() {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 6l5 5 5-5" stroke="#8b8b8b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function FileIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M9.5 1.5H3a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5.5L9.5 1.5Z" stroke="#8b8b8b" strokeWidth="1.2" />
      <path d="M9.5 1.5V5a.5.5 0 0 0 .5.5h3.5" stroke="#8b8b8b" strokeWidth="1.2" />
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState("home");
  const [activeSubject, setActiveSubject] = useState("dsa");
  const [search, setSearch] = useState("");
  const [files, setFiles] = useState([]);
  const [messagesBySubject, setMessagesBySubject] = useState(SEED_MESSAGES);
  const [draft, setDraft] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [heroIn, setHeroIn] = useState(false);
  const [visibleIds, setVisibleIds] = useState(new Set());
  const fileInputRef = useRef(null);
  const cardRefs = useRef({});
  const subjectsSectionRef = useRef(null);

  const subject = SUBJECTS.find((s) => s.id === activeSubject);
  const messages = messagesBySubject[activeSubject] || [];
  const filteredSubjects = SUBJECTS.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const t = setTimeout(() => setHeroIn(true), 40);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (view !== "home") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.id;
            setVisibleIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    Object.values(cardRefs.current).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [view, filteredSubjects.length]);

  function scrollToSubjects() {
    subjectsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openSubject(id) {
    setActiveSubject(id);
    setView("chat");
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList)
      .filter((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"))
      .map((f) => ({ name: f.name, size: f.size, id: `${f.name}-${f.size}-${Date.now()}-${Math.random()}` }));
    if (incoming.length) setFiles((prev) => [...incoming, ...prev]);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  }

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    setMessagesBySubject((prev) => ({ ...prev, [activeSubject]: [...(prev[activeSubject] || []), { role: "user", text }] }));
    setDraft("");
    setTimeout(() => {
      setMessagesBySubject((prev) => ({
        ...prev,
        [activeSubject]: [
          ...(prev[activeSubject] || []),
          { role: "assistant", text: "Retrieval and answer generation aren't wired up yet — this is a placeholder so the flow can be demoed end to end.", placeholder: true },
        ],
      }));
    }, 500);
  }

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div style={styles.page}>
      <style>{`
        * { box-sizing: border-box; }
        button { font-family: inherit; }
        ::placeholder { color: #7a7a7a; }
        .gh-btn-primary {
          background: #5DD62C;
          color: #0F0F0F;
          border: 1px solid transparent;
          font-weight: 600;
          font-size: 14px;
          padding: 9px 20px;
          border-radius: 6px;
          cursor: pointer;
          transition: background 120ms ease, color 120ms ease;
        }
        .gh-btn-primary:hover { background: #337418; color: #F8F8F8; }
        .gh-btn-primary:disabled { background: #2a3d20; color: #6b6b6b; cursor: not-allowed; }
        .gh-btn-outline {
          background: transparent;
          color: #F8F8F8;
          border: 1px solid #333;
          font-weight: 600;
          font-size: 14px;
          padding: 9px 20px;
          border-radius: 6px;
          cursor: pointer;
        }
        .gh-btn-outline:hover { border-color: #5DD62C; }
        .nav-link {
          color: #a8a8a8;
          font-size: 14px;
          padding: 6px 10px;
          border-radius: 6px;
          cursor: pointer;
          border: none;
          background: transparent;
        }
        .nav-link:hover { color: #F8F8F8; }
        .nav-link.active { color: #F8F8F8; font-weight: 600; }
        .subject-card {
          border: 1px solid #2b2b2b;
          border-radius: 8px;
          padding: 18px;
          background: #202020;
          cursor: pointer;
          text-align: left;
          transition: opacity 500ms ease, transform 500ms ease, border-color 150ms ease;
        }
        .subject-card:hover { border-color: #5DD62C; }
        .sidebar-item {
          display: flex; align-items: center; gap: 8px; width: 100%; text-align: left;
          padding: 7px 10px; border-radius: 6px; border: none; background: transparent;
          font-size: 13px; color: #d0d0d0; cursor: pointer;
        }
        .sidebar-item:hover { background: #202020; }
        .sidebar-item.active { background: #1a2a12; color: #5DD62C; font-weight: 600; }
        .scroll-cue { animation: bob 1.8s ease-in-out infinite; cursor: pointer; border: none; background: transparent; }
        @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(6px); } }
        textarea:focus, input:focus { outline: 1.5px solid #5DD62C; outline-offset: -1px; }
        @media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
      `}</style>

      <header style={styles.header}>
        <div style={styles.headerInner}>
          <span style={styles.brand}>RAG Chatbot</span>
          <nav style={{ display: "flex", gap: 4 }}>
            <button className={`nav-link ${view === "home" ? "active" : ""}`} onClick={() => setView("home")}>Home</button>
            <button className={`nav-link ${view === "upload" ? "active" : ""}`} onClick={() => setView("upload")}>Upload</button>
            <button className={`nav-link ${view === "chat" ? "active" : ""}`} onClick={() => setView("chat")}>Ask</button>
          </nav>
        </div>
      </header>

      {view === "home" && (
        <>
          <section style={styles.hero}>
            <div style={styles.heroGlow} />
            <div
              style={{
                ...styles.heroContent,
                opacity: heroIn ? 1 : 0,
                transform: heroIn ? "translateY(0)" : "translateY(14px)",
              }}
            >
              <h1 style={styles.heroTitle}>RAG integrated study chatbot</h1>
              <p style={styles.heroSub}>
                Upload your course PDFs once. Ask questions against them anytime.
              </p>
              <div style={styles.searchRow}>
                <div style={styles.searchBox}>
                  <SearchIcon />
                  <input
                    style={styles.searchInput}
                    placeholder="Search subjects..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && scrollToSubjects()}
                  />
                </div>
                <button className="gh-btn-primary" onClick={() => setView("upload")}>
                  Upload PDF
                </button>
              </div>
            </div>
            <button className="scroll-cue" style={styles.scrollCue} onClick={scrollToSubjects} aria-label="Scroll to subjects">
              <ChevronDown />
            </button>
          </section>

          <section ref={subjectsSectionRef} style={styles.subjectsSection}>
            <p style={styles.sectionLabel}>
              {search ? `Results for "${search}"` : "Existing subjects"}
            </p>
            <div style={styles.subjectGrid}>
              {filteredSubjects.map((s, i) => {
                const visible = visibleIds.has(s.id);
                return (
                  <button
                    key={s.id}
                    ref={(el) => { if (el) cardRefs.current[s.id] = el; }}
                    data-id={s.id}
                    className="subject-card"
                    style={{
                      opacity: visible ? 1 : 0,
                      transform: visible ? "translateY(0)" : "translateY(18px)",
                      transitionDelay: `${Math.min(i, 8) * 60}ms`,
                    }}
                    onClick={() => openSubject(s.id)}
                  >
                    <span style={styles.subjectName}>{s.name}</span>
                    <p style={styles.subjectMeta}>
                      {s.chunks > 0 ? `${s.chunks} chunks indexed` : "No material uploaded yet"}
                    </p>
                  </button>
                );
              })}
              {filteredSubjects.length === 0 && (
                <p style={{ color: "#8b8b8b", fontSize: 14 }}>No subjects match "{search}".</p>
              )}
            </div>
          </section>
        </>
      )}

      {view === "upload" && (
        <main style={styles.main}>
          <h1 style={styles.pageTitle}>Upload course material</h1>
          <p style={styles.pageSub}>PDFs are chunked and indexed per subject.</p>

          <div style={{ marginBottom: 16, maxWidth: 320 }}>
            <select style={styles.select} value={activeSubject} onChange={(e) => setActiveSubject(e.target.value)}>
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div
            style={{ ...styles.dropzone, borderColor: isDragging ? "#5DD62C" : "#333", background: isDragging ? "#16210e" : "#161616" }}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" accept="application/pdf" multiple style={{ display: "none" }} onChange={(e) => addFiles(e.target.files)} />
            <p style={{ margin: 0, fontSize: 14, color: "#F8F8F8" }}>
              Drag PDFs here, or <span style={{ color: "#5DD62C" }}>browse</span>
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#8b8b8b" }}>Indexed into: {subject.name}</p>
          </div>

          {files.length > 0 && (
            <div style={styles.fileList}>
              {files.map((f) => (
                <div key={f.id} style={styles.fileRow}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <FileIcon />
                    <span style={{ fontSize: 13, color: "#5DD62C" }}>{f.name}</span>
                    <span style={{ fontSize: 12, color: "#8b8b8b" }}>{formatSize(f.size)}</span>
                  </div>
                  <span style={styles.pill}>Queued</span>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {view === "chat" && (
        <div style={styles.chatLayout}>
          <aside style={styles.sidebar}>
            <p style={styles.sidebarLabel}>Subjects</p>
            {SUBJECTS.map((s) => (
              <button key={s.id} className={`sidebar-item ${s.id === activeSubject ? "active" : ""}`} onClick={() => setActiveSubject(s.id)}>
                {s.name}
              </button>
            ))}
          </aside>

          <main style={styles.chatMain}>
            <div style={styles.chatHeader}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{subject.name}</span>
            </div>

            <div style={styles.chatThread}>
              {messages.length === 0 && <p style={{ color: "#8b8b8b", fontSize: 14 }}>No questions asked yet for this subject.</p>}
              {messages.map((m, i) => (
                <div
                  key={i}
                  style={{
                    ...styles.bubble,
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    background: m.role === "user" ? "#1a2a12" : "#202020",
                    border: m.role === "user" ? "1px solid #337418" : "1px solid #2b2b2b",
                  }}
                >
                  <p style={{ margin: 0, fontSize: 14, color: "#F8F8F8", lineHeight: 1.5 }}>{m.text}</p>
                  {m.source && <p style={{ margin: "6px 0 0", fontSize: 12, color: "#8b8b8b" }}>Source: {m.source}</p>}
                  {m.placeholder && <p style={{ margin: "6px 0 0", fontSize: 12, color: "#d29922" }}>Placeholder — not yet connected to retrieval</p>}
                </div>
              ))}
            </div>

            <div style={styles.composer}>
              <textarea
                style={styles.textarea}
                rows={1}
                placeholder={`Ask something about ${subject.name}...`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              />
              <button className="gh-btn-primary" disabled={!draft.trim()} onClick={sendMessage}>Ask</button>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0F0F0F",
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
    color: "#F8F8F8",
  },
  header: { background: "#0F0F0F", borderBottom: "1px solid #202020", position: "sticky", top: 0, zIndex: 10 },
  headerInner: { maxWidth: 1100, margin: "0 auto", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  brand: { color: "#F8F8F8", fontWeight: 700, fontSize: 15 },

  hero: {
    position: "relative",
    minHeight: "calc(100vh - 51px)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 24px",
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    top: "30%",
    left: "50%",
    width: 700,
    height: 700,
    transform: "translate(-50%, -50%)",
    background: "radial-gradient(circle, rgba(93,214,44,0.16) 0%, rgba(93,214,44,0) 65%)",
    pointerEvents: "none",
  },
  heroContent: {
    position: "relative",
    textAlign: "center",
    maxWidth: 680,
    transition: "opacity 700ms ease, transform 700ms ease",
  },
  heroTitle: { fontSize: "clamp(34px, 5.5vw, 56px)", fontWeight: 800, margin: "0 0 14px", lineHeight: 1.1, letterSpacing: "-0.02em" },
  heroSub: { fontSize: 17, color: "#a8a8a8", margin: "0 0 32px", lineHeight: 1.5 },
  searchRow: { display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" },
  searchBox: {
    display: "flex", alignItems: "center", gap: 8,
    background: "#161616", border: "1px solid #2b2b2b", borderRadius: 6,
    padding: "0 14px", width: 320,
  },
  searchInput: { flex: 1, background: "transparent", border: "none", color: "#F8F8F8", fontSize: 14, padding: "10px 0" },
  scrollCue: { position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)" },

  subjectsSection: { maxWidth: 1100, margin: "0 auto", padding: "60px 24px 80px" },
  sectionLabel: { fontSize: 13, color: "#8b8b8b", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 16px" },
  subjectGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 },
  subjectName: { fontSize: 14, fontWeight: 600, color: "#F8F8F8", display: "block" },
  subjectMeta: { fontSize: 12, color: "#8b8b8b", margin: "6px 0 0" },

  main: { maxWidth: 1100, margin: "0 auto", padding: "32px 24px" },
  pageTitle: { fontSize: 22, fontWeight: 700, margin: "0 0 4px" },
  pageSub: { fontSize: 14, color: "#8b8b8b", margin: "0 0 24px" },
  select: { width: "100%", padding: "8px 10px", fontSize: 14, borderRadius: 6, border: "1px solid #2b2b2b", background: "#161616", color: "#F8F8F8" },
  dropzone: { border: "1px dashed #333", borderRadius: 8, padding: "36px 20px", textAlign: "center", cursor: "pointer", maxWidth: 640 },
  fileList: { marginTop: 20, border: "1px solid #2b2b2b", borderRadius: 8, maxWidth: 640, overflow: "hidden" },
  fileRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderBottom: "1px solid #2b2b2b", background: "#161616" },
  pill: { fontSize: 11, padding: "2px 8px", borderRadius: 999, background: "#202020", border: "1px solid #2b2b2b", color: "#a8a8a8" },

  chatLayout: { display: "flex", height: "calc(100vh - 51px)" },
  sidebar: { width: 240, borderRight: "1px solid #202020", padding: "16px 10px", flexShrink: 0, overflowY: "auto" },
  sidebarLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "#8b8b8b", padding: "0 10px", margin: "0 0 8px" },
  chatMain: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0 },
  chatHeader: { padding: "12px 20px", borderBottom: "1px solid #202020" },
  chatThread: { flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 12 },
  bubble: { maxWidth: "70%", borderRadius: 8, padding: "10px 14px" },
  composer: { display: "flex", gap: 8, padding: "14px 20px", borderTop: "1px solid #202020", alignItems: "flex-end" },
  textarea: { flex: 1, resize: "none", padding: "9px 12px", fontSize: 14, borderRadius: 6, border: "1px solid #2b2b2b", background: "#161616", color: "#F8F8F8", fontFamily: "inherit", lineHeight: 1.4 },
};