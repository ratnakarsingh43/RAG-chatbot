# RAG-Based Revision Chatbot for AKTU Students

## The Problem

Most AKTU study material — especially for electives like Compiler Design, Constitution of India, or Machine Learning Techniques — exists as handwritten lecture notes, not typed text. Students often revise the night before an exam with a 60-page scanned PDF and no easy way to query it. This project builds a tool that lets students browse curated subject notes and ask questions directly, getting answers grounded in the actual material rather than a generic LLM response.

## Scope (intentionally limited, by design)

This is not an open platform where anyone uploads any PDF. It's a curated set of AKTU subject notes — content selected and reviewed by us — served through a chatbot. That scope cut is deliberate: it removes the hardest reliability problems (arbitrary handwriting quality, unvetted content, abuse) so the project can focus on demonstrating the actual RAG engineering, not building a production content-moderation system.

## Architecture

**Ingestion pipeline** (offline, one-time per subject):
1. PDF page rendered to an image (PyMuPDF)
2. Image sent to a vision-language model (Gemini) for transcription — not classic OCR, because these are genuinely handwritten notes and a VLM handles messy handwriting far better than character-level OCR
3. Transcription follows strict formatting rules: markdown headings for section boundaries, `[DIAGRAM]` placeholders where figures appear (diagrams aren't embedded — students are pointed back to the page number), `[UNCLEAR]` flags on anything the model wasn't confident about
4. Flagged-uncertain sections get a manual review pass against the source image — not full page-by-page proofreading, which doesn't scale, but a targeted audit of what the model itself flagged as uncertain

**Chunking:**
- All pages of a document are transcribed and concatenated in order first — chunking cannot operate page-by-page in isolation, because a single topic section often spans multiple pages
- Text is split into chunks at heading boundaries only (not fixed word counts), so each chunk represents one coherent topic rather than an arbitrary slice of text
- Each chunk carries: heading, text, subject, unit, and page number — the page number lets the chatbot point students back to the source ("see page 12") for anything it can't fully answer, like diagram content

**Retrieval and serving — two separate features, not one:**
- **Q&A chatbot** (the core feature): student question → embedded → top-k similarity search against that subject's FAISS index → relevant chunks fed to an LLM → grounded answer. This is why a student would actually use the tool.
- **Flashcard / practice question generator** (secondary, button-triggered): iterates across all chunks in a unit and generates a question per chunk/topic, giving broad coverage rather than similarity-searched relevance.

**Storage:** one FAISS index per subject (not one global index), so retrieval is naturally scoped and notes stay organized the way a student already thinks about them — by subject, then by unit.

## Key engineering decisions worth highlighting

- **Raw embeddings + FAISS instead of LangChain/LlamaIndex** — deliberately avoiding framework abstraction so the actual retrieval mechanics are understood and built, not just wired together.
- **VLM (Gemini) over traditional OCR** — because these are handwritten notes with diagrams and mixed structure; classic OCR engines aren't built for that, and a general-purpose VLM already existed rather than needing a custom model trained from scratch.
- **Cost-aware model routing** — transcription is a simple task, so it runs on the cheap/free tier rather than a top-tier model; this was a deliberate cost decision, not a default.
- **Diagrams are referenced, not reproduced** — the system stays entirely text-based end to end; diagrams get a `[DIAGRAM]` placeholder plus a page reference rather than trying to embed or describe images, which would require a whole separate multimodal retrieval system for a feature that isn't core to the Q&A use case.
- **Manual review is scoped to flagged content, not exhaustive** — a deliberate tradeoff between correctness guarantees and what's actually feasible to review for ~400 pages across a semester's subjects.

## Current status

- Ingestion pipeline is built and tested end-to-end: PDF → per-page image → Gemini transcription, verified against real handwritten AKTU pages (headings, diagrams, and multi-page sections all transcribing correctly)
- Chunking logic is built: concatenates a full document, tracks page offsets, and splits on markdown headings into structured chunks with page numbers attached
- Currently debugging an edge case in chunking (a heading present in one transcription run didn't appear in a re-run — a reminder that LLM output isn't fully deterministic, which is itself a real finding worth mentioning to the jury as a known system characteristic, not a hidden flaw)

## What's left to build

1. Finish validating chunking against a full real subject (not just a 4-page test slice)
2. Embedding step (sentence-transformers, MiniLM) + FAISS index construction per subject
3. Retrieval sanity-check phase: run a handful of known questions against the index and verify the right chunks come back, before adding any generation
4. Wire retrieved chunks into an LLM call for actual grounded Q&A
5. Build the flagged-review tool (image + transcription shown side by side) to make the manual QA step usable rather than done ad hoc
6. Flashcard/question generation feature (separate code path from Q&A)
7. Frontend (React/Vite) and FastAPI backend to actually serve this as a usable site
8. Ingest and review the remaining subjects for this semester

## What the finished product looks like

A student picks a subject from a small curated list, browses notes by unit, and chats with a subject-scoped assistant that answers direct questions ("what is multiplexing", "differentiate X and Y") grounded in the actual notes — with page references when it can't fully cover something like a diagram. A separate button generates a set of short-answer, viva-style, or long-answer practice questions for a chosen unit, for active revision rather than passive re-reading.