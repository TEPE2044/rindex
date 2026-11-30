<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { searchEngines, type UserLink } from '../apps'
import { engineIdx, groups, links, resetLinks, username, wallpaper, wallpaperFit, autoFullscreen } from '../prefs'

const resetHint = ref(false)
const onReset = () => {
    resetLinks()
    resetHint.value = true
    window.setTimeout(() => (resetHint.value = false), 2000)
}

/* ---------- 配置导出 / 导入 ---------- */
const importHint = ref('')
const importErr = ref(false)
let hintTimer: number | undefined
const flashHint = (msg: string, err = false) => {
    importErr.value = err
    importHint.value = msg
    window.clearTimeout(hintTimer)
    hintTimer = window.setTimeout(() => (importHint.value = ''), 2500)
}

const exportConfig = () => {
    const payload = {
        app: 'rindex-config',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {
            links: links.value,
            groups: groups.value,
            wallpaper: wallpaper.value,
            wallpaperFit: wallpaperFit.value,
            username: username.value,
            engineIdx: engineIdx.value,
        },
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `rindex-config-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    flashHint('已导出')
}

const applyData = (d: Record<string, unknown>) => {
    if (Array.isArray(d.links)) {
        links.value = d.links
            .filter((l): l is Record<string, unknown> => !!l && typeof l === 'object' && typeof l.name === 'string' && typeof l.url === 'string')
            .map((l, i) => ({
                id: typeof l.id === 'string' ? l.id : `i${Date.now().toString(36)}${i}`,
                name: l.name,
                url: l.url,
                group: typeof l.group === 'string' && l.group ? l.group : '常用',
                ...(l.locked ? { locked: true } : {}),
            })) as UserLink[]
    }
    if (Array.isArray(d.groups) && d.groups.length && d.groups.every(g => typeof g === 'string')) {
        groups.value = d.groups as string[]
    }
    if (typeof d.wallpaper === 'string' && d.wallpaper) {
        const w = d.wallpaper
        wallpaper.value = w.startsWith('/') && !w.startsWith('//') ? '.' + w : w
    }
    if (typeof d.wallpaperFit === 'string' && ['cover', 'contain', 'fill', 'center', 'tile'].includes(d.wallpaperFit)) {
        wallpaperFit.value = d.wallpaperFit as typeof wallpaperFit.value
    }
    if (typeof d.username === 'string' && d.username) username.value = d.username
    if (typeof d.engineIdx === 'number' && Number.isInteger(d.engineIdx) && d.engineIdx >= 0 && d.engineIdx < searchEngines.length) {
        engineIdx.value = d.engineIdx
    }
}

const onImportFile = (e: Event) => {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
        try {
            const parsed = JSON.parse(String(reader.result)) as { data?: Record<string, unknown> }
            const d = (parsed && typeof parsed === 'object' ? parsed.data ?? parsed : null) as Record<string, unknown> | null
            if (!d || typeof d !== 'object') throw new Error('bad')
            applyData(d)
            flashHint('已导入')
        } catch {
            flashHint('导入失败：不是有效的配置文件', true)
        }
    }
    reader.readAsText(file)
}
</script>

<template>
    <div class="settings-app h-full overflow-auto box-border p-5 flex flex-col gap-5">
        <div class="row">
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:account-outline" width="16" height="16" /> 用户名
            </div>
            <input v-model="username" class="inp w-full h-9 px-3 rounded-md text-[13px]" placeholder="开始菜单显示的名字" />
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:magnify" width="16" height="16" /> 默认搜索引擎
            </div>
            <select v-model.number="engineIdx" class="inp w-full h-9 px-2.5 rounded-md text-[13px] cursor-pointer">
                <option v-for="(eng, i) in searchEngines" :key="eng.name" :value="i">{{ eng.name }}</option>
            </select>
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:link-variant" width="16" height="16" /> 快捷链接
            </div>
            <div class="flex items-center gap-2.5">
                <button class="btn flex items-center gap-1.5 px-3.5 h-9 rounded-md text-[13px]" @click="onReset">
                    <Icon icon="mdi:restore" width="15" height="15" /> 恢复默认链接
                </button>
                <span v-if="resetHint" class="hint text-[13px]">已恢复</span>
            </div>
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:fullscreen" width="16" height="16" /> 启动时全屏
            </div>
            <div class="flex items-center gap-2.5">
                <button class="switch" :class="{ on: autoFullscreen }" role="switch"
                    :aria-checked="autoFullscreen" @click="autoFullscreen = !autoFullscreen">
                    <span class="knob"></span>
                </button>
                <span class="text-[13px] text-[#24506f] font-medium">{{ autoFullscreen ? '全屏' : '普通窗口' }}</span>
            </div>
            <div class="text-xs mt-2 leading-5">
                浏览器要求全屏须由点击触发：开启后加载时会尝试全屏，失败则在首次点击页面时进入，Esc 可退出。以
                <code class="cmd">--app</code> 或 <code class="cmd">--kiosk</code> 方式启动则打开即全屏。
            </div>
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:database-export-outline" width="16" height="16" /> 配置备份
            </div>
            <div class="flex items-center gap-2.5 flex-wrap">
                <button class="btn flex items-center gap-1.5 px-3.5 h-9 rounded-md text-[13px]" @click="exportConfig">
                    <Icon icon="mdi:export" width="15" height="15" /> 导出配置
                </button>
                <label class="btn flex items-center gap-1.5 px-3.5 h-9 rounded-md text-[13px] cursor-pointer">
                    <Icon icon="mdi:import" width="15" height="15" /> 导入配置
                    <input type="file" accept=".json,application/json" class="hidden" @change="onImportFile">
                </label>
                <span v-if="importHint" class="hint text-[13px]" :class="{ err: importErr }">{{ importHint }}</span>
            </div>
            <div class="text-xs mt-2 leading-5">
                导出为 JSON 文件，包含链接、分组、壁纸与个性化设置；更新版本后可随时导入恢复。
            </div>
        </div>

        <div class="foot text-xs mt-auto leading-5">
            所有设置均保存在浏览器本地（localStorage），刷新不丢失。
        </div>
    </div>
</template>

<style lang="scss" scoped>
.label {
    color: #24506f;
    font-weight: 600;
}

.inp {
    background: rgba(255, 255, 255, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.7);
    color: #12395c;
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.1), 0 1px 0 rgba(255, 255, 255, 0.5);

    &:focus {
        border-color: rgba(255, 255, 255, 0.95);
        outline: none;
        box-shadow: 0 0 6px rgba(120, 180, 240, 0.5);
    }

    &::placeholder {
        color: #6c8ba5;
    }

    option {
        color: #1a1a1a;
        background: #fff;
    }
}

.btn {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.42), rgba(255, 255, 255, 0.16));
    border: 1px solid rgba(255, 255, 255, 0.65);
    color: #17456e;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
    transition: all 0.15s;

    &:hover {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.3));
    }
}

.switch {
    width: 46px;
    height: 24px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.65);
    position: relative;
    cursor: pointer;
    transition: background 0.2s;
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.12);

    .knob {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: linear-gradient(180deg, #fff, #cfe0f0);
        box-shadow: 0 1px 3px rgba(20, 50, 80, 0.35);
        transition: left 0.2s;
    }

    &.on {
        background: linear-gradient(180deg, #6aa9e4, #2c6cb5);
        border-color: #1f5ba8;

        .knob {
            left: 24px;
            background: linear-gradient(180deg, #fff, #e8f3fd);
        }
    }
}

.cmd {
    background: rgba(255, 255, 255, 0.45);
    border-radius: 4px;
    padding: 1px 5px;
    font-family: Consolas, monospace;
    font-size: 11px;
    color: #17456e;
}

.hint {
    color: #1e7d46;
    font-weight: 600;

    &.err {
        color: #b3261e;
    }
}

.foot {
    color: #3d6485;
}
</style>
