<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { desktopApps, wallpaperApp, type AppConfig, type WinState } from '../apps'
import SearchHub from '../components/SearchHub.vue'
import AppWindow from '../components/AppWindow.vue'
import StartMenu from '../components/StartMenu.vue'
import Taskbar from '../components/Taskbar.vue'

/* ---------- 开始菜单 ---------- */
const isMenuOpen = ref(false)
const toggleStartMenu = () => (isMenuOpen.value = !isMenuOpen.value)
const closeMenu = () => (isMenuOpen.value = false)

/* ---------- 壁纸 ---------- */
const wallpaper = ref('/blue.png')
const openWallpaper = () => {
    closeMenu()
    launch(wallpaperApp)
}
const selectWallpaper = (src: string) => (wallpaper.value = src)

const onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeMenu()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

/* ---------- 桌面图标 ---------- */
const selectedIcon = ref<string | null>(null)

/* ---------- 窗口系统 ---------- */
let winSeq = 0
let zTop = 10
const windows = ref<WinState[]>([])
const activeId = ref<number | null>(null)

const launch = (app: AppConfig) => {
    // 外部链接：新标签页
    if (app.url) {
        window.open(app.url, '_blank')
        return
    }
    if (!app.content) return
    // 已打开同内容窗口则激活
    const existing = windows.value.find(w => w.content === app.content)
    if (existing) {
        activateWin(existing.id)
        return
    }
    const deskW = window.innerWidth
    const deskH = window.innerHeight - 40
    const w = Math.min(app.w ?? 560, deskW - 40)
    const h = Math.min(app.h ?? 400, deskH - 40)
    const id = ++winSeq
    windows.value.push({
        id,
        title: app.name,
        icon: app.icon,
        content: app.content,
        x: Math.max(20, (deskW - w) / 2 + (windows.value.length % 5) * 26 - 50),
        y: Math.max(20, (deskH - h) / 2 + (windows.value.length % 5) * 22 - 40),
        w, h,
        z: ++zTop,
        minimized: false,
        maximized: false,
    })
    activeId.value = id
}

const activateWin = (id: number) => {
    const win = windows.value.find(w => w.id === id)
    if (!win) return
    if (win.minimized) win.minimized = false
    win.z = ++zTop
    activeId.value = id
    closeMenu()
}

const minimizeWin = (id: number) => {
    const win = windows.value.find(w => w.id === id)
    if (!win) return
    win.minimized = true
    if (activeId.value === id) activeId.value = null
}

const toggleMaxWin = (id: number) => {
    const win = windows.value.find(w => w.id === id)
    if (!win) return
    if (win.maximized) {
        Object.assign(win, win.prev!)
        win.maximized = false
    } else {
        win.prev = { x: win.x, y: win.y, w: win.w, h: win.h }
        win.maximized = true
    }
    win.z = ++zTop
}

const closeWin = (id: number) => {
    windows.value = windows.value.filter(w => w.id !== id)
    if (activeId.value === id) activeId.value = null
}

const openDesktopIcon = (app: AppConfig) => {
    selectedIcon.value = null
    launch(app)
}

/** 桌面上是否没有可见窗口（决定中央搜索卡是否前置显示） */
const hasVisibleWin = computed(() => windows.value.some(w => !w.minimized))
</script>

<template>
    <div class="reks-screen flex flex-col w-full h-screen overflow-hidden relative" @click="closeMenu">
        <!-- 桌面区 -->
        <div class="reks-desktop w-full flex-1 overflow-hidden relative">
            <div class="desktop-bg w-full h-full">
                <img class="bg-img w-full h-full object-cover" :src="wallpaper" alt="wallpaper">
                <div class="bg-shade absolute inset-0"></div>
            </div>

            <!-- 桌面图标 -->
            <div class="desktop-icons absolute left-1 top-1 flex flex-col gap-0.5" @click.stop
                @pointerdown.stop>
                <button v-for="app in desktopApps" :key="app.name"
                    class="desk-icon flex flex-col items-center gap-1 w-[76px] py-1.5 rounded-md select-none"
                    :class="{ selected: selectedIcon === app.name }"
                    @click="selectedIcon = app.name" @dblclick="openDesktopIcon(app)">
                    <Icon :icon="app.icon" width="34" height="34" class="drop-shadow" />
                    <span class="label text-[11px] leading-tight text-center px-0.5 break-all">{{ app.name }}</span>
                </button>
            </div>

            <!-- 中央搜索（无窗口时显示，作为起始页主入口） -->
            <div class="center-hub absolute inset-0 flex items-center justify-center pointer-events-none">
                <div class="hub-card w-[560px] rounded-xl pointer-events-auto" :class="{ dim: hasVisibleWin }">
                    <div class="brand flex items-center justify-center gap-2 mt-1 mb-3 select-none">
                        <Icon icon="logos:microsoft-windows-icon" width="22" height="22" />
                        <span class="text-base tracking-wide font-medium">ReKindlers</span>
                    </div>
                    <SearchHub />
                </div>
            </div>

            <!-- 窗口 -->
            <AppWindow v-for="w in windows" :key="w.id" :win="w" :active="activeId === w.id" :wallpaper="wallpaper"
                @focus="activateWin(w.id)" @minimize="minimizeWin(w.id)" @toggle-max="toggleMaxWin(w.id)"
                @close="closeWin(w.id)" @select-wallpaper="selectWallpaper" />
        </div>

        <!-- 开始菜单 -->
        <StartMenu :visible="isMenuOpen" @launch="launch" @close="closeMenu" @open-wallpaper="openWallpaper" />

        <!-- 任务栏 -->
        <Taskbar :windows="windows" :active-id="activeId" @toggle-start="toggleStartMenu"
            @activate="activateWin" />
    </div>
</template>

<style lang="scss" scoped>
.bg-shade {
    background: radial-gradient(ellipse at center, transparent 40%, rgba(0, 10, 30, 0.35) 100%);
}

.desk-icon {
    color: #fff;

    .label {
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9), 0 0 4px rgba(0, 0, 0, 0.6);
    }

    &:hover {
        background: rgba(120, 185, 240, 0.22);
        outline: 1px solid rgba(160, 210, 255, 0.35);
    }

    &.selected {
        background: rgba(90, 150, 215, 0.35);
        outline: 1px solid rgba(170, 215, 255, 0.5);
    }
}

.center-hub {
    padding-bottom: 60px;
}

.hub-card {
    padding: 20px 22px;
    background:
        linear-gradient(180deg, rgba(30, 55, 85, 0.62), rgba(14, 28, 50, 0.68));
    border: 1px solid rgba(170, 215, 255, 0.35);
    border-radius: 12px;
    box-shadow: 0 10px 36px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(26px) saturate(1.35);
    transition: opacity 0.3s, transform 0.3s;

    &.dim {
        opacity: 0;
        transform: scale(0.96);
        pointer-events: none;
    }

    .brand {
        color: rgba(255, 255, 255, 0.9);
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
    }
}
</style>
