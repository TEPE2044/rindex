<script lang="ts" setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import type { WinState } from '../apps'
import SearchHub from './SearchHub.vue'
import LinksApp from './LinksApp.vue'
import AboutApp from './AboutApp.vue'
import WallpaperApp from './WallpaperApp.vue'

const props = defineProps<{ win: WinState; active: boolean; wallpaper: string }>()
const emit = defineEmits<{
    focus: []
    close: []
    minimize: []
    toggleMax: []
    selectWallpaper: [src: string]
}>()

const contentComp = computed(() => {
    switch (props.win.content) {
        case 'search': return SearchHub
        case 'links': return LinksApp
        case 'about': return AboutApp
        case 'wallpaper': return WallpaperApp
    }
})

/** 仅壁纸应用接收当前壁纸状态 */
const contentProps = computed(() =>
    props.win.content === 'wallpaper' ? { wallpaper: props.wallpaper } : {}
)

/** 拖动：按下标题栏后 pointermove 更新坐标 */
const startDrag = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('.ctrl-btn')) return
    emit('focus')
    if (props.win.maximized) return

    const startX = e.clientX - props.win.x
    const startY = e.clientY - props.win.y
    const onMove = (ev: PointerEvent) => {
        props.win.x = Math.max(0, ev.clientX - startX)
        props.win.y = Math.max(0, ev.clientY - startY)
    }
    const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
}

const style = computed(() => props.win.maximized
    ? { left: '0px', top: '0px', width: '100%', height: 'calc(100% - 40px)', zIndex: props.win.z }
    : {
        left: `${props.win.x}px`, top: `${props.win.y}px`,
        width: `${props.win.w}px`, height: `${props.win.h}px`, zIndex: props.win.z,
    })
</script>

<template>
    <div class="aero-win absolute flex flex-col rounded-lg overflow-hidden box-border"
        :class="{ active, minimized: win.minimized }" :style="style" @pointerdown="emit('focus')" v-show="!win.minimized">
        <!-- 标题栏 -->
        <div class="titlebar flex items-center gap-2 pl-3 pr-1 h-9 cursor-default select-none" @pointerdown="startDrag"
            @dblclick="emit('toggleMax')">
            <Icon :icon="win.icon" width="16" height="16" class="shrink-0" />
            <span class="title text-xs flex-1 truncate">{{ win.title }}</span>
            <div class="ctrls flex items-center h-full">
                <button class="ctrl-btn flex items-center justify-center w-10 h-full" title="最小化"
                    @click.stop="emit('minimize')">
                    <Icon icon="mdi:minimize" width="14" height="14" />
                </button>
                <button class="ctrl-btn flex items-center justify-center w-10 h-full" title="最大化/还原"
                    @click.stop="emit('toggleMax')">
                    <Icon :icon="win.maximized ? 'mdi:window-restore' : 'mdi:window-maximize'" width="13" height="13" />
                </button>
                <button class="ctrl-btn close-btn flex items-center justify-center w-11 h-full rounded-tr-lg" title="关闭"
                    @click.stop="emit('close')">
                    <Icon icon="mdi:close" width="15" height="15" />
                </button>
            </div>
        </div>

        <!-- 内容区 -->
        <div class="content flex-1 overflow-hidden">
            <component :is="contentComp" v-bind="contentProps" @select-wallpaper="emit('selectWallpaper', $event)" />
        </div>
    </div>
</template>

<style lang="scss" scoped>
.aero-win {
    background:
        linear-gradient(180deg, rgba(28, 48, 72, 0.92), rgba(14, 26, 44, 0.94));
    border: 1px solid rgba(170, 215, 255, 0.35);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.22);
    backdrop-filter: blur(24px) saturate(1.3);

    &.minimized {
        display: none;
    }

    &:not(.active) {
        border-color: rgba(255, 255, 255, 0.18);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);

        .titlebar {
            .title {
                color: rgba(255, 255, 255, 0.5);
            }
        }
    }
}

.titlebar {
    background: linear-gradient(180deg,
            rgba(140, 195, 245, 0.45) 0%,
            rgba(80, 130, 190, 0.28) 45%,
            rgba(50, 85, 135, 0.22) 55%,
            rgba(70, 115, 170, 0.32) 100%);
    border-bottom: 1px solid rgba(0, 0, 0, 0.35);
    color: #fff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.ctrl-btn {
    color: rgba(255, 255, 255, 0.9);
    transition: background 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.18);
    }
}

.close-btn {
    &:hover {
        background: rgba(220, 60, 50, 0.85);
    }
}

.content {
    background: rgba(10, 18, 32, 0.35);
}
</style>
