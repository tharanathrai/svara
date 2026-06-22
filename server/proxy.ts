// Thin key-hiding proxy as a Vite dev middleware. The GROQ_API_KEY never reaches
// the browser. Groq is OpenAI-compatible; we use its JSON mode so the contract in
// docs/AGENT.md holds. See docs/ARCHITECTURE.md §5.
//
// Swapped from Anthropic → Groq (free tier). To go back, change ENDPOINT/MODEL and
// the request/response shape; the client contract ({ text }) stays the same.

import type { Plugin } from 'vite'
import { SYSTEM_PROMPT } from '../src/agent/prompts'

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile' // fast + smart enough for the subtext read

// Per docs/AGENT.md §8: more personality for spar, more consistency elsewhere.
function temperatureFor(mode: string): number {
  return mode === 'spar' ? 0.7 : 0.4
}

function readBody(req: import('http').IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (c) => (data += c))
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

export function groqProxy(env: Record<string, string>): Plugin {
  const key = env.GROQ_API_KEY
  return {
    name: 'svara-groq-proxy',
    configureServer(server) {
      server.middlewares.use('/api/agent', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'POST only' }))
          return
        }
        if (!key) {
          res.statusCode = 500
          res.end(
            JSON.stringify({
              error: 'GROQ_API_KEY missing. Add it to .env (see .env.example).',
            }),
          )
          return
        }
        try {
          const { mode, user } = JSON.parse(await readBody(req)) as {
            mode: string
            user: string
          }
          const upstream = await fetch(ENDPOINT, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${key}`,
            },
            body: JSON.stringify({
              model: MODEL,
              max_tokens: 600,
              temperature: temperatureFor(mode),
              response_format: { type: 'json_object' },
              messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: user },
              ],
            }),
          })
          if (!upstream.ok) {
            const detail = await upstream.text().catch(() => '')
            res.statusCode = 502
            res.end(
              JSON.stringify({ error: `groq ${upstream.status}`, detail }),
            )
            return
          }
          const data = (await upstream.json()) as {
            choices: { message: { content: string } }[]
          }
          const text = data.choices?.[0]?.message?.content ?? ''
          res.statusCode = 200
          res.end(JSON.stringify({ text }))
        } catch (err) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: String(err) }))
        }
      })
    },
  }
}
