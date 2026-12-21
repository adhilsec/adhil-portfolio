import {readFileSync} from 'node:fs'
const initial = JSON.parse(readFileSync(new URL('../initial.json', import.meta.url), 'utf8'))

const headers = {
  apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  Authorization: 'Bearer ' + process.env.SUPABASE_SERVICE_ROLE_KEY,
  'Content-Type': 'application/json',
}

function validShape(value) {
  return value && Object.entries(initial).every(([key, original]) => {
    const next = value[key]
    return typeof original === 'string'
      ? typeof next === 'string'
      : Array.isArray(next) && next.every(row => Array.isArray(row) && row.length === 3 && row.every(item => typeof item === 'string'))
  })
}

async function readContent() {
  try {
    const response = await fetch(process.env.SUPABASE_URL + '/rest/v1/portfolio_content?id=eq.1&select=content', {headers})
    if (!response.ok) return initial
    const rows = await response.json()
    return rows[0]?.content ?? initial
  } catch {
    return initial
  }
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return response.status(500).json({error:'Supabase environment variables are missing'})
  try {
    if (request.method === 'GET') {
      if (request.headers.authorization?.startsWith('Basic ')) {
        const decoded = Buffer.from(request.headers.authorization.slice(6), 'base64').toString()
        const separator = decoded.indexOf(':')
        if (separator < 0 || decoded.slice(0, separator) !== process.env.ADMIN_USER || decoded.slice(separator + 1) !== process.env.ADMIN_PASSWORD) return response.status(403).json({error:'Unauthorized'})
      }
      return response.status(200).json(await readContent())
    }
    if (request.method !== 'PUT') return response.status(405).json({error:'Method not allowed'})
    const auth = request.headers.authorization?.startsWith('Basic ') ? Buffer.from(request.headers.authorization.slice(6), 'base64').toString() : ''
    const separator = auth.indexOf(':')
    if (separator < 0 || auth.slice(0, separator) !== process.env.ADMIN_USER || auth.slice(separator + 1) !== process.env.ADMIN_PASSWORD) return response.status(403).json({error:'Unauthorized'})
    const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body
    if (!validShape(body)) return response.status(400).json({error:'Invalid content'})
    const upsert = await fetch(process.env.SUPABASE_URL + '/rest/v1/portfolio_content', {
      method:'POST', headers:{...headers, Prefer:'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify({id:1,content:body}),
    })
    if (!upsert.ok) return response.status(502).json({error:'Supabase write failed', details:await upsert.text()})
    return response.status(200).json(body)
  } catch { return response.status(500).json({error:'Content service unavailable'}) }
}
