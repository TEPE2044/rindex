/** 应用与窗口的类型定义及内置应用配置 */

export type WindowContent = 'search' | 'links' | 'about' | 'wallpaper'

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

/** 个性化（更换壁纸）应用 */
export const wallpaperApp: AppConfig = {
    name: '个性化',
    icon: 'mdi:image-multiple-outline',
    content: 'wallpaper',
    w: 520,
    h: 380,
}

export const desktopApps: AppConfig[] = [
    { name: '搜索', icon: 'mdi:magnify', content: 'search', w: 640, h: 420 },
    { name: '网站导航', icon: 'mdi:compass-outline', content: 'links', w: 620, h: 460 },
    { name: 'Edge', icon: 'logos:microsoft-edge', url: 'https://www.bing.com' },
    { name: 'GitHub', icon: 'mdi:github', url: 'https://github.com' },
    { name: '哔哩哔哩', icon: 'ri:bilibili-fill', url: 'https://www.bilibili.com' },
    { name: '关于', icon: 'mdi:information-outline', content: 'about', w: 420, h: 320 },
]

export const startMenuApps: AppConfig[] = [
    { name: '搜索', icon: 'mdi:magnify', content: 'search', w: 640, h: 420 },
    { name: '网站导航', icon: 'mdi:compass-outline', content: 'links', w: 620, h: 460 },
    { name: 'Edge', icon: 'logos:microsoft-edge', url: 'https://www.bing.com' },
    { name: 'GitHub', icon: 'mdi:github', url: 'https://github.com' },
    { name: '哔哩哔哩', icon: 'ri:bilibili-fill', url: 'https://www.bilibili.com' },
    { name: '关于', icon: 'mdi:information-outline', content: 'about', w: 420, h: 320 },
    wallpaperApp,
    { name: 'V2EX', icon: 'simple-icons:v2ex', url: 'https://www.v2ex.com' },
    { name: '知乎', icon: 'ri:zhihu-fill', url: 'https://www.zhihu.com' },
]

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

export interface QuickSite {
    name: string
    icon: string
    url: string
}

export const quickSites: QuickSite[] = [
    { name: 'GitHub', icon: 'mdi:github', url: 'https://github.com' },
    { name: '哔哩哔哩', icon: 'ri:bilibili-fill', url: 'https://www.bilibili.com' },
    { name: '知乎', icon: 'ri:zhihu-fill', url: 'https://www.zhihu.com' },
    { name: 'YouTube', icon: 'logos:youtube-icon', url: 'https://www.youtube.com' },
    { name: 'StackOverflow', icon: 'logos:stack-overflow-icon', url: 'https://stackoverflow.com' },
    { name: '掘金', icon: 'simple-icons:juejin', url: 'https://juejin.cn' },
    { name: 'V2EX', icon: 'simple-icons:v2ex', url: 'https://www.v2ex.com' },
    { name: '微博', icon: 'ri:weibo-fill', url: 'https://weibo.com' },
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

export interface LinkGroup {
    title: string
    sites: QuickSite[]
}

export const linkGroups: LinkGroup[] = [
    {
        title: '开发',
        sites: [
            { name: 'GitHub', icon: 'mdi:github', url: 'https://github.com' },
            { name: 'StackOverflow', icon: 'logos:stack-overflow-icon', url: 'https://stackoverflow.com' },
            { name: '掘金', icon: 'simple-icons:juejin', url: 'https://juejin.cn' },
            { name: 'V2EX', icon: 'simple-icons:v2ex', url: 'https://www.v2ex.com' },
            { name: 'MDN', icon: 'logos:mdnwebdocs', url: 'https://developer.mozilla.org' },
            { name: 'npm', icon: 'logos:npm-icon', url: 'https://www.npmjs.com' },
        ],
    },
    {
        title: '学习',
        sites: [
            { name: '知乎', icon: 'ri:zhihu-fill', url: 'https://www.zhihu.com' },
            { name: 'B站', icon: 'ri:bilibili-fill', url: 'https://www.bilibili.com' },
            { name: 'Wikipedia', icon: 'ri:wikipedia-fill', url: 'https://www.wikipedia.org' },
            { name: 'Coursera', icon: 'logos:coursera', url: 'https://www.coursera.org' },
        ],
    },
    {
        title: '娱乐',
        sites: [
            { name: 'YouTube', icon: 'logos:youtube-icon', url: 'https://www.youtube.com' },
            { name: '微博', icon: 'ri:weibo-fill', url: 'https://weibo.com' },
            { name: '网易云音乐', icon: 'ri:netease-cloud-music-fill', url: 'https://music.163.com' },
            { name: '豆瓣', icon: 'ri:douban-fill', url: 'https://www.douban.com' },
        ],
    },
]
