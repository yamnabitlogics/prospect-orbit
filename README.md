# AI Sales Navigator Assistant (Demo)

A lightweight demo sales platform inspired by LinkedIn Sales Navigator, enhanced with AI-powered lead research, scoring, and outreach generation.

**No Docker. No PostgreSQL. No auth. Just SQLite.**

## Quick Start

```bash
npm install
npx prisma db push
npm run db:seed    # optional — loads 50 companies + 100 leads
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

- **Dashboard** — KPIs, pipeline chart, recent activity
- **Leads** — Searchable, sortable, filterable table with lead scores
- **Lead Details** — Company info, pain points, buying signals, AI summary, notes
- **Import** — One-click "Load Demo Sales Navigator Data" (~40 leads)
- **Email Generator** — Cold email, follow-up, CTA with copy buttons
- **Pipeline** — Drag-and-drop Kanban board (7 stages)
- **Global Search** — Search leads and companies from the header
- **AI Features** — Uses OpenAI if `OPENAI_API_KEY` is set, otherwise returns realistic mock responses

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui-style components
- Prisma + SQLite
- React Hook Form + Zod (ready for forms)
- Framer Motion + Recharts
- OpenAI API (optional)

## Database Models

| Model | Description |
|-------|-------------|
| Company | Company profiles with industry, pain points, AI summary |
| Lead | Contacts with scores, buying signals, pipeline stage |
| Email | Generated email history |
| Activity | Activity timeline |
| PipelineStage | Enum: NEW → WON/LOST |

## Optional: OpenAI

Add your key to `.env`:

```
OPENAI_API_KEY=sk-your-key-here
```

Without it, the app uses built-in mock AI responses — perfect for demos.

## Project Structure

```
app/           # Next.js pages and API routes
components/    # UI components and layout
lib/           # Prisma client, AI service, utilities, demo data
prisma/        # Schema, seed script, SQLite database
types/         # TypeScript types
hooks/         # Custom React hooks (extend as needed)
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npx prisma db push` | Sync database schema |
| `npm run db:seed` | Seed 50 companies + 100 leads |

## License

MIT — Demo project for educational purposes.
