/**
 * 构建期图标收集脚本：扫描 src 中的 Iconify 图标名，
 * 从 Iconify API 抓取对应 SVG 数据，生成 src/icon-bundle.json。
 * 运行：node scripts/gen-icons.mjs（失败容忍——保留旧 bundle，运行时 API 兜底）
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../src', import.meta.url))
const OUT = fileURLToPath(new URL('../src/icon-bundle.json', import.meta.url))
const KNOWN_PREFIXES = new Set([
    'mdi', 'logos', 'simple-icons', 'ri', 'ph', 'tabler', 'ic', 'lucide',
    'material-symbols', 'fluent', 'bi', 'carbon', 'octicon',
    'streamline-logos', 'flat-color-icons', 'skill-icons', 'emojione', 'noto',
])
const NAME_RE = /['"]([a-z][a-z0-9]{1,24}):([a-z0-9][a-z0-9-]*)['"]/g

function walk(dir, files = []) {
    for (const name of readdirSync(dir)) {
        const p = join(dir, name)
        const st = statSync(p)
        if (st.isDirectory()) walk(p, files)
        else if (/\.(vue|ts)$/.test(name) && name !== 'icon-bundle.json') files.push(p)
    }
    return files
}

const found = new Map()
for (const file of walk(SRC)) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(NAME_RE)) {
        const [, prefix, name] = m
        if (!KNOWN_PREFIXES.has(prefix)) continue
        if (!found.has(prefix)) found.set(prefix, new Set())
        found.get(prefix).add(name)
    }
}

if (found.size === 0) {
    console.warn('[gen-icons] 未扫描到任何图标名，保留现有 bundle')
    process.exit(0)
}

const bundle = {}
let ok = 0
for (const [prefix, names] of found) {
    try {
        const res = await fetch(`https://api.iconify.design/${prefix}.json?icons=${[...names].join(',')}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        const missing = [...names].filter(n => !data.icons?.[n])
        if (missing.length) console.warn(`[gen-icons] ${prefix} 缺失: ${missing.join(', ')}`)
        bundle[prefix] = data
        ok++
    } catch (e) {
        console.warn(`[gen-icons] 抓取 ${prefix} 失败（运行时将由 API 兜底）: ${e.message}`)
    }
}

writeFileSync(OUT, JSON.stringify(bundle, null, 2))
const total = Object.values(bundle).reduce((n, d) => n + Object.keys(d.icons ?? {}).length, 0)
console.log(`[gen-icons] 已生成 ${ok} 个集合、${total} 个图标 -> src/icon-bundle.json`)

// 生成 public/favicons 本地图标清单（运行时避免无谓的 404 探测）
const favDir = fileURLToPath(new URL('../public/favicons', import.meta.url))
let localFavicons = []
try {
    localFavicons = readdirSync(favDir)
        .filter(f => /\.(ico|png|jpg|jpeg|svg)$/i.test(f))
        .map(f => f.replace(/\.(ico|png|jpg|jpeg|svg)$/i, ''))
} catch {
    /* 目录不存在 */
}
writeFileSync(fileURLToPath(new URL('../src/local-favicons.json', import.meta.url)), JSON.stringify(localFavicons))
console.log(`[gen-icons] 本地 favicon 清单: ${localFavicons.join(', ') || '(空)'}`)
