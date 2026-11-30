/** 网站 favicon 运行时获取与持久缓存：首次访问后台抓取，转 dataURL 存入 localStorage */
import { ref, watch } from 'vue'

const KEY = 'reks-favicon-cache-v1'

const cache = ref<Record<string, string>>((() => {
    try {
        return JSON.parse(localStorage.getItem(KEY) ?? '{}')
    } catch {
        return {}
    }
})())

watch(cache, v => {
    try {
        localStorage.setItem(KEY, JSON.stringify(v))
    } catch {
        /* 容量超限忽略，缓存仍在本会话内有效 */
    }
}, { deep: true })

const hostOf = (url: string): string | null => {
    try {
        return new URL(url).hostname
    } catch {
        return null
    }
}

/** 读取已缓存的图标 dataURL（无则空串） */
export const cachedFavicon = (url: string): string => {
    const host = hostOf(url)
    return (host && cache.value[host]) || ''
}

/** 丢弃坏缓存（如缓存数据损坏导致图片加载失败） */
export const dropFavicon = (url: string): void => {
    const host = hostOf(url)
    if (host && cache.value[host]) {
        const next = { ...cache.value }
        delete next[host]
        cache.value = next
    }
}

const inflight = new Set<string>()
const failedHosts = new Set<string>()

const blobToDataUrl = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('read fail'))
    reader.readAsDataURL(blob)
})

/** Image + canvas 解码转 dataURL（file:// 页面 fetch 不可用时的兜底，需源站允许跨域） */
const viaCanvas = (src: string): Promise<string | null> => new Promise(resolve => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
        try {
            const canvas = document.createElement('canvas')
            canvas.width = img.naturalWidth
            canvas.height = img.naturalHeight
            canvas.getContext('2d')?.drawImage(img, 0, 0)
            resolve(canvas.toDataURL('image/png'))
        } catch {
            resolve(null) // 画布被污染：源站未允许跨域
        }
    }
    img.onerror = () => resolve(null)
    img.src = src
})

/**
 * 后台抓取并缓存站点图标；任何失败均静默——
 * 显示层自会按 本地文件/在线图/首字母 回退。
 * 缓存源选用 icon.horse：响应带 Access-Control-Allow-Origin: *，
 * 是少数允许 file:// 页面跨域读取并转存 dataURL 的图标服务。
 */
export function fetchFavicon(pageUrl: string): void {
    const host = hostOf(pageUrl)
    if (!host || cache.value[host] || inflight.has(host) || failedHosts.has(host)) return
    inflight.add(host)

    const save = (dataUrl: string) => {
        cache.value = { ...cache.value, [host]: dataUrl }
    }

    ;(async () => {
        try {
            const res = await fetch(`https://icon.horse/icon/${host}`, { mode: 'cors' })
            if (res.ok && res.headers.get('content-type')?.startsWith('image/')) {
                save(await blobToDataUrl(await res.blob()))
                return
            }
            throw new Error(String(res.status))
        } catch {
            const dataUrl = await viaCanvas(`https://icon.horse/icon/${host}`)
            if (dataUrl) save(dataUrl)
            else failedHosts.add(host)
        }
    })().finally(() => inflight.delete(host))
}
