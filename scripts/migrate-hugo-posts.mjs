#!/usr/bin/env node
/**
 * One-off migration: import old Hugo blog posts into Sanity.
 *
 * Source : <hugo-dir>/content/post/*.md   (read-only)
 * Target : Sanity `post` documents (`_id` = `hugo-<slug>`, createOrReplace, published)
 *
 * Usage (run through tsx, because it reuses sanity/lib/markdownToPortableText.ts):
 *   pnpm migrate:hugo                       # dry-run (always, unless --write is passed)
 *   pnpm migrate:hugo --dry-run --limit 5
 *   pnpm migrate:hugo --only comflowy-xxx   # repeatable
 *   SANITY_WRITE_TOKEN=... pnpm migrate:hugo --write   # real mode (token also read from .env.local)
 *
 * Flags:
 *   --write              real mode (requires SANITY_WRITE_TOKEN); without it the run is a dry-run
 *   --overwrite          real mode: also re-write posts already imported (`hugo-*` exists).
 *                        Default skips them, so a rerun after a crash resumes and never
 *                        clobbers edits made in Studio after the import.
 *   --dry-run            force dry-run (no Sanity writes, images only reachability-checked)
 *   --limit N            process only the first N posts (after filtering)
 *   --only <slug>        process only this slug (repeatable)
 *   --hugo-dir <dir>     Hugo repo root (default /Users/5km/Dev/Web/blog.hugo)
 *   --out-dir <dir>      where dry-run artifacts go (NDJSON, report.md, posts.json)
 *   --no-check-images    dry-run: skip HTTP reachability checks
 *   --recheck-images     dry-run: ignore the reachability cache
 *
 * Per-post hand-made metadata (description + cover are NOT derived automatically):
 *   scripts/hugo-migration/meta/<slug>.json
 *   { "description": "...", "cover": "<abs or repo-relative image path>", "coverAlt": "..." }
 * Real mode skips posts lacking description or cover; dry-run flags them `missingMeta`.
 *
 * @author okooo5km(十里)
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { createClient } from '@sanity/client'
import { Schema } from '@sanity/schema'
import dotenv from 'dotenv'
import { JSDOM } from 'jsdom'
import ReadingTime from 'reading-time'
import YAML from 'yaml'

// The converter relies on browser globals (DOMParser / HTMLElement).
const dom = new JSDOM('')
globalThis.DOMParser = dom.window.DOMParser
globalThis.HTMLElement = dom.window.HTMLElement
globalThis.Node = dom.window.Node

const { convertMarkdownToPortableText } = await import(
  '../sanity/lib/markdownToPortableText.ts'
)

// ---------------------------------------------------------------------------
// Editable configuration
// ---------------------------------------------------------------------------

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
)
const DEFAULT_HUGO_DIR = '/Users/5km/Dev/Web/blog.hugo'
const DEFAULT_OUT_DIR =
  '/private/tmp/claude-501/-Users-5km--claude-spares-spare-OGmtUC/579fc25c-4563-4484-adb5-8300073c48e6/scratchpad/hugo-migration'
const META_DIR = path.join(REPO_ROOT, 'scripts/hugo-migration/meta')
const CACHE_FILE = path.join(REPO_ROOT, 'scripts/.hugo-migration-cache.json')
const SANITY_API_VERSION = '2024-02-12'

/**
 * Old category (lower-cased, trimmed) -> title of an EXISTING Sanity category
 * (resolved to its _id at runtime), or null to drop it.
 * No categories are created: an unmapped name, or a title that does not exist in
 * Sanity, is a hard error (dry-run report ERRORS section + exit 1; real mode aborts).
 */
const CATEGORY_MAP = {
  // embedded
  ble: '嵌入式开发',
  arduino: '嵌入式开发',
  platformio: '嵌入式开发',
  elec: '嵌入式开发',
  stm32: '嵌入式开发',
  // blog / life
  blog: '博客',
  life: '生活',
  '30days': '生活',
  // dev
  'macos 开发': 'macOS 开发',
  macos: 'macOS',
  vapor: 'Vapor Web 开发',
  develop: '笔记', // fallback; most Develop posts are routed by SLUG_CATEGORY
  // AI
  ai: 'AI',
  ai技术: 'AI',
  // misc
  tools: '工具',
  web: 'Web',
  vue: 'Web',
  contemplation: '思考',
  // -> 笔记
  python: '笔记',
  algorithm: '笔记',
  'deep learning': '笔记',
  modeltrain: '笔记',
  paddle: '笔记',
  paddlepaddle: '笔记',
  share: '笔记',
  hacker: '笔记',
  // -> 工具
  linux: '工具',
  vim: '工具',
  git: '工具',
  docker: '工具',
  ssl: '工具',
  os: '工具',
  keyboard: '工具',
  // -> 绘画 (existing slug is " painting"; matched by title)
  design: '绘画',
}

/** Per-post override (slug -> existing category title); replaces the mapped categories. */
const SLUG_CATEGORY = Object.fromEntries(
  Object.entries({
    'macOS 开发': [
      'cocoapods-install-dev',
      'getnowtime-swift-dev',
      'iOS-Learn-Notes-Develop',
      'macOS-dev-basic-NSPopover',
      'macOS-dev-basic-nsmenu',
      'macOS-dev-menu-mouse',
      'mac_app_to_dmg',
      'overloadingSwift-Develop',
      'lldb_weakref_error',
    ],
    嵌入式开发: ['embeddedVim', 'stm32-AFIO', 'stm32eclipse'],
    工具: [
      'adbT1-Develop',
      'macSTctags-Develop',
      'sublimeText',
      'anaconda-speed-dev',
      'anacondaQuit',
      'jupyter-notebook-not-auto-open-webpage',
      'docker_ubuntu_learn',
      'neovim-config',
      'ubuntu_mysql_permission',
    ],
    笔记: [
      'Qt-Program-Notes-Develop',
      'SoftTabOrHardTab-Develop',
      'comtrade',
      'phantomjs-element-invisible',
      'python-coding-style',
    ],
    人生: ['2023-summary-2024-outlook-reaching-for-better-future'],
  }).flatMap(([title, slugs]) => slugs.map((slug) => [slug, title]))
)

/** Hugo posts never imported (slug -> reason). */
const SKIP_SLUGS = {
  'timego-privacy-policy':
    'TimeGo privacy-policy page; site already has privacy-policy-for-timego-clock',
}

/** Hugo emoji shortcodes (enableEmoji). Whitelist only: `:foo:` appears in code a lot. */
const EMOJI = {
  smile: '😄',
  smiley: '😃',
  grin: '😁',
  laughing: '😆',
  joy: '😂',
  wink: '😉',
  blush: '😊',
  heart: '❤️',
  '+1': '👍',
  thumbsup: '👍',
  '-1': '👎',
  thumbsdown: '👎',
  tada: '🎉',
  rocket: '🚀',
  fire: '🔥',
  star: '⭐',
  warning: '⚠️',
  bulb: '💡',
  pray: '🙏',
  clap: '👏',
  sob: '😭',
  cry: '😢',
  sweat_smile: '😅',
  thinking: '🤔',
  eyes: '👀',
  muscle: '💪',
  ok_hand: '👌',
  white_check_mark: '✅',
  x: '❌',
  point_right: '👉',
  sparkles: '✨',
  zap: '⚡',
  book: '📖',
  memo: '📝',
  bug: '🐛',
  apple: '🍎',
  computer: '💻',
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const args = { only: [], limit: undefined }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--dry-run') args.dryRun = true
    else if (a === '--write') args.write = true
    else if (a === '--overwrite') args.overwrite = true
    else if (a === '--limit') args.limit = Number(argv[++i])
    else if (a === '--only') args.only.push(argv[++i])
    else if (a === '--hugo-dir') args.hugoDir = argv[++i]
    else if (a === '--out-dir') args.outDir = argv[++i]
    else if (a === '--no-check-images') args.noCheckImages = true
    else if (a === '--recheck-images') args.recheckImages = true
    else throw new Error(`Unknown argument: ${a}`)
  }
  return args
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const sha1 = (s) => crypto.createHash('sha1').update(s).digest('hex')
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex')

