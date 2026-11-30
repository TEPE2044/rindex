<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { wallpaperApp, settingsApp, aboutApp, type AppConfig, type WinState } from '../apps'
import { wallpaper, wallpaperFit, type WallpaperFit } from '../prefs'
import DesktopSidebar from '../components/DesktopSidebar.vue'
import CorePanel from '../components/CorePanel.vue'
import AppWindow from '../components/AppWindow.vue'
import StartMenu from '../components/StartMenu.vue'
import Taskbar from '../components/Taskbar.vue'

/* ---------- 开始菜单 ---------- */
const isMenuOpen = ref(false)
const toggleStartMenu = () => (isMenuOpen.value = !isMenuOpen.value)
const closeMenu = () => (isMenuOpen.value = false)

/* ---------- 壁纸渲染（显示方式同 Win7：填充/适应/拉伸/居中/平铺） ---------- */
const FIT_MAP: Record<WallpaperFit, { size: string; repeat: string }> = {
    cover: { size: 'cover', repeat: 'no-repeat' },
    contain: { size: 'contain', repeat: 'no-repeat' },
    fill: { size: '100% 100%', repeat: 'no-repeat' },
    center: { size: 'auto', repeat: 'no-repeat' },
    tile: { size: 'auto', repeat: 'repeat' },
}
const bgStyle = computed(() => {
    const fit = FIT_MAP[wallpaperFit.value] ?? FIT_MAP.cover!
    return {
        backgroundImage: `url("${wallpaper.value}")`,
        backgroundSize: fit.size,
        backgroundRepeat: fit.repeat,
        backgroundPosition: 'center',
    }
})

/* ---------- 核心面板：由侧边栏控制面板打开，Esc 或磨砂层关闭 ---------- */
const panelOpen = ref(false)
const openPanel = () => (panelOpen.value = true)
const closePanel = () => (panelOpen.value = false)

/* ---------- 待机：仅显示壁纸 + 时间日期 + 解锁条 ---------- */
const standby = ref(false)
const enterStandby = () => {
    closeMenu()
    closePanel()
    standby.value = true
}
const wakeUp = () => (standby.value = false)

/* ---------- 锁屏时钟 ---------- */
const now = ref(new Date())
let clockTimer: number | undefined
const pad = (n: number) => n.toString().padStart(2, '0')
const standbyTime = computed(() => `${pad(now.value.getHours())}:${pad(now.value.getMinutes())}`)
const standbyDate = computed(() => `${now.value.getFullYear()}/${now.value.getMonth() + 1}/${now.value.getDate()}`)
const standbyWeek = computed(() => `星期${['日', '一', '二', '三', '四', '五', '六'][now.value.getDay()]}`)

/* ---------- 菜单启动项 ---------- */
const openWallpaper = () => { closeMenu(); launch(wallpaperApp) }
const openSettings = () => { closeMenu(); launch(settingsApp) }
const openAbout = () => { closeMenu(); launch(aboutApp) }

const onKeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return
    if (standby.value) wakeUp()
    else if (isMenuOpen.value) closeMenu()
    else if (panelOpen.value) closePanel()
}
onMounted(() => {
    window.addEventListener('keydown', onKeydown)
    clockTimer = window.setInterval(() => (now.value = new Date()), 1000)
})
onUnmounted(() => {
    window.removeEventListener('keydown', onKeydown)
    window.clearInterval(clockTimer)
})

/* ---------- 窗口系统 ---------- */
let winSeq = 0
let zTop = 60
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
</script>

<template>
    <div class="reks-screen flex flex-col w-full h-screen overflow-hidden relative" :class="{ 'is-standby': standby }">
        <!-- 桌面区：纯壁纸 + 侧边栏控制面板 -->
        <div class="reks-desktop w-full flex-1 overflow-hidden relative">
            <div class="desktop-bg w-full h-full">
                <div class="bg-img w-full h-full" :style="bgStyle"></div>
                <div class="bg-shade absolute inset-0"></div>
            </div>

            <!-- 侧边栏控制面板 -->
            <DesktopSidebar @open-panel="openPanel" @open-wallpaper="openWallpaper" @open-settings="openSettings"
                @open-about="openAbout" @standby="enterStandby" />

            <!-- 磨砂遮罩 -->
            <Transition name="frost">
                <div v-if="panelOpen" class="frost absolute inset-0" @click.stop="closePanel"></div>
            </Transition>

            <!-- 核心面板 -->
            <Transition name="panel">
                <div v-if="panelOpen"
                    class="panel-wrap absolute inset-0 flex items-center justify-center pointer-events-none pb-[52px]">
                    <CorePanel class="pointer-events-auto" />
                </div>
            </Transition>

            <!-- 窗口 -->
            <AppWindow v-for="w in windows" :key="w.id" :win="w" :active="activeId === w.id"
                @focus="activateWin(w.id)" @minimize="minimizeWin(w.id)" @toggle-max="toggleMaxWin(w.id)"
                @close="closeWin(w.id)" />
        </div>

        <!-- 开始菜单 -->
        <StartMenu :visible="isMenuOpen" @open-wallpaper="openWallpaper" @open-settings="openSettings"
            @open-about="openAbout" @standby="enterStandby" />

        <!-- 任务栏 -->
        <Taskbar :windows="windows" :active-id="activeId" @toggle-start="toggleStartMenu" @activate="activateWin" />

        <!-- 待机锁屏：壁纸 + 时间日期 + 解锁条 -->
        <Transition name="fade">
            <div v-if="standby" class="standby fixed inset-0 z-50 select-none">
                <div class="info absolute left-10 top-10">
                    <div class="time text-[76px] font-extralight leading-none tracking-wide">{{ standbyTime }}</div>
                    <div class="date mt-3 text-xl font-light">{{ standbyDate }} {{ standbyWeek }}</div>
                    <button class="unlock flex items-center gap-2 mt-10 px-10 h-11 rounded-full text-sm tracking-widest"
                        @click.stop="wakeUp">
                        <Icon icon="mdi:lock-open-outline" width="18" height="18" /> 点击解锁
                    </button>
                </div>
            </div>
        </Transition>
    </div>
</template>

<style lang="scss" scoped>
.bg-shade {
    pointer-events: none;
    background: radial-gradient(ellipse at center, transparent 40%, rgba(0, 10, 30, 0.35) 100%);
}

.frost {
    background: rgba(8, 16, 30, 0.25);
    backdrop-filter: blur(20px) saturate(1.25);
}

.panel-wrap {
    z-index: 5;
}

/* 待机时只保留壁纸与锁屏信息 */
.reks-screen.is-standby {

    .aero-win,
    .taskbar,
    .desktop-sidebar,
    .start-menu {
        display: none !important;
    }
}

.standby {
    color: #fff;
    cursor: default;

    .time {
        text-shadow: 0 3px 22px rgba(0, 0, 0, 0.6);
    }

    .date {
        text-shadow: 0 1px 10px rgba(0, 0, 0, 0.6);
    }

    .unlock {
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.4);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.3);
        backdrop-filter: blur(10px);
        transition: background 0.15s;

        &:hover {
            background: rgba(255, 255, 255, 0.26);
        }
    }
}

.frost-enter-active,
.frost-leave-active {
    transition: opacity 0.3s ease;
}

.frost-enter-from,
.frost-leave-to {
    opacity: 0;
}

.panel-enter-active,
.panel-leave-active {
    transition: opacity 0.28s ease, transform 0.28s ease;
}

.panel-enter-from,
.panel-leave-to {
    opacity: 0;
    transform: scale(0.96);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
