# FiksID

FiksID is an AI-powered web app that generates fictional Indonesian-style KTP cards from free-text character descriptions.

The app uses:
- Qwen for structured character data generation
- Wan for character portrait generation
- Next.js App Router for frontend and API routes

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- pnpm

## Environment Variables

Copy `.env.example` to `.env.local` and provide valid values.

Required:
- `DASHSCOPE_API_KEY`

Optional (with defaults):
- `DASHSCOPE_BASE_URL` (default: `https://dashscope-intl.aliyuncs.com`)
- `DASHSCOPE_QWEN_MODEL` (default: `qwen3-max`)
- `DASHSCOPE_WAN_MODEL` (default: `wan2.2-t2i-plus`)

## Local Development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Quality Checks

```bash
pnpm lint
pnpm build
```

## API Routes

- `POST /api/generate-data`
- `POST /api/generate-image`
- `GET /api/generate-image/poll?taskId=...`

## Notes

- Keep `DASHSCOPE_API_KEY` server-side only.
- Wan model availability can differ by account and region. If image generation fails with `Model not exist`, set `DASHSCOPE_WAN_MODEL` to a model available in your DashScope project.
