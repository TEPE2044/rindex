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
    { name: 'Bing', icon: 'logos:microsoft-bing', url: 'https://www.bing.com/search?q=' },
    { name: '百度', icon: 'simple-icons:baidu', url: 'https://www.baidu.com/s?wd=' },
    { name: 'Google', icon: 'logos:google-icon', url: 'https://www.google.com/search?q=' },
    { name: 'DuckDuckGo', icon: 'mdi:duck', url: 'https://duckduckgo.com/?q=' },
]

export interface Wallpaper {
    name: string
    src: string
}

export const wallpapers: Wallpaper[] = [
    { name: '蔚蓝', src: '/blue.png' },
    { name: 'Vista', src: '/vista.png' },
    { name: '水珠 Aero', src: '/wp-aero.jpg' },
    { name: '日光之城', src: '/wp-solar.jpg' },
]

/** 可编辑的快捷链接（核心面板使用，持久化到 localStorage） */
export interface UserLink {
    id: string
    name: string
    url: string
    group: string
}

/** 分组名（模拟资源管理器的文件夹） */
export const linkGroups = ['常用', '开发', '学习', '娱乐']

const mk = (id: string, name: string, url: string, group: string): UserLink => ({ id, name, url, group })

/** 默认快捷链接（首次使用载入，可在核心面板增删） */
export const defaultLinks: UserLink[] = [
    mk('c1', 'GitHub', 'https://github.com', '常用'),
    mk('c2', '哔哩哔哩', 'https://www.bilibili.com', '常用'),
    mk('c3', '知乎', 'https://www.zhihu.com', '常用'),
    mk('c4', 'YouTube', 'https://www.youtube.com', '常用'),
    mk('c5', 'StackOverflow', 'https://stackoverflow.com', '常用'),
    mk('c6', '掘金', 'https://juejin.cn', '常用'),
    mk('c7', 'V2EX', 'https://www.v2ex.com', '常用'),
    mk('c8', '微博', 'https://weibo.com', '常用'),
    mk('d1', 'MDN', 'https://developer.mozilla.org', '开发'),
    mk('d2', 'npm', 'https://www.npmjs.com', '开发'),
    mk('d3', 'TypeScript', 'https://www.typescriptlang.org', '开发'),
    mk('d4', 'Vue', 'https://cn.vuejs.org', '开发'),
    mk('d5', 'Vite', 'https://cn.vitejs.dev', '开发'),
    mk('d6', 'V2EX', 'https://www.v2ex.com', '开发'),
    mk('s1', 'Wikipedia', 'https://www.wikipedia.org', '学习'),
    mk('s2', 'Coursera', 'https://www.coursera.org', '学习'),
    mk('s3', 'B站课堂', 'https://www.bilibili.com', '学习'),
    mk('s4', '知乎', 'https://www.zhihu.com', '学习'),
    mk('e1', '网易云音乐', 'https://music.163.com', '娱乐'),
    mk('e2', '豆瓣', 'https://www.douban.com', '娱乐'),
    mk('e3', 'YouTube', 'https://www.youtube.com', '娱乐'),
    mk('e4', '哔哩哔哩', 'https://www.bilibili.com', '娱乐'),
]