function pool(items, limit, worker) {
  let next = 0
  const results = new Array(items.length)
  const runners = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (next < items.length) {
        const i = next++
        results[i] = await worker(items[i], i)
      }
    }
  )
  return Promise.all(runners).then(() => results)
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

function inc(map, key, n = 1) {
  map[key] = (map[key] ?? 0) + n
}

/** `my-slug.md` / spaces -> clean slug (case kept). */
function normalizeSlug(filename) {
  const base = filename.replace(/\.md$/i, '')
  return base.trim().replace(/\s+/g, '-')
}

function sanitizeId(slug) {
  return `hugo-${slug}`.replace(/[^A-Za-z0-9_-]/g, '-')
}

// ---------------------------------------------------------------------------
// Front matter
// ---------------------------------------------------------------------------

function splitFrontMatter(raw) {
  const text = raw.replace(/^﻿/, '')
  const m = text.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
  if (!m) return { data: null, body: text, fmError: 'no front matter' }
  const body = text.slice(m[0].length)
  try {
    const data = YAML.parse(m[1], { uniqueKeys: false }) ?? {}
    return { data, body }
  } catch (e) {
    // Fallback: naive `key: value` line parser.
    const data = {}
    for (const line of m[1].split(/\r?\n/)) {
      const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/)
      if (kv) data[kv[1]] = kv[2].trim()
    }
    return {
      data,
      body,
      fmError: `yaml fallback: ${String(e.message).split('\n')[0]}`,
    }
  }
}

function asList(v) {
  if (v == null || v === '') return []
  if (typeof v === 'string') {
    const inline = v.match(/^\[(.*)\]$/)
    if (inline) v = inline[1].split(',')
    else v = [v]
  }
  if (!Array.isArray(v)) v = [v]
  return v
    .map((x) =>
      String(x)
        .trim()
        .replace(/^["']|["']$/g, '')
        .replace(/^-+\s*/, '')
        .trim()
    )
    .filter(Boolean)
}

/** Parse the many Hugo date flavours into { iso (UTC), offset, assumedOffset }. */
function parseDate(input) {
  if (input instanceof Date) return { iso: input.toISOString(), offset: 'Z' }
  const s = String(input ?? '').trim()
  const m = s.match(
    /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})(?:\.\d+)?\s*(Z|[+-]\d{2}:?\d{2})?$/
  )
  if (!m) return null
  let offset = m[3]
  let assumedOffset = false
  if (!offset) {
    offset = '+08:00'
    assumedOffset = true
  } else if (offset !== 'Z' && !offset.includes(':')) {
    offset = `${offset.slice(0, 3)}:${offset.slice(3)}`
  }
  const d = new Date(`${m[1]}T${m[2]}${offset}`)
  if (Number.isNaN(d.getTime())) return null
  return { iso: d.toISOString(), offset, assumedOffset }
}

// ---------------------------------------------------------------------------
// Markdown pre-processing (Hugo -> plain Markdown the converter understands)
// ---------------------------------------------------------------------------

const SENTINEL = '￴' // separates alt and caption inside a figure's alt text
const VIDEO_TOKEN = (n) => `HUGOVIDEOTOKEN${n}X`

/** Apply `fn` to markdown text that is outside fenced code and inline code. */
function mapOutsideCode(md, fn) {
  const lines = md.split('\n')
  const out = []
  let buf = []
  let fence = null
  const flush = () => {
    if (!buf.length) return
    const chunk = buf.join('\n')
    const parts = chunk.split(/(``[^\n]+?``|`[^`\n]+`)/)
    out.push(parts.map((p, i) => (i % 2 === 1 ? p : fn(p))).join(''))
    buf = []
  }
  for (const line of lines) {
    const open = line.match(/^\s*(`{3,}|~{3,})/)
    if (fence) {
      out.push(line)
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/)
      if (close && close[1][0] === fence[0] && close[1].length >= fence.length)
        fence = null
    } else if (open) {
      flush()
      fence = open[1]
      out.push(line)
    } else {
      buf.push(line)
      continue
    }
  }
  flush()
  return out.join('\n')
}

function parseShortcodeAttrs(s) {
  const attrs = {}
  const re = /([A-Za-z_]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/g
  let m
  while ((m = re.exec(s))) attrs[m[1]] = m[2] ?? m[3] ?? m[4]
  return attrs
}

const escMdText = (s) =>
  s
    .replace(/[[\]\\]/g, (c) => `\\${c}`)
    .replace(/\s+/g, ' ')
    .trim()

/** Some posts use LaTeX without `mathjax: true` in front matter. */
function hasMath(body) {
  return (
    /\$\$[\s\S]+?\$\$/.test(body) || /\$[^$\n]*\\[a-zA-Z{][^$\n]*\$/.test(body)
  )
}

function preprocessMarkdown(body, ctx) {
  const { stats, videos } = ctx
  const mathjax = ctx.mathjax || hasMath(body)
  return mapOutsideCode(body, (text) => {
    let t = text

    // HTML comments (<!--more--> etc.)
    t = t.replace(/<!--([\s\S]*?)-->/g, (_, inner) => {
      if (inner.trim() === 'more') stats.more++
      else stats.otherComments++
      return ''
    })

    // {{< figure ... >}}
    t = t.replace(/\{\{<\s*figure\s+([\s\S]*?)\s*>\}\}/g, (_, attrStr) => {
      const a = parseShortcodeAttrs(attrStr)
      stats.figure++
      if (!a.src) {
        stats.unhandled['figure-without-src'] =
          (stats.unhandled['figure-without-src'] ?? 0) + 1
        return ''
      }
      const alt = a.alt ?? ''
      const label = a.caption || a.title || ''
      const dest = /[\s()]/.test(a.src) ? `<${a.src}>` : a.src
      return `![${escMdText(alt)}${SENTINEL}${escMdText(label)}](${dest})`
    })

    // [text]({{< relref "#anchor" >}}) -> text  (heading anchors cannot be resolved)
    t = t.replace(
      /\[([^\]]*)\]\(\s*\{\{[<%]\s*relref\s+"#[^"]*"\s*[>%]\}\}\s*\)/g,
      (_, label) => {
        stats.relrefAnchor++
        return label
      }
    )

    // [text](#heading) -> text (frontend heading ids are Sanity keys, anchors cannot resolve)
    t = t.replace(/\[([^\]]*)\]\(\s*#[^)\n]*\)/g, (_, label) => {
      stats.relrefAnchor++
      return label
    })

    // relref "xx.md" -> /blog/<slug>
    t = t.replace(/\{\{[<%]\s*relref\s+"([^"]+)"\s*[>%]\}\}/g, (_, target) => {
      const file = target.split('#')[0].split('/').pop()
      const slug = normalizeSlug(file)
      stats.relrefTargets.add(slug)
      stats.relref++
      return `/blog/${slug}`
    })

    // <video ...>...</video>
    t = t.replace(
      /<video\b([^>]*)>([\s\S]*?)<\/video>/gi,
      (_, attrs, inner) => {
        const src =
          attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1] ??
          inner.match(/<source\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1]
        const poster = attrs.match(/\bposter\s*=\s*["']([^"']+)["']/i)?.[1]
        const title = inner.replace(/<[^>]+>/g, '').trim()
        if (!src) {
          stats.unhandled['video-without-src'] =
            (stats.unhandled['video-without-src'] ?? 0) + 1
          return ''
        }
        stats.video++
        if (poster) stats.videoPosterDropped++
        videos.push({ url: src, title })
        return `\n\n${VIDEO_TOKEN(videos.length - 1)}\n\n`
      }
    )

    // <script ...></script> (asciinema embeds)
    t = t.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) => {
      stats.script++
      stats.scriptSamples.push(m.slice(0, 160))
      return ''
    })

    // any other leftover Hugo shortcode
    t = t.replace(/\{\{[<%][\s\S]*?[>%]\}\}/g, (m) => {
      const name = m.match(/\{\{[<%]\s*\/?\s*([A-Za-z_-]+)/)?.[1] ?? 'unknown'
      inc(stats.unhandled, `shortcode:${name}`)
      return ''
    })

    // emoji shortcodes (whitelist)
    t = t.replace(/:([a-z0-9_+-]+):/g, (m, name) => {
      if (EMOJI[name]) {
        stats.emoji++
        return EMOJI[name]
      }
      return m
    })

    // markdown images whose URL contains spaces -> angle-bracket form
    t = t.replace(/(!\[[^\]]*\])\(([^)\n]*)\)/g, (m, head, inner) => {
      const trimmed = inner.trim()
      if (!trimmed || trimmed.startsWith('<')) return m
      if (/^\S+(\s+"[^"]*")?$/.test(trimmed)) return m
      return `${head}(<${trimmed}>)`
    })

    // old-site absolute permalinks -> /blog/<slug>
    t = t.replace(
      /https?:\/\/(?:blog\.)?5km\.studio\/\d{4}\/\d{2}\/\d{2}\/([^/)\s"]+)\/?/g,
      (_, slug) => {
        stats.oldSiteLinks++
        return `/blog/${decodeURIComponent(slug)}`
      }
    )

    // CommonMark flanking rules break `**bold**` next to CJK/punctuation; use real tags.
    t = t.replace(/\*\*([^*\n]+?)\*\*/g, (_, inner) => {
      stats.strongFixed++
      return `<strong>${inner}</strong>`
    })

    // Without mathjax, `$` is just a dollar sign (shell vars, prices).
    if (!mathjax) t = t.replace(/\$/g, '\\$')

    return t
  })
}

