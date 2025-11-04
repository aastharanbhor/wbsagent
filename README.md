# Agentic AI Project Planner

Single-page React + Tailwind + shadcn-style UI to ask an AI agent to generate a WBS and project completion forecast.

## Tech Stack
- React 18 + Vite + TypeScript
- TailwindCSS
- Minimal shadcn-style components (Button, Card, Textarea, Loader)

## Features
- Header with title: "Agentic AI Project Planner"
- Chat section: textarea + "Ask Agent" button
- Calls backend at `http://127.0.0.1:8000/ask_agent/` with `{ user_query }`
- Results section:
  - WBS tree view parsed from AI text
  - Forecasted completion time extracted from AI text
  - Raw AI response
- Loading spinner while waiting
- Responsive for desktop and tablet

## Running Locally
1. Install dependencies
   ```bash
   npm install
   ```
2. Start the dev server
   ```bash
   npm run dev
   ```
3. Open the printed local URL (usually http://localhost:5173)

## Backend Endpoint
The UI sends:
```ts
await fetch("http://127.0.0.1:8000/ask_agent/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ user_query: message }),
})
```
It expects a JSON response containing a `response` string. If you use a different host/port, update the URL in `src/App.tsx`.

## Notes
- If you encounter CORS issues, enable CORS on your backend for `http://localhost:5173`.
- Tailwind IntelliSense warnings in editors are normal until the dev server runs.
