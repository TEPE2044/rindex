/** 用户偏好与链接数据的响应式存储，持久化到 localStorage */
import { ref, watch } from 'vue'
import { defaultLinks, linkGroups, type UserLink } from './apps'

const KEY = {
    wallpaper: 'reks-wallpaper',
    wallpaperFit: 'reks-wallpaper-fit',
    username: 'reks-username',
    engine: 'reks-engine',
    links: 'reks-links-v3',
    groups: 'reks-groups-v3',
    autoFullscreen: 'reks-auto-fullscreen',
}

function load<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key)
        return raw === null ? fallback : (JSON.parse(raw) as T)
    } catch {
        return fallback
    }
}

function persist(key: string, value: unknown) {
    try {
        localStorage.setItem(key, JSON.stringify(value))
    } catch {
        /* 容量超限（如超大 dataURL 壁纸）时静默忽略 */
    }
}

/** 历史存储的壁纸路径可能是根绝对形式（/blue.png），统一迁移为相对路径以兼容 file:// 直开 */
function normalizeWallpaper(v: unknown): string {
    if (typeof v !== 'string') return './blue.png'
    if (v.startsWith('/') && !v.startsWith('//')) return '.' + v
    return v
}

/** 当前壁纸（内置 src / 图片 URL / 本地上传的 dataURL） */
export const wallpaper = ref(normalizeWallpaper(load(KEY.wallpaper, './blue.png')))
watch(wallpaper, v => persist(KEY.wallpaper, v))

/** 壁纸显示方式（同 Win7 桌面背景的五种方式） */
export type WallpaperFit = 'cover' | 'contain' | 'fill' | 'center' | 'tile'
export const wallpaperFit = ref<WallpaperFit>(load(KEY.wallpaperFit, 'cover'))
watch(wallpaperFit, v => persist(KEY.wallpaperFit, v))

/** 开始菜单显示的用户名 */
export const username = ref(load(KEY.username, 'Elisa'))
watch(username, v => persist(KEY.username, v))

/** 默认搜索引擎（searchEngines 的下标） */
export const engineIdx = ref(load(KEY.engine, 0))
watch(engineIdx, v => persist(KEY.engine, v))

/** 快捷链接（核心面板可编辑） */
export const links = ref<UserLink[]>(load(KEY.links, defaultLinks))
watch(links, v => persist(KEY.links, v), { deep: true })

/** 分组列表（核心面板可编辑） */
export const groups = ref<string[]>(load(KEY.groups, [...linkGroups]))
watch(groups, v => persist(KEY.groups, v), { deep: true })

/** 启动时自动全屏（浏览器限制：无手势时会转为首次点击进入） */
export const autoFullscreen = ref(load(KEY.autoFullscreen, true))
watch(autoFullscreen, v => persist(KEY.autoFullscreen, v))

/** 恢复默认链接与分组 */
export const resetLinks = () => {
    links.value = defaultLinks.map(l => ({ ...l }))
    groups.value = [...linkGroups]
}