// ---------------------------------------------------------------------------
// Blocks post-processing
// ---------------------------------------------------------------------------

const GENERIC_ALT = /\.(png|jpe?g|gif|webp|svg|bmp)$/i

function blockText(block) {
  return (block.children ?? [])
    .map((c) => (c._type === 'span' ? c.text : '\u0000'))
    .join('')
}

function isEmptyTextBlock(block) {
  return block._type === 'block' && !blockText(block).replace(/\s/g, '')
}

function normalizeImageUrl(raw) {
  const url = (raw ?? '').trim()
  if (!/^https?:\/\//i.test(url)) return { url, local: true }
  try {
    return { url: new URL(url).href, local: false }
  } catch {
    return { url, local: true }
  }
}

/**
 * Fix link annotations the site cannot render correctly:
 * - `#anchor` / GFM footnote links (heading ids on the site are block keys) -> unlinked;
 *   footnote refs become `[n]`, `↩` back-refs are removed
 * - scheme-less hosts (`vimux.org`, `127.0.0.1:1313`) -> `http://...`
 *   (otherwise the browser resolves them relative to /blog/<slug>)
 * Also renames remark-gfm's English "Footnotes" heading.
 */
function cleanLinks(block, stats) {
  const defs = block.markDefs ?? []
  const unlink = new Set()
  for (const d of defs) {
    if (d._type !== 'link' || typeof d.href !== 'string') continue
    const href = d.href.trim()
    if (href.startsWith('#')) {
      unlink.add(d._key)
      inc(stats.linkFixes, 'anchor unlinked')
    } else if (
      /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/|$)/i.test(href) &&
      !/^[a-z][a-z0-9+.-]*:\/\//i.test(href)
    ) {
      d.href = `http://${href}`
      inc(stats.linkFixes, 'scheme added')
    }
  }
  if (unlink.size) {
    const children = []
    for (const c of block.children ?? []) {
      const hit = (c.marks ?? []).find((m) => unlink.has(m))
      if (!hit) {
        children.push(c)
        continue
      }
      const href = defs.find((d) => d._key === hit).href
      if (/^#user-content-fnref-/.test(href) && c.text.trim() === '↩') continue
      const next = { ...c, marks: c.marks.filter((m) => !unlink.has(m)) }
      if (/^#user-content-fn-/.test(href)) next.text = `[${c.text}]`
      children.push(next)
    }
    // drop the whitespace span left before a removed back-ref
    while (
      children.length > 1 &&
      children.at(-1)._type === 'span' &&
      !children.at(-1).text.trim()
    )
      children.pop()
    block.children = children
    block.markDefs = defs.filter((d) => !unlink.has(d._key))
  }
  if (/^h\d$/.test(block.style) && blockText(block).trim() === 'Footnotes') {
    block.children = [{ ...block.children[0], text: '脚注', marks: [] }]
  }
}

const newSpacing = () => ({
  already: 0,
  inserted: 0,
  collapsed: 0,
  punct: 0,
  samples: { already: [], inserted: [], collapsed: [], punct: [] },
})
// letters (incl. Han) and digits get a space next to a mark; anything else is left alone
const isWordChar = (ch) => /[\p{L}\p{N}]/u.test(ch)
const PUNCT = new Set('，。：；！？、“”‘’（）《》【】…—「」.,:;!?)"\'(')

/** Literal `**` survive only where the source was unbalanced (e.g. `*EVT***事件`): strip them. */
function stripStrayStars(block, stats) {
  for (const c of block.children ?? []) {
    if (c._type !== 'span' || (c.marks ?? []).includes('code')) continue
    if (/\*{2,}/.test(c.text)) {
      const before = c.text
      c.text = c.text.replace(/\*{2,}/g, '')
      inc(stats.unhandled, 'stray ** removed')
      stats.strayStarSamples.push(
        `${before.slice(0, 60)} -> ${c.text.slice(0, 60)}`
      )
    }
  }
}

/**
 * Normalize spacing around marked spans (strong / em / code / link): exactly one space
 * between the marked span and adjacent text when both adjacent chars are letters/Han/digits.
 * - none -> insert one (into the neighbor / less-marked span, never into code)
 * - several -> collapse to one (spaces inside a `code` span are content, never removed)
 * - adjacent punctuation, block edge, line break, inline objects -> untouched
 */
function normalizeMarkSpacing(block, sp) {
  const children = block.children ?? []
  const chars = [] // { ch, i }
  const startOf = [] // span index -> first char index
  children.forEach((c, i) => {
    startOf[i] = chars.length
    if (c._type !== 'span') chars.push({ ch: '\u0000', i })
    else for (const ch of c.text) chars.push({ ch, i })
  })
  const marks = (i) =>
    children[i]._type === 'span' ? [...(children[i].marks ?? [])].sort() : null
  const key = (i) => (marks(i) ? marks(i).join('|') : `#${i}`)
  const isCode = (i) => (marks(i) ?? []).includes('code')
  const drop = new Set()
  const addEnd = new Map() // span index -> ' '
  const addStart = new Map()
  const show = (ch) => (ch === '\u0000' ? '⟨inline⟩' : ch)
  const ctx = (from, to, after) => {
    const lo = Math.max(0, from - 10)
    const hi = Math.min(chars.length, to + 10)
    let out = ''
    for (let j = lo; j < hi; j++) {
      if (after && j === to && after.insertAt === j) out += ' '
      const si = chars[j].i
      const marked = (marks(si)?.length ?? 0) > 0
      // «…» brackets the marked span in samples
      if (marked && (j === lo || chars[j - 1].i !== si)) out += '«'
      if (!(after && after.drop?.has(j))) out += show(chars[j].ch)
      if (marked && (j === hi - 1 || chars[j + 1]?.i !== si)) out += '»'
    }
    return out
  }
  const record = (kind, text) => {
    sp[kind]++
    if (sp.samples[kind].length < 10) sp.samples[kind].push(text)
  }
  const seen = new Set()
  for (let i = 1; i < children.length; i++) {
    if (key(i) === key(i - 1)) continue
    // a mark change between span i-1 and i; at least one side must carry a mark
    const ml = marks(i - 1)
    const mr = marks(i)
    if (!(ml?.length || mr?.length)) continue
    const p = startOf[i]
    let l = p - 1
    while (l >= 0 && chars[l].ch === ' ') l--
    let r = p
    while (r < chars.length && chars[r].ch === ' ') r++
    if (seen.has(`${l}:${r}`)) continue
    seen.add(`${l}:${r}`)
    if (l < 0 || r >= chars.length) continue // block edge
    const L = chars[l].ch
    const R = chars[r].ch
    if (L === '\n' || R === '\n' || L === '\u0000' || R === '\u0000') continue
    const n = r - l - 1
    if (PUNCT.has(L) || PUNCT.has(R)) {
      if (n === 0) record('punct', `\`${ctx(l, r)}\``)
      continue
    }
    if (!isWordChar(L) || !isWordChar(R)) continue
    if (n === 1) {
      record('already', `\`${ctx(l, r)}\``)
    } else if (n === 0) {
      // put the space into the span with fewer marks (the neighbor), never into code
      const li = chars[l].i
      const ri = chars[r].i
      const intoLeft =
        !isCode(li) &&
        (isCode(ri) || (marks(li)?.length ?? 0) < (marks(ri)?.length ?? 0))
      if (intoLeft) addEnd.set(li, ' ')
      else if (!isCode(ri)) addStart.set(ri, ' ')
      else continue // code on both sides: leave
      record('inserted', `\`${ctx(l, r)}\` -> \`${ctx(l, r, { insertAt: r })}\``)
    } else {
      // keep one removable space, drop the rest (spaces inside code are content)
      const removable = []
      for (let j = l + 1; j < r; j++) if (!isCode(chars[j].i)) removable.push(j)
      // if code already contributes a space, drop every removable one
      const toDrop =
        removable.length < n ? removable : removable.slice(1)
      if (!toDrop.length) continue
      for (const j of toDrop) drop.add(j)
      record(
        'collapsed',
        `\`${ctx(l, r)}\` -> \`${ctx(l, r, { drop: new Set(toDrop) })}\``
      )
    }
  }
  if (!drop.size && !addEnd.size && !addStart.size) return
  const texts = children.map(() => '')
  chars.forEach((c, j) => {
    if (!drop.has(j) && children[c.i]._type === 'span') texts[c.i] += c.ch
  })
  const next = children
    .map((c, i) =>
      c._type === 'span'
        ? {
            ...c,
            text: `${addStart.get(i) ?? ''}${texts[i]}${addEnd.get(i) ?? ''}`,
          }
        : c
    )
    .filter((c) => c._type !== 'span' || c.text !== '')
  block.children = next.length ? next : [{ ...children[0], text: '' }]
}

/** Report assertions: nothing left to normalize, and no literal markdown markers. */
function auditSpans(blocks, audit) {
  for (const b of blocks) {
    if (b._type !== 'block') continue
    for (const c of b.children ?? [])
      if (
        c._type === 'span' &&
        !(c.marks ?? []).includes('code') &&
        /\*\*|(^|[^\w])__(?![A-Za-z0-9])|(?<![A-Za-z0-9])__($|[^\w])/.test(
          c.text
        )
      )
        audit.literalMarkers.push(c.text.slice(0, 80))
    const tmp = newSpacing()
    normalizeMarkSpacing(structuredClone(b), tmp)
    audit.remaining += tmp.inserted + tmp.collapsed
  }
}

/** Replace placeholder videos, split image alt/label, drop empties. Returns blocks with `otherImage` kept. */
function postProcessBlocks(blocks, videos, stats, slug) {
  const out = []
  for (const block of blocks) {
    if (block._type === 'block') {
      const txt = blockText(block).trim()
      const token = txt.match(/^HUGOVIDEOTOKEN(\d+)X$/)
      if (token) {
        const v = videos[Number(token[1])]
        out.push({
          _type: 'video',
          _key: '',
          url: v.url,
          title: v.title,
          source: 'url',
        })
        continue
      }
      if (/HUGOVIDEOTOKEN\d+X/.test(txt))
        inc(stats.unhandled, 'video-token-inline')
      if (isEmptyTextBlock(block)) continue
      cleanLinks(block, stats)
      stripStrayStars(block, stats)
      normalizeMarkSpacing(block, stats.spacing)
      // Unsupported heading levels would silently become `normal`.
      if (/^h[56]$/.test(block.style))
        inc(stats.unhandled, `heading-${block.style}`)
    }
    if (block._type === 'otherImage') {
      const raw = block.label ?? ''
      let alt = raw
      let label = ''
      if (raw.includes(SENTINEL)) {
        ;[alt, label] = raw.split(SENTINEL)
      }
      alt = alt.trim()
      label = label.trim()
      if (GENERIC_ALT.test(alt)) alt = ''
      if (GENERIC_ALT.test(label)) label = ''
      out.push({ ...block, _imageMeta: { alt, label } })
      continue
    }
    out.push(block)
  }
  // deterministic top-level keys (stable across reruns)
  return out.map((b, i) => ({
    ...b,
    _key: `b${sha1(`${slug}:${i}:${b._type}`).slice(0, 11)}`,
  }))
}

function flattenText(blocks) {
  return blocks.flatMap((block) => {
    if (block.text) return [block.text]
    if (block.children) return flattenText(block.children)
    return []
  })
}

// ---------------------------------------------------------------------------
// Block-content schema for @portabletext/block-tools (mirrors sanity/schemas/blockContent.ts)
// ---------------------------------------------------------------------------

function compileBlockContentSchema() {
  const schema = Schema.compile({
    name: 'migration',
    types: [
      {
        name: 'blockContent',
        type: 'array',
        of: [
          {
            type: 'block',
            of: [
              {
                type: 'object',
                name: 'inlineLatex',
                fields: [{ name: 'body', type: 'text' }],
              },
            ],
            styles: [
              { title: 'Normal', value: 'normal' },
              { title: 'H1', value: 'h1' },
              { title: 'H2', value: 'h2' },
              { title: 'H3', value: 'h3' },
              { title: 'H4', value: 'h4' },
              { title: 'Quote', value: 'blockquote' },
            ],
            lists: [
              { title: 'Bullet', value: 'bullet' },
              { title: 'Number', value: 'number' },
            ],
            marks: {
              decorators: [
                { title: 'Strong', value: 'strong' },
                { title: 'Emphasis', value: 'em' },
                { title: 'Underline', value: 'underline' },
                { title: 'Strike', value: 'strike-through' },
                { title: 'Code', value: 'code' },
              ],
              annotations: [
                {
                  title: 'URL',
                  name: 'link',
                  type: 'object',
                  fields: [{ title: 'URL', name: 'href', type: 'url' }],
                },
              ],
            },
          },
          {
            type: 'object',
            name: 'latex',
            fields: [{ name: 'body', type: 'text' }],
          },
          {
            type: 'object',
            name: 'video',
            fields: [
              { name: 'url', type: 'string' },
              { name: 'title', type: 'string' },
              { name: 'source', type: 'string' },
            ],
          },
          {
            type: 'object',
            name: 'otherImage',
            fields: [
              { name: 'url', type: 'string' },
              { name: 'label', type: 'string' },
            ],
          },
          {
            type: 'object',
            name: 'codeBlock',
            fields: [
              { name: 'code', type: 'text' },
              { name: 'language', type: 'string' },
              { name: 'filename', type: 'string' },
            ],
          },
          {
            type: 'object',
            name: 'tableRow',
            fields: [
              { name: 'cells', type: 'array', of: [{ type: 'string' }] },
            ],
          },
          {
            type: 'object',
            name: 'table',
            fields: [
              { name: 'rows', type: 'array', of: [{ type: 'tableRow' }] },
            ],
          },
        ],
      },
    ],
  })
  return schema.get('blockContent')
}

// ---------------------------------------------------------------------------
// Sanity (public read)
// ---------------------------------------------------------------------------

function loadEnv() {
  for (const f of ['.env.local', '.env']) {
    const p = path.join(REPO_ROOT, f)
    if (fs.existsSync(p)) dotenv.config({ path: p })
  }
}

async function publicQuery(projectId, dataset, groq) {
  const url = `https://${projectId}.api.sanity.io/v2023-06-01/data/query/${dataset}?query=${encodeURIComponent(groq)}`
  const res = await fetch(url)
  if (!res.ok)
    throw new Error(`Sanity query failed: ${res.status} ${await res.text()}`)
  return (await res.json()).result
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

async function checkReachable(url) {
  const opts = { redirect: 'follow', signal: AbortSignal.timeout(25000) }
  const ua = { 'user-agent': 'Mozilla/5.0 (hugo-migration-check)' }
  try {
    let res = await fetch(url, { ...opts, method: 'HEAD', headers: ua })
    if (
      !res.ok ||
      !(res.headers.get('content-type') ?? '').startsWith('image/')
    ) {
      res = await fetch(url, {
        ...opts,
        headers: { ...ua, range: 'bytes=0-0' },
      })
    }
    const type = res.headers.get('content-type') ?? ''
    if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` }
    if (!type.startsWith('image/'))
      return { ok: false, reason: `content-type ${type || 'none'}` }
    return { ok: true }
  } catch (e) {
    return { ok: false, reason: String(e.cause?.code ?? e.message ?? e) }
  }
}

async function downloadImage(url) {
  let lastErr
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(60000),
        headers: { 'user-agent': 'Mozilla/5.0 (hugo-migration)' },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const type = res.headers.get('content-type') ?? ''
      if (!type.startsWith('image/'))
        throw new Error(`content-type ${type || 'none'}`)
      return Buffer.from(await res.arrayBuffer())
    } catch (e) {
      lastErr = e
      if (/HTTP 4\d\d/.test(String(e.message))) break
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
    }
  }
  throw lastErr
}

function filenameFromUrl(url) {
  try {
    const base = decodeURIComponent(
      new URL(url).pathname.split('/').pop() || ''
    )
    return base || `${sha1(url).slice(0, 12)}.img`
  } catch {
    return `${sha1(url).slice(0, 12)}.img`
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

// Falls back to the session token stored by `sanity login`, so no separate API token is needed.
function readSanityCliToken() {
  const home = process.env.HOME || ''
  const candidates = [
    process.env.XDG_CONFIG_HOME && path.join(process.env.XDG_CONFIG_HOME, 'sanity', 'config.json'),
    path.join(home, '.config', 'sanity', 'config.json'),
  ].filter(Boolean)
  for (const file of candidates) {
    try {
      const { authToken } = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (authToken) return authToken
    } catch {
      // not logged in via this config path
    }
  }
  return undefined
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  loadEnv()

  const token = process.env.SANITY_WRITE_TOKEN || readSanityCliToken()
  // Real writes need an explicit --write; a token in the env alone never triggers them.
  const realMode = Boolean(args.write) && Boolean(token) && !args.dryRun
  if (args.write && !token) throw new Error('--write needs SANITY_WRITE_TOKEN')
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
  if (!projectId) throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID is missing')

  const hugoDir = args.hugoDir ?? DEFAULT_HUGO_DIR
  const outDir = args.outDir ?? DEFAULT_OUT_DIR
  const postDir = path.join(hugoDir, 'content/post')
  fs.mkdirSync(outDir, { recursive: true })
  console.log(
    `mode: ${realMode ? 'REAL (writes to Sanity)' : 'DRY-RUN'}  project=${projectId} dataset=${dataset}`
  )

  const client = realMode
    ? createClient({
        projectId,
        dataset,
        apiVersion: SANITY_API_VERSION,
        token,
        useCdn: false,
      })
    : null

  // ---- existing content ---------------------------------------------------
  // Real mode reads with the token + raw perspective so drafts are visible too
  // (the public API only returns published docs).
  const query = (groq) =>
    client
      ? client.fetch(groq, {}, { perspective: 'raw' })
      : publicQuery(projectId, dataset, groq)
  const allPosts = await query(
    '*[_type=="post"]{_id,title,"slug":slug.current}'
  )
  const existingCategories = await query(
    '*[_type=="category" && !(_id in path("drafts.**"))]{_id,title,"slug":slug.current}'
  )
  // Our own earlier imports (`hugo-*` / `drafts.hugo-*`) are not duplicates.
  const isOwn = (id) => /^(drafts\.)?hugo-/.test(id)
  const existingPosts = allPosts.filter((p) => !isOwn(p._id))
  const importedIds = new Set(
    allPosts.filter((p) => isOwn(p._id)).map((p) => p._id)
  )
  const normTitle = (t) =>
    String(t ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '')
  const existingSlugs = new Map(
    existingPosts.map((p) => [
      String(p.slug ?? '')
        .replace(/\.md$/i, '')
        .toLowerCase(),
      p,
    ])
  )
  const existingTitles = new Map(
    existingPosts.map((p) => [
      String(p.title ?? '')
        .normalize('NFC')
        .trim(),
      p,
    ])
  )
  const categoryByTitle = new Map(existingCategories.map((c) => [c.title, c]))

  // ---- read hugo posts ----------------------------------------------------
  const files = fs
    .readdirSync(postDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
  const skipped = [] // {file, slug, reason}
  const candidates = []
  const seenIds = new Map()
  const dateFormats = {}
  const dateSamples = []
  const fmWarnings = []

  for (const file of files) {
    const abs = path.join(postDir, file)
    const raw = fs.readFileSync(abs, 'utf8')
    const { data, body, fmError } = splitFrontMatter(raw)
    const slug = normalizeSlug(file)
    if (SKIP_SLUGS[slug]) {
      skipped.push({ file, slug, reason: `excluded: ${SKIP_SLUGS[slug]}` })
      continue
    }
    if (fmError) fmWarnings.push(`${file}: ${fmError}`)
    if (!data) {
      skipped.push({ file, slug, reason: 'no front matter' })
      continue
    }
    const draft =
      data.draft === true || String(data.draft).toLowerCase() === 'true'
    if (draft) {
      skipped.push({ file, slug, reason: 'draft: true' })
      continue
    }
    const title = String(data.title ?? '').trim()
    if (!title) {
      skipped.push({ file, slug, reason: 'missing title' })
      continue
    }
    const dateRaw = data.date
    const date = parseDate(dateRaw)
    if (!date) {
      skipped.push({
        file,
        slug,
        reason: `unparseable date: ${String(dateRaw)}`,
      })
      continue
    }
    const bySlug = existingSlugs.get(slug.toLowerCase())
    const byTitle = existingTitles.get(title.normalize('NFC'))
    // Fuzzy: one normalized title contains the other (e.g. old "macOS 开发 - X" vs new "X").
    const nt = normTitle(title)
    const byFuzzy =
      !bySlug && !byTitle && nt.length >= 6
        ? existingPosts.find((p) => {
            const et = normTitle(p.title)
            return et.length >= 6 && (et.includes(nt) || nt.includes(et))
          })
        : undefined
    if (bySlug || byTitle || byFuzzy) {
      const hit = bySlug ?? byTitle ?? byFuzzy
      const how = bySlug ? 'slug' : byTitle ? 'title' : 'fuzzy title'
      skipped.push({
        file,
        slug,
        reason: `already in Sanity (${how} match -> ${hit._id} "${hit.slug}" / "${hit.title}")`,
      })
      continue
    }
    const id = sanitizeId(slug)
    if (importedIds.has(`drafts.${id}`)) {
      skipped.push({
        file,
        slug,
        reason: `already imported and has an unpublished Studio draft (drafts.${id}); not touching it`,
      })
      continue
    }
    if (importedIds.has(id) && !args.overwrite) {
      skipped.push({
        file,
        slug,
        reason: `already imported (${id}); pass --overwrite to re-write`,
      })
      continue
    }
    if (seenIds.has(id)) {
      skipped.push({
        file,
        slug,
        reason: `_id collision with ${seenIds.get(id)}`,
      })
      continue
    }
    seenIds.set(id, file)

    const shape = String(dateRaw).replace(/\d/g, 'N')
    inc(dateFormats, shape)
    dateSamples.push({
      slug,
      original: String(dateRaw),
      iso: date.iso,
      assumed: date.assumedOffset,
    })

    candidates.push({
      file,
      abs,
      slug,
      id,
      title,
      date,
      body,
      mathjax: data.mathjax === true,
      categories: asList(data.categories),
      tags: asList(data.tags),
      featuredImg: data.featuredImg,
    })
  }

  // ---- category resolution ------------------------------------------------
  const categoryUsage = {} // old name -> count
  const categoryResolution = new Map() // old key -> {kind, title, id?}
  const categoryErrors = [] // fatal: unmapped / missing target / no category
  const warnings = []

  const existingCategory = (title, why) => {
    const ex = categoryByTitle.get(title)
    if (ex) return { kind: 'existing', title, id: ex._id }
    categoryErrors.push(`${why}: target "${title}" does not exist in Sanity`)
    return { kind: 'missing', title }
  }

  function resolveCategory(oldName) {
    const key = oldName.trim().toLowerCase()
    if (categoryResolution.has(key)) return categoryResolution.get(key)
    let res
    if (!Object.prototype.hasOwnProperty.call(CATEGORY_MAP, key)) {
      categoryErrors.push(`old category "${oldName}" is not in CATEGORY_MAP`)
      res = { kind: 'missing', title: `(unmapped) ${oldName}` }
    } else if (CATEGORY_MAP[key] === null) res = { kind: 'drop' }
    else res = existingCategory(CATEGORY_MAP[key], `CATEGORY_MAP "${key}"`)
    categoryResolution.set(key, res)
    return res
  }

  for (const slug of Object.keys(SLUG_CATEGORY))
    if (!candidates.some((c) => c.slug === slug))
      warnings.push(`SLUG_CATEGORY slug "${slug}" is not an importable post`)

  for (const c of candidates) {
    if (SLUG_CATEGORY[c.slug]) {
      inc(categoryUsage, `(override) ${SLUG_CATEGORY[c.slug]}`)
      const r = existingCategory(
        SLUG_CATEGORY[c.slug],
        `SLUG_CATEGORY "${c.slug}"`
      )
      c.categoryRefs = r.kind === 'existing' ? [r] : []
      if (!c.categoryRefs.length)
        categoryErrors.push(`post "${c.slug}" has no valid category`)
      continue
    }
    // categories only; tags are a fallback when a post has no category at all
    // (and then only tags that are explicitly listed in CATEGORY_MAP).
    let names = c.categories
    let fromTags = false
    if (!names.length) {
      names = c.tags.filter((t) =>
        Object.prototype.hasOwnProperty.call(
          CATEGORY_MAP,
          t.trim().toLowerCase()
        )
      )
      fromTags = names.length > 0
    }
    const refs = []
    const seen = new Set()
    for (const n of names) {
      inc(categoryUsage, fromTags ? `${n} (from tags)` : n)
      const r = resolveCategory(n)
      if (r.kind !== 'existing' || seen.has(r.id)) continue
      seen.add(r.id)
      refs.push(r)
    }
    c.categoryRefs = refs
    if (!refs.length)
      categoryErrors.push(
        `post "${c.slug}" would have zero categories (front matter: ${JSON.stringify(c.categories)}, tags: ${JSON.stringify(c.tags)})`
      )
  }
  if (realMode && categoryErrors.length)
    throw new Error(
      `category errors, nothing written:\n- ${categoryErrors.join('\n- ')}`
    )

  // ---- posts.json (all posts that will be imported; independent of --limit/--only) ----
  const postsIndex = candidates.map((c) => ({
    slug: c.slug,
    title: c.title,
    publishedAt: c.date.iso,
    sourcePath: c.abs,
    categories: c.categoryRefs.map((r) => r.title),
  }))
  fs.writeFileSync(
    path.join(outDir, 'posts.json'),
    `${JSON.stringify(postsIndex, null, 2)}\n`
  )

  // ---- select subset ------------------------------------------------------
  let selected = candidates
  if (args.only.length) {
    selected = selected.filter((c) => args.only.includes(c.slug))
    const missing = args.only.filter(
      (s) => !candidates.some((c) => c.slug === s)
    )
    if (missing.length)
      console.warn(`--only: not importable / not found: ${missing.join(', ')}`)
  }
  if (args.limit) selected = selected.slice(0, args.limit)

  // ---- convert ------------------------------------------------------------
  const blockContentType = compileBlockContentSchema()
  const stats = {
    more: 0,
    otherComments: 0,
    figure: 0,
    relref: 0,
    relrefAnchor: 0,
    relrefTargets: new Set(),
    video: 0,
    videoPosterDropped: 0,
    script: 0,
    scriptSamples: [],
    emoji: 0,
    oldSiteLinks: 0,
    strongFixed: 0,
    linkFixes: {},
    strayStarSamples: [],
    spacing: newSpacing(),
    unhandled: {},
  }
  const typeCounts = {}
  const convertFailures = []

  for (const c of selected) {
    const videos = []
    const md = preprocessMarkdown(c.body, { mathjax: c.mathjax, stats, videos })
    try {
      const blocks = await convertMarkdownToPortableText(md, blockContentType)
      c.blocks = postProcessBlocks(blocks, videos, stats, c.slug)
    } catch (e) {
      convertFailures.push({ file: c.file, error: String(e.stack ?? e) })
      c.blocks = null
      skipped.push({
        file: c.file,
        slug: c.slug,
        reason: `conversion failed: ${e.message}`,
      })
    }
  }
  selected = selected.filter((c) => c.blocks)

  // ---- per-post meta (description + cover) -------------------------------
  const missingMeta = []
  const coverShaToAsset = new Map()
  for (const c of selected) {
    const metaFile = path.join(META_DIR, `${c.slug}.json`)
    const meta = readJson(metaFile, null)
    const problems = []
    if (!meta) problems.push('no meta file')
    else {
      if (!meta.description || !String(meta.description).trim())
        problems.push('missing description')
      if (!meta.cover) problems.push('missing cover')
      else {
        const p = path.isAbsolute(meta.cover)
          ? meta.cover
          : path.resolve(REPO_ROOT, meta.cover)
        if (!fs.existsSync(p)) problems.push(`cover file not found: ${p}`)
        else c.coverPath = p
      }
    }
    c.meta = meta
    c.metaProblems = problems
    if (problems.length) missingMeta.push({ slug: c.slug, problems })
  }
  // Real mode: drop incomplete posts *before* uploading anything, so no orphan
  // assets end up in the dataset for posts that are not written.
  if (realMode) {
    for (const c of selected)
      if (c.metaProblems.length)
        skipped.push({
          file: c.file,
          slug: c.slug,
          reason: `missing meta: ${c.metaProblems.join('; ')}`,
        })
    selected = selected.filter((c) => !c.metaProblems.length)
  }


  // ---- image resolution ---------------------------------------------------
  const imageRefs = [] // all references (for stats)
  const uniqueUrls = new Map() // url -> {urls...}
  const localImages = []
  for (const c of selected) {
    for (const b of c.blocks) {
      if (b._type !== 'otherImage') continue
      const { url, local } = normalizeImageUrl(b.url)
      b._url = url
      b._local = local
      imageRefs.push(url)
      if (local) localImages.push({ slug: c.slug, url })
      else if (!uniqueUrls.has(url)) uniqueUrls.set(url, { posts: new Set() })
      if (!local) uniqueUrls.get(url).posts.add(c.slug)
    }
  }
  const hostCounts = {}
  for (const u of uniqueUrls.keys()) inc(hostCounts, new URL(u).host)

  // Asset ids are only valid inside one project/dataset: reset the cache on mismatch.
  const target = `${projectId}/${dataset}`
  let cache = readJson(CACHE_FILE, null)
  if (!cache || cache.target !== target)
    cache = { target, images: {}, covers: {} }
  cache.images ??= {}
  cache.covers ??= {}
  const urlResult = new Map() // url -> {ok, assetId?, reason?}

  if (realMode) {
    const toUpload = [...uniqueUrls.keys()]
    let done = 0
    await pool(toUpload, 4, async (url) => {
      if (cache.images[url]) {
        urlResult.set(url, {
          ok: true,
          assetId: cache.images[url],
          cached: true,
        })
      } else {
        try {
          const buf = await downloadImage(url)
          const asset = await client.assets.upload('image', buf, {
            filename: filenameFromUrl(url),
          })
          cache.images[url] = asset._id
          urlResult.set(url, { ok: true, assetId: asset._id })
          fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2))
        } catch (e) {
          urlResult.set(url, { ok: false, reason: String(e.message ?? e) })
        }
      }
      if (++done % 25 === 0) console.log(`images ${done}/${toUpload.length}`)
    })
  } else if (!args.noCheckImages) {
    const reachFile = path.join(outDir, 'reachability-cache.json')
    const reach = args.recheckImages ? {} : readJson(reachFile, {})
    const toCheck = [...uniqueUrls.keys()].filter((u) => !reach[u])
    let done = 0
    await pool(toCheck, 8, async (url) => {
      reach[url] = await checkReachable(url)
      if (++done % 50 === 0) console.log(`checked ${done}/${toCheck.length}`)
    })
    fs.writeFileSync(reachFile, JSON.stringify(reach, null, 1))
    for (const u of uniqueUrls.keys()) urlResult.set(u, reach[u])
  }

  const unreachable = []
  for (const [url, r] of urlResult) {
    if (!r.ok)
      unreachable.push({
        url,
        reason: r.reason,
        posts: [...uniqueUrls.get(url).posts],
      })
  }

  // ---- build image blocks -------------------------------------------------
  const droppedLocal = []
  const droppedNonImage = []
  const keptExternal = []
  for (const c of selected) {
    const next = []
    for (const b of c.blocks) {
      if (b._type !== 'otherImage') {
        next.push(b)
        continue
      }
      const { alt, label } = b._imageMeta
      if (b._local) {
        droppedLocal.push({ slug: c.slug, url: b._url })
        continue
      }
      const r = urlResult.get(b._url)
      if (r && !r.ok && /^content-type/.test(r.reason ?? '')) {
        // URL points at a non-image (e.g. a PDF): an <img> would be broken, drop it.
        droppedNonImage.push({ slug: c.slug, url: b._url, reason: r.reason })
        continue
      }
      if (realMode && r && !r.ok && !/^(HTTP 4\d\d|content-type)/.test(r.reason ?? '')) {
        // transient (network / Sanity upload) failure: don't bake a fallback in, retry on rerun
        ;(c.imageErrors ??= []).push(`${b._url}: ${r.reason}`)
      }
      if (r && !r.ok) {
        // unreachable: keep as external-url image (renderer supports `otherImage`)
        keptExternal.push({ slug: c.slug, url: b._url })
        next.push({
          _type: 'otherImage',
          _key: b._key,
          url: b._url,
          label: label || alt || '',
        })
        continue
      }
      const ref = r?.assetId ?? `dry-run-image:${sha1(b._url).slice(0, 12)}`
      const img = {
        _type: 'image',
        _key: b._key,
        asset: { _type: 'reference', _ref: ref },
      }
      if (alt) img.alt = alt
      if (label) img.label = label
      next.push(img)
    }
    c.blocks = next
    for (const b of next) inc(typeCounts, b._type)
  }

  // ---- upload covers (real mode) ----------------------------------------
  for (const c of selected) {
    if (!c.coverPath) continue
    const buf = fs.readFileSync(c.coverPath)
    const hash = sha256(buf)
    c.coverHash = hash
    if (!realMode) continue
    if (coverShaToAsset.has(hash)) continue
    if (cache.covers[hash]) {
      coverShaToAsset.set(hash, cache.covers[hash])
      continue
    }
    try {
      const asset = await client.assets.upload('image', buf, {
        filename: path.basename(c.coverPath),
      })
      cache.covers[hash] = asset._id
      coverShaToAsset.set(hash, asset._id)
      fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2))
    } catch (e) {
      c.coverError = String(e.message ?? e)
    }
  }

  // ---- assemble documents -------------------------------------------------
  const docs = []
  for (const c of selected) {
    const body = c.blocks
    const rt = ReadingTime(flattenText(body).join('\n')).minutes
    const doc = {
      _id: c.id,
      _type: 'post',
      title: c.title,
      slug: { _type: 'slug', current: c.slug },
      categories: c.categoryRefs.map((r, i) => ({
        _type: 'reference',
        _ref: r.id,
        _key: `c${sha1(`${c.slug}:${r.id}:${i}`).slice(0, 11)}`,
      })),
      publishedAt: c.date.iso,
      body,
      readingTime: rt,
      mood: 'neutral',
    }
    if (c.meta?.description) doc.description = String(c.meta.description).trim()
    if (c.coverHash) {
      doc.mainImage = {
        _type: 'image',
        asset: {
          _type: 'reference',
          _ref: realMode
            ? coverShaToAsset.get(c.coverHash)
            : `dry-run-cover:${c.coverHash.slice(0, 12)}`,
        },
        ...(c.meta.coverAlt ? { alt: c.meta.coverAlt } : {}),
      }
    }
    c.doc = doc
    docs.push(doc)
  }

  // ---- write / dry-run output --------------------------------------------
  const importable = docs.filter((d) => d.description && d.mainImage)
  let written = 0
  const writeFailures = []

  if (realMode) {
    for (const c of selected) {
      if (c.imageErrors?.length) {
        writeFailures.push({
          slug: c.slug,
          error: `body image upload failed (rerun to retry): ${c.imageErrors.join(' | ')}`,
        })
        continue
      }
      if (c.coverError || !c.doc.mainImage?.asset?._ref) {
        writeFailures.push({
          slug: c.slug,
          error: `cover upload failed: ${c.coverError ?? 'no asset'}`,
        })
        continue
      }
      try {
        await client.createOrReplace(c.doc)
        written++
        console.log(`wrote ${c.id}`)
      } catch (e) {
        writeFailures.push({ slug: c.slug, error: String(e.message ?? e) })
      }
    }
  }

  const ndjson = docs
    .map((d) => JSON.stringify(d))
    .join('\n')
  fs.writeFileSync(path.join(outDir, 'docs.ndjson'), `${ndjson}\n`)

  // ---- report -------------------------------------------------------------
  const lines = []
  const push = (s = '') => lines.push(s)
  push(`# Hugo -> Sanity migration report`)
  push()
  if (categoryErrors.length) {
    push(`## ERRORS (fix before --write; real mode refuses to run)`)
    push()
    for (const e of categoryErrors) push(`- ${e}`)
    push()
  }
  push(
    `- mode: **${realMode ? 'REAL' : 'DRY-RUN'}**  (generated ${new Date().toISOString()})`
  )
  push(`- Hugo files scanned: ${files.length}`)
  push(`- skipped: ${skipped.length}`)
  push(
    `- importable candidates (after draft/dup filtering): ${candidates.length}`
  )
  push(`- processed this run (--limit/--only applied): ${selected.length}`)
  push(`- docs complete with description + cover: ${importable.length}`)
  push(`- docs flagged missingMeta: ${missingMeta.length}`)
  if (realMode)
    push(
      `- written to Sanity: ${written}; write failures: ${writeFailures.length}`
    )
  push()
  push(`## Skipped`)
  push()
  const byReason = {}
  for (const s of skipped) inc(byReason, s.reason.replace(/\(.*/, '').trim())
  push(
    `Summary: ${Object.entries(byReason)
      .map(([k, v]) => `${k}: ${v}`)
      .join('; ')}`
  )
  push()
  for (const s of skipped) push(`- \`${s.file}\` — ${s.reason}`)
  push()
  push(`## Front matter warnings`)
  push()
  for (const w of fmWarnings) push(`- ${w}`)
  if (!fmWarnings.length) push('- none')
  push()
  push(`## Dates`)
  push()
  push(
    `Formats found: ${Object.entries(dateFormats)
      .map(([k, v]) => `\`${k}\` x${v}`)
      .join(', ')}`
  )
  push()
  push(`Original -> ISO (UTC); samples (one per format first, then first 10):`)
  push()
  const sampleSeen = new Set()
  const samples = []
  for (const s of dateSamples) {
    const shape = s.original.replace(/\d/g, 'N')
    if (!sampleSeen.has(shape)) {
      sampleSeen.add(shape)
      samples.push(s)
    }
  }
  for (const s of dateSamples.slice(0, 10))
    if (!samples.includes(s)) samples.push(s)
  for (const s of samples)
    push(
      `- \`${s.slug}\`: \`${s.original}\` -> \`${s.iso}\`${s.assumed ? ' (offset assumed +08:00)' : ''}`
    )
  push()
  push(`## Category mapping`)
  push()
  push(
    `Source = front matter \`categories\` (tags only as fallback when a post has no category and the tag is listed in CATEGORY_MAP).`
  )
  push()
  push(`| old name | posts | target | kind |`)
  push(`|---|---:|---|---|`)
  for (const [name, count] of Object.entries(categoryUsage).sort(
    (a, b) => b[1] - a[1]
  )) {
    if (name.startsWith('(override) ')) {
      push(`| per-slug override | ${count} | ${name.slice(11)} | override |`)
      continue
    }
    const key = name
      .replace(/ \(from tags\)$/, '')
      .trim()
      .toLowerCase()
    const r = categoryResolution.get(key)
    push(
      `| ${name} | ${count} | ${r.kind === 'drop' ? '(dropped)' : r.title} | ${r.kind} |`
    )
  }
  push()
  const dist = {}
  for (const c of candidates)
    for (const r of c.categoryRefs) inc(dist, r.title)
  push(
    `Final distribution (all ${candidates.length} candidates): ${Object.entries(
      dist
    )
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')}`
  )
  push()
  push('New category docs to create: none (disabled by design)')
  for (const w of warnings) push(`- WARNING: ${w}`)
  push()
  push(
    `Posts with no category at all: ${selected.filter((c) => !c.categoryRefs.length).length}`
  )
  push()
  push(`## Content stats (processed posts)`)
  push()
  push(
    `Block types: ${Object.entries(typeCounts)
      .sort()
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')}`
  )
  push()
  push(
    `Pre-processing: figure shortcodes=${stats.figure}, relref->/blog link=${stats.relref}, relref anchors flattened to text=${stats.relrefAnchor}, <!--more-->=${stats.more}, other HTML comments dropped=${stats.otherComments}, video tags=${stats.video} (posters dropped=${stats.videoPosterDropped}), emoji replaced=${stats.emoji}, old-site permalinks rewritten=${stats.oldSiteLinks}, <script> dropped=${stats.script}, **bold** rewritten to <strong>=${stats.strongFixed}, link fixes: ${
      Object.entries(stats.linkFixes)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ') || 'none'
    }`
  )
  push()
  const unknownRel = [...stats.relrefTargets].filter(
    (s) =>
      !candidates.some((c) => c.slug === s) &&
      !existingSlugs.has(s.toLowerCase())
  )
  push(
    `relref targets that exist in neither the import set nor Sanity (dead links): ${unknownRel.join(', ') || 'none'}`
  )
  push()
  const audit = { remaining: 0, literalMarkers: [] }
  for (const c of selected) auditSpans(c.blocks, audit)
  const sp = stats.spacing
  push(`## Mark spacing (one space around strong/em/code/link)`)
  push()
  push(`- boundaries already spaced (exactly one): ${sp.already}`)
  push(`- spaces inserted: ${sp.inserted}`)
  push(`- multiple spaces collapsed to one: ${sp.collapsed}`)
  push(`- no space added because of adjacent punctuation: ${sp.punct}`)
  push(
    `- ASSERT boundaries still needing insert/collapse after fix: ${audit.remaining} ${audit.remaining ? 'FAIL' : 'OK'}`
  )
  push(
    `- ASSERT literal \`**\`/\`__\` in non-code spans: ${audit.literalMarkers.length} ${audit.literalMarkers.length ? 'FAIL' : 'OK'}`
  )
  for (const m of audit.literalMarkers) push(`  - \`${m.replace(/`/g, "'")}\``)
  for (const [kind, title] of [
    ['inserted', 'Inserted (before -> after)'],
    ['collapsed', 'Collapsed (before -> after)'],
    ['already', 'Already spaced (unchanged)'],
    ['punct', 'Punctuation-adjacent (unchanged)'],
  ]) {
    push()
    push(`${title}:`)
    push()
    for (const x of sp.samples[kind]) push(`- ${x}`)
  }
  push()
  push(`## Unhandled syntax`)
  push()
  const un = Object.entries(stats.unhandled)
  if (un.length) for (const [k, v] of un) push(`- ${k}: ${v}`)
  else push('- none flagged by the pre-processor')
  if (stats.strayStarSamples.length) {
    push(`- stray \`**\` stripped (span text before -> after):`)
    for (const x of stats.strayStarSamples) push(`  - ${x.replace(/`/g, "'")}`)
  }
  if (stats.scriptSamples.length) {
    push(`- dropped <script> embeds (samples):`)
    for (const s of [...new Set(stats.scriptSamples)])
      push(`  - \`${s.replace(/`/g, "'")}\``)
  }
  push(
    '- Not preserved: video poster images (schema has no field); <details>/<summary> are flattened by block-tools; table cell formatting becomes plain text; strike-through (converter rule drops the mark).'
  )
  push()
  push(`## Images`)
  push()
  push(
    `- references in body: ${imageRefs.length}; unique remote URLs: ${uniqueUrls.size}; local/non-http dropped: ${droppedLocal.length}`
  )
  push(
    `- hosts: ${Object.entries(hostCounts)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ')}`
  )
  push(
    realMode
      ? `- uploaded/cached: ${[...urlResult.values()].filter((r) => r.ok).length}; failed: ${unreachable.length}`
      : args.noCheckImages
        ? '- reachability not checked (--no-check-images)'
        : `- reachable: ${[...urlResult.values()].filter((r) => r?.ok).length}; unreachable: ${unreachable.length}`
  )
  push(
    `- unreachable images kept as external-url \`otherImage\` blocks: ${keptExternal.length}`
  )
  push()
  push(`### Unreachable images`)
  push()
  for (const u of unreachable)
    push(`- ${u.url} — ${u.reason} (posts: ${u.posts.join(', ')})`)
  if (!unreachable.length) push('- none')
  push()
  push(`### Non-image URLs dropped`)
  push()
  for (const l of droppedNonImage) push(`- ${l.slug}: ${l.url} (${l.reason})`)
  if (!droppedNonImage.length) push('- none')
  push()
  push(`### Local-path images dropped`)
  push()
  for (const l of droppedLocal) push(`- ${l.slug}: \`${l.url}\``)
  if (!droppedLocal.length) push('- none')
  push()
  push(`## missingMeta (description / cover not provided)`)
  push()
  push(`Meta dir: \`${path.relative(REPO_ROOT, META_DIR)}\``)
  push()
  for (const m of missingMeta.slice(0, 400))
    push(`- ${m.slug}: ${m.problems.join('; ')}`)
  if (!missingMeta.length) push('- none')
  if (convertFailures.length) {
    push()
    push(`## Conversion failures`)
    for (const f of convertFailures)
      push(`- ${f.file}: ${f.error.split('\n')[0]}`)
  }
  if (writeFailures.length) {
    push()
    push(`## Write failures`)
    for (const f of writeFailures) push(`- ${f.slug}: ${f.error}`)
  }
  fs.writeFileSync(path.join(outDir, 'report.md'), `${lines.join('\n')}\n`)

  console.log(
    `done. candidates=${candidates.length} processed=${selected.length} skipped=${skipped.length} -> ${outDir}`
  )
  if (categoryErrors.length) {
    console.error(
      `\nCATEGORY ERRORS (${categoryErrors.length}):\n- ${categoryErrors.join('\n- ')}`
    )
    process.exitCode = 1
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
