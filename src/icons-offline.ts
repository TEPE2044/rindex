/** 离线图标注册：加载构建期抓取的 Iconify 数据，运行时不再请求图标 API */
import { addCollection } from '@iconify/vue'
import bundleRaw from './icon-bundle.json?raw'

export function registerOfflineIcons() {
    try {
        const bundle = JSON.parse(bundleRaw) as Record<string, Parameters<typeof addCollection>[0]>
        for (const data of Object.values(bundle)) addCollection(data)
    } catch {
        /* bundle 缺失或损坏时由 Iconify API 兜底 */
    }
}
