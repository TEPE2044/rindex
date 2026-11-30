/** 应用与窗口的类型定义及内置应用配置 */

export type WindowContent = 'about' | 'wallpaper' | 'settings'

export interface AppConfig {
    name: string
    icon: string
    /** 外部链接：新标签页打开 */
    url?: string
    /** 内部应用：以窗口形式打开 */
    content?: WindowContent
    /** 窗口默认尺寸 */
    w?: number
    h?: number
}

export interface WinState {
    id: number
    title: string
    icon: string
    content: WindowContent
    x: number
    y: number
    w: number
    h: number
    z: number
    minimized: boolean
    maximized: boolean
    prev?: { x: number; y: number; w: number; h: number }
}

/** 开始菜单可打开的内部应用 */
export const wallpaperApp: AppConfig = {
    name: '个性化',
    icon: 'mdi:image-multiple-outline',
    content: 'wallpaper',
    w: 600,
    h: 590,
}
export const settingsApp: AppConfig = {
    name: '设置',
    icon: 'mdi:cog-outline',
    content: 'settings',
    w: 480,
    h: 430,
}
export const aboutApp: AppConfig = {
    name: '关于',
    icon: 'mdi:information-outline',
    content: 'about',
    w: 420,
    h: 320,
}

export interface SearchEngine {
    name: string
    icon: string
    url: string
}

export const searchEngines: SearchEngine[] = [
    { name: 'Bing', icon: 'logos:bing', url: 'https://www.bing.com/search?q=' },
    { name: '百度', icon: 'simple-icons:baidu', url: 'https://www.baidu.com/s?wd=' },
    { name: 'Google', icon: 'logos:google-icon', url: 'https://www.google.com/search?q=' },
    { name: 'DuckDuckGo', icon: 'mdi:duck', url: 'https://duckduckgo.com/?q=' },
]

export interface Wallpaper {
    name: string
    src: string
}

export const wallpapers: Wallpaper[] = [
    { name: '蔚蓝', src: './blue.png' },
    { name: 'Vista', src: './vista.png' },
    { name: '水珠 Aero', src: './wp-aero.jpg' },
    { name: '日光之城', src: './wp-solar.jpg' },
]

/** 可编辑的快捷链接（核心面板使用，持久化到 localStorage） */
export interface UserLink {
    id: string
    name: string
    url: string
    group: string
    /** 锁定的默认链接：不可删除 */
    locked?: boolean
}

/** 分组名（默认仅一个分组，可在核心面板中增删） */
export const linkGroups = ['常用']

const mk = (id: string, name: string, url: string, group: string, locked = false): UserLink =>
    ({ id, name, url, group, ...(locked ? { locked } : {}) })

/** 默认快捷链接（首次使用载入；三个默认项锁定不可删除） */
export const defaultLinks: UserLink[] = [
    mk('c1', '网易云音乐', 'https://music.163.com/st/webplayer', '常用', true),
    mk('c2', 'B站', 'https://www.bilibili.com', '常用', true),
    mk('c3', 'GitHub', 'https://github.com/', '常用', true),
]
