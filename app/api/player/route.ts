import { NextRequest, NextResponse } from 'next/server'

const ALLOWED_HOSTS = new Set([
  'desustream.net',
  'desustream.info',
  'desustream.me',
  'desustream.com',
])

function isAllowedUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    const host = parsed.hostname.toLowerCase()
    if (!ALLOWED_HOSTS.has(host) && !host.endsWith('.desustream.net')) return null
    return parsed
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get('url')?.trim() || ''
  const target = isAllowedUrl(rawUrl)

  if (!target) {
    return NextResponse.json(
      { error: 'Invalid or disallowed player URL.' },
      { status: 400 }
    )
  }

  try {
    const res = await fetch(target.toString(), {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Referer: 'https://otakudesu.host/',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      cache: 'no-store',
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream player error (${res.status}).` },
        { status: 502 }
      )
    }

    let html = await res.text()
    const baseDir = new URL('.', target.toString()).toString()
    const inject = `<base href="${baseDir}">\n<meta name="referrer" content="no-referrer">`

    if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${inject}`)
    } else {
      html = `<head>${inject}</head>${html}`
    }

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Referrer-Policy': 'no-referrer',
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to proxy player.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
