/** 用户偏好与链接数据的响应式存储，持久化到 localStorage */
import { ref, watch } from 'vue'
import { defaultLinks, wallpapers, type UserLink } from './apps'

const KEY = {
    wallpaper: 'reks-wallpaper',
    username: 'reks-username',
    engine: 'reks-engine',
    links: 'reks-links-v1',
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

/** 当前壁纸（内置 src / 图片 URL / 本地上传的 dataURL） */
export const wallpaper = ref(load(KEY.wallpaper, wallpapers[0]!.src))
watch(wallpaper, v => persist(KEY.wallpaper, v))

/** 开始菜单显示的用户名 */
export const username = ref(load(KEY.username, 'Elisa'))
watch(username, v => persist(KEY.username, v))

/** 默认搜索引擎（searchEngines 的下标） */
export const engineIdx = ref(load(KEY.engine, 0))
watch(engineIdx, v => persist(KEY.engine, v))

/** 快捷链接（核心面板可编辑） */
export const links = ref<UserLink[]>(load(KEY.links, defaultLinks))
watch(links, v => persist(KEY.links, v), { deep: true })

/** 恢复默认链接 */
export const resetLinks = () => {
    links.value = defaultLinks.map(l => ({ ...l }))
}
