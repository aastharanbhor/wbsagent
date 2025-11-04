import React, { useMemo, useState } from 'react'
import { Button } from './components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card'
import { Textarea } from './components/ui/textarea'
import { Loader } from './components/ui/loader'

function parseForecast(text: string): string | null {
  const lines = text.split(/\r?\n/)
  const match = lines.find(l => /(forecast|eta|completion|duration)/i.test(l))
  return match ? match.replace(/^\s*(forecast(ed)?|eta|completion|duration)\s*[:\-]?\s*/i, '') : null
}

type WbsNode = { label: string; children: WbsNode[] }

function parseWbs(text: string): WbsNode[] {
  const lines = text
    .split(/\r?\n/)
    .filter(l => /^\s*(\-|\*|\d+\.|\d+\)|[A-Za-z]\.)\s+/.test(l))

  const stack: { indent: number; node: WbsNode }[] = []
  const roots: WbsNode[] = []

  const getIndent = (l: string) => (l.match(/^\s*/)?.[0].length ?? 0)
  const clean = (l: string) => l.replace(/^\s*(\-|\*|\d+\.|\d+\)|[A-Za-z]\.)\s+/, '').trim()

  for (const raw of lines) {
    const indent = getIndent(raw)
    const node: WbsNode = { label: clean(raw), children: [] }

    while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop()

    if (!stack.length) {
      roots.push(node)
    } else {
      stack[stack.length - 1].node.children.push(node)
    }
    stack.push({ indent, node })
  }
  return roots
}

function Tree({ nodes }: { nodes: WbsNode[] }) {
  return (
    <ul className="space-y-1">
      {nodes.map((n, i) => (
        <li key={i}>
          <div className="flex items-start gap-2">
            <span className="mt-1 h-2 w-2 rounded-full bg-slate-300" />
            <span className="text-slate-700">{n.label}</span>
          </div>
          {n.children.length > 0 && (
            <div className="ml-4 mt-1 border-l border-slate-200 pl-4">
              <Tree nodes={n.children} />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function App() {
  const [message, setMessage] = useState('Create a WBS for a support project')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<string>('')

  const forecast = useMemo(() => (response ? parseForecast(response) : null), [response])
  const wbs = useMemo(() => (response ? parseWbs(response) : []), [response])

  const onAsk = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('http://127.0.0.1:8000/ask_agent/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_query: message }),
      })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      const data = await res.json()
      setResponse(typeof data?.response === 'string' ? data.response : JSON.stringify(data, null, 2))
    } catch (e: any) {
      setError(e?.message ?? 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-pm-bg">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-pm-card/90 backdrop-blur">
        <div className="container-pm py-4">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-pm-primary">Agentic AI Project Planner</h1>
          <p className="text-sm text-pm-muted">Plan projects with an AI agent. Create WBS and get completion forecasts.</p>
        </div>
      </header>

      <main className="container-pm py-6 sm:py-8 grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Ask the Agent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-start">
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g., Create a WBS for a support project"
                className="h-28"
              />
              <div className="sm:pl-3">
                <Button onClick={onAsk} disabled={loading} className="w-full sm:w-auto">
                  {loading ? (
                    <span className="inline-flex items-center gap-2"><Loader className="h-4 w-4" /> Asking…</span>
                  ) : (
                    'Ask Agent'
                  )}
                </Button>
              </div>
            </div>
            {error && (
              <div className="mt-3 text-sm text-red-600">{error}</div>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Work Breakdown Structure</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="flex items-center gap-2 text-pm-muted"><Loader className="h-4 w-4" /> Building WBS…</div>
              )}
              {!loading && wbs.length === 0 && (
                <div className="text-sm text-pm-muted">No WBS yet. Ask the agent to generate one.</div>
              )}
              {!loading && wbs.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <Tree nodes={wbs} />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Forecasted Completion</CardTitle>
            </CardHeader>
            <CardContent>
              {loading && (
                <div className="flex items-center gap-2 text-pm-muted"><Loader className="h-4 w-4" /> Forecasting…</div>
              )}
              {!loading && (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  {forecast ? (
                    <p className="text-slate-700">{forecast}</p>
                  ) : response ? (
                    <p className="text-sm text-pm-muted">No explicit forecast found. Full response shown below.</p>
                  ) : (
                    <p className="text-sm text-pm-muted">No forecast yet. Ask the agent to generate one.</p>
                  )}
                </div>
              )}

              {!loading && response && (
                <div className="mt-4">
                  <div className="text-xs font-medium text-slate-500 mb-2">Raw AI Response</div>
                  <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">{response}</pre>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
