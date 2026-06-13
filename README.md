# CV Optimizer

> Local-first CV builder with optional AI enhancement via Ollama. Your data never leaves your machine.

![CV Optimizer](https://img.shields.io/badge/version-0.1.0-blue) ![Next.js](https://img.shields.io/badge/Next.js-16-black) ![License](https://img.shields.io/badge/license-MIT-green)

---

## Features

- **6 professional templates** — Modern, Classic, Minimal, Tech, Executive, Creative
- **AI-powered section enhancement** — local Ollama integration (100% optional, no API key needed)
- **PDF export** — Puppeteer-based, pixel-perfect A4 output matching the in-browser preview
- **DOCX export** — Word-compatible format via html-to-docx
- **Version history** — save and restore any snapshot of your CV
- **Photo support** — upload a profile photo displayed on the CV
- **Color palettes & typography** — full visual customization without touching CSS
- **100% local** — no accounts, no cloud sync, no tracking; all state lives in `localStorage`
- **Dark / light mode**

---

## Quick Start

### Option A — Docker (recommended)

Requirements: [Docker Desktop](https://www.docker.com/products/docker-desktop/)

```bash
git clone https://github.com/D4vdth/open-cv.git
cd open-cv
DOCKER_BUILDKIT=1 docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000)

> The first build downloads system Chromium (~200 MB) and all Node dependencies. Subsequent builds use BuildKit layer cache and are much faster.

### Option B — Local Development

Requirements: [Node.js 22](https://nodejs.org/), [pnpm 11](https://pnpm.io/installation)

```bash
git clone https://github.com/D4vdth/open-cv.git
cd open-cv
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## AI Features (optional)

The app is fully functional without AI. To enable the **✨ section enhancement** button:

1. Install [Ollama](https://ollama.com)
2. Pull a model:
   ```bash
   ollama pull llama3.2
   ```
3. In the app: **Settings → Ollama Configuration** → set the endpoint and model

**Recommended models:**

| Model | Speed | Quality | VRAM |
|---|---|---|---|
| `llama3.2` | Fast | Good | ~4 GB |
| `llama3.1:8b` | Medium | High | ~6 GB |
| `mistral` | Fast | Good | ~4 GB |

> Without Ollama, the app falls back to regex-based CV extraction from uploaded PDFs.

---

## Usage Guide

### Creating a CV

1. **Home page** → choose *Create from scratch* or *Import from PDF*
2. Select a **template** from the available styles
3. Fill in your information across the **Info, Experience, Education, Projects, Skills** tabs
4. Use the **Design** tab to pick colors, fonts, and layout
5. Click **Export → Download PDF** to generate a pixel-perfect A4 PDF

### Saving & Versions

- **Save** — stores a named snapshot in `localStorage` (persists across browser sessions)
- **Save Version** — creates a timestamped restore point; accessible from the version history panel
- **Saved CVs** — accessible from the home page; click any card to reopen in the editor

### Keyboard Tips

- Switch editor tabs with the tab bar (Info / Experience / Education / Projects / Skills / Design)
- The preview panel on the right updates in real time as you type

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4, shadcn/ui (Radix UI) |
| State | Zustand 5 (localStorage persistence) |
| PDF export | Puppeteer + system Chromium |
| DOCX export | html-to-docx |
| AI | Local Ollama (llama3.2 default) |
| Package manager | pnpm 11 (corepack) |
| Container | Docker — node:22-slim, multi-stage build |

---

## Project Structure

```
cv-optimizer/
├── app/                        # Next.js App Router
│   ├── page.tsx                # Landing page (template selection)
│   ├── editor/page.tsx         # CV editor
│   ├── settings/page.tsx       # Ollama configuration
│   ├── print/[id]/page.tsx     # Headless print page (used by Puppeteer)
│   └── api/
│       ├── pdf/route.ts        # PDF generation (Puppeteer)
│       └── word/route.ts       # DOCX generation
├── components/
│   ├── editor/CVEditor.tsx     # Main editor component
│   ├── templates/CVTemplate.tsx# 6 layout templates
│   └── upload/CVUploadFlow.tsx # PDF upload + AI extraction
├── hooks/useAppStore.ts        # Zustand store (all app state)
├── lib/
│   ├── ollama-client.ts        # Ollama API client
│   ├── print-store.ts          # In-memory store for Puppeteer print data (TTL 5 min)
│   └── cv-renderer.tsx         # Shared React renderer (preview + PDF)
├── types/cv.ts                 # CVData, CVStyles, TemplateType, etc.
├── Dockerfile                  # Multi-stage build (builder + runner)
└── docker-compose.yml          # App (port 3000) + Ollama (port 11434)
```

---

## Docker Details

The Dockerfile uses a two-stage build:

- **Builder** (`node:22-slim`): pnpm via corepack, `pnpm fetch --frozen-lockfile` with BuildKit cache mount, Next.js `standalone` output
- **Runner** (`node:22-slim`): installs system `chromium` + fonts; runs as non-root `nextjs` user (uid=1001)

Security hardening in `docker-compose.yml`: `cap_drop: ALL`, `cap_add: SYS_PTRACE`, `no-new-privileges`, `tmpfs /tmp`, pinned Ollama image.

---

## Contributing

This is an early-stage project (v0.1). Issues and PRs are welcome.

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes following [Conventional Commits](https://www.conventionalcommits.org/)
4. Open a pull request

---

## License

MIT
