/* ============================================================
   dsh-plugins · news feed parser & safe markdown renderer
   ============================================================ */

export interface NewsRelease {
  id: string
  date: string
  title: string
  version: string
  summary?: string
  html: string
  categories: string[]
  contributors: string[]
}

export interface NewsFeed {
  noticeHtml: string
  releases: NewsRelease[]
}

const NEWS_API_URL = '/api/news.md'

const ALERT_LABELS: Record<string, string> = {
  note: 'NOTE',
  tip: 'TIP',
  important: 'IMPORTANT',
  warning: 'WARNING',
  caution: 'CAUTION',
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sanitizeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim()
  if (!/^https?:\/\//i.test(trimmed)) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return escapeHtml(parsed.toString())
  } catch {
    return null
  }
}

function renderInline(raw: string, contributorSet?: Set<string>): string {
  const tokens: string[] = []
  const stash = (html: string): string => {
    const index = tokens.length
    tokens.push(html)
    return `\u0000${index}\u0000`
  }

  let text = raw.replace(/`([^`]+)`/g, (_match, code: string) => {
    return stash(`<code>${escapeHtml(code)}</code>`)
  })

  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label: string, url: string) => {
    const safeUrl = sanitizeUrl(url)
    const renderedLabel = escapeHtml(label)
    if (!safeUrl) return renderedLabel
    return stash(
      `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${renderedLabel}</a>`,
    )
  })

  text = text.replace(/>!([\s\S]+?)!</g, (_match, inner: string) => {
    const escapedInner = escapeHtml(inner)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    return stash(`<mark>${escapedInner}</mark>`)
  })

  text = escapeHtml(text)
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  text = text.replace(
    /(^|[\s,，、;(（])@([a-zA-Z0-9][a-zA-Z0-9_-]{1,38})(?![a-zA-Z0-9_/-])/g,
    (_match, prefix: string, handle: string) => {
      if (contributorSet) contributorSet.add(handle)
      return `${prefix}<span class="contributor-tag">@${handle}</span>`
    },
  )

  return text.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => {
    return tokens[Number(index)] ?? ''
  })
}

function renderMarkdownBlock(
  lines: string[],
  categories: Set<string>,
  contributorSet: Set<string>,
): string {
  const out: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i] ?? ''
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    const headingMatch = trimmed.match(/^(#{4,6})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1]?.length ?? 4
      const label = (headingMatch[2] ?? '').trim()
      if (level === 4 && label) categories.add(label)
      out.push(`<h${level}>${renderInline(label, contributorSet)}</h${level}>`)
      i += 1
      continue
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        quoteLines.push((lines[i] ?? '').trim().replace(/^>\s?/, ''))
        i += 1
      }
      const alertMatch = quoteLines[0]?.match(/^\[!(note|tip|important|warning|caution)\]$/i)
      if (alertMatch) {
        const kind = (alertMatch[1] ?? 'note').toLowerCase()
        const title = ALERT_LABELS[kind] ?? 'NOTE'
        const body = quoteLines
          .slice(1)
          .filter((l) => l.trim().length > 0)
          .map((l) => `<p>${renderInline(l, contributorSet)}</p>`)
          .join('\n')
        out.push(
          `<div class="markdown-alert markdown-alert-${kind}">` +
            `<p class="markdown-alert-title">${title}</p>\n${body}</div>`,
        )
      } else {
        const body = quoteLines
          .filter((l) => l.trim().length > 0)
          .map((l) => `<p>${renderInline(l, contributorSet)}</p>`)
          .join('\n')
        out.push(`<blockquote>${body}</blockquote>`)
      }
      continue
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? '').trim())) {
        const content = (lines[i] ?? '').trim().replace(/^[-*]\s+/, '')
        items.push(`<li>${renderInline(content, contributorSet)}</li>`)
        i += 1
      }
      out.push(`<ul>\n${items.join('\n')}\n</ul>`)
      continue
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? '').trim())) {
        const content = (lines[i] ?? '').trim().replace(/^\d+\.\s+/, '')
        items.push(`<li>${renderInline(content, contributorSet)}</li>`)
        i += 1
      }
      out.push(`<ol>\n${items.join('\n')}\n</ol>`)
      continue
    }

    const paraLines: string[] = []
    while (i < lines.length) {
      const cur = (lines[i] ?? '').trim()
      if (!cur || /^#{4,6}\s+/.test(cur) || cur.startsWith('>') || /^[-*]\s+/.test(cur)) {
        break
      }
      if (/^\d+\.\s+/.test(cur)) break
      paraLines.push(cur)
      i += 1
    }
    out.push(`<p>${paraLines.map((l) => renderInline(l, contributorSet)).join('<br />')}</p>`)
  }

  return out.join('\n')
}

function extractVersion(title: string): string {
  const releaseMatch = title.match(/DeepSeek Harness\s+([^\s]+)\s+发布/i)
  if (releaseMatch?.[1]) return releaseMatch[1]
  const fallbackMatch = title.match(/\bv?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\b/)
  return fallbackMatch?.[1] ?? ''
}

function slugifyReleaseId(date: string, title: string, version: string, idx: number): string {
  const datePart = date.replace(/\//g, '-') || 'undated'
  const rawTail = version || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const tail = rawTail.replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '')
  return `${datePart}-${tail || idx}`
}

export function parseNewsMarkdown(markdown: string): NewsFeed {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const noticeLines: string[] = []
  const releases: NewsRelease[] = []

  let currentDate = ''
  let currentTitle = ''
  let bodyLines: string[] = []
  let seenDate = false

  const flushRelease = () => {
    if (!currentTitle) return
    const highlightMatch = currentTitle.match(/>!([\s\S]+?)!</)
    const summary = highlightMatch?.[1]?.trim()
    const cleanTitle = currentTitle.replace(/>!([\s\S]+?)!</g, '').trim()
    const categories = new Set<string>()
    const contributorSet = new Set<string>()
    const bodyHtml = renderMarkdownBlock(bodyLines, categories, contributorSet)
    const leadHtml = summary ? `<p><mark>${escapeHtml(summary)}</mark></p>\n` : ''
    const version = extractVersion(cleanTitle)
    const id = slugifyReleaseId(currentDate, cleanTitle, version, releases.length)
    releases.push({
      id,
      date: currentDate,
      title: cleanTitle,
      version,
      summary,
      html: `${leadHtml}${bodyHtml}`,
      categories: [...categories],
      contributors: [...contributorSet],
    })
    currentTitle = ''
    bodyLines = []
  }

  for (const line of lines) {
    const h2Match = line.match(/^##\s+(.+)$/)
    if (h2Match) {
      flushRelease()
      seenDate = true
      currentDate = (h2Match[1] ?? '').trim()
      continue
    }

    const h3Match = line.match(/^###\s+(.+)$/)
    if (h3Match) {
      flushRelease()
      seenDate = true
      currentTitle = (h3Match[1] ?? '').trim()
      continue
    }

    if (!seenDate) {
      if (!line.startsWith('# ')) noticeLines.push(line)
      continue
    }

    if (currentTitle) {
      bodyLines.push(line)
    }
  }

  flushRelease()

  const noticeHtml = renderMarkdownBlock(noticeLines, new Set<string>(), new Set<string>())
  return { noticeHtml, releases }
}

export async function fetchNewsFeed(): Promise<NewsFeed> {
  const res = await fetch(NEWS_API_URL)
  if (!res.ok) {
    throw new Error(`Failed to fetch ${NEWS_API_URL}: ${res.status}`)
  }
  const markdown = await res.text()
  return parseNewsMarkdown(markdown)
}

export async function fetchNewsReleases(): Promise<NewsRelease[]> {
  const feed = await fetchNewsFeed()
  return feed.releases
}
