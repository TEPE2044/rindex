<script lang="ts" setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import type { WinState } from '../apps'
import AboutApp from './AboutApp.vue'
import WallpaperApp from './WallpaperApp.vue'
import SettingsApp from './SettingsApp.vue'

const props = defineProps<{ win: WinState; active: boolean }>()
const emit = defineEmits<{
    focus: []
    close: []
    minimize: []
    toggleMax: []
}>()

const contentComp = computed(() => {
    switch (props.win.content) {
        case 'about': return AboutApp
        case 'wallpaper': return WallpaperApp
        case 'settings': return SettingsApp
    }
})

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
        :class="{ active, minimized: win.minimized }" :style="style" @pointerdown="emit('focus')" @click.stop
        v-show="!win.minimized">
        <!-- 标题栏 -->
        <div class="titlebar flex items-center gap-2 pl-3 pr-1 h-9 cursor-default select-none" @pointerdown="startDrag"
            @dblclick="emit('toggleMax')">
            <Icon :icon="win.icon" width="16" height="16" class="shrink-0" />
            <span class="title text-xs flex-1 truncate">{{ win.title }}</span>
            <div class="ctrls flex items-center h-full">
                <button class="ctrl-btn flex items-center justify-center w-10 h-full" title="最小化"
                    @click.stop="emit('minimize')">
                    <Icon icon="mdi:minus" width="14" height="14" />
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
            <component :is="contentComp" />
        </div>
    </div>
</template>

<style lang="scss" scoped>
.aero-win {
    background:
        linear-gradient(180deg, rgba(216, 237, 250, 0.6), rgba(182, 212, 238, 0.68));
    border: 1px solid rgba(255, 255, 255, 0.55);
    outline: 1px solid rgba(21, 52, 84, 0.45);
    box-shadow: 0 14px 44px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.6);
    backdrop-filter: blur(26px) saturate(1.5);

    &.minimized {
        display: none;
    }

    &:not(.active) {
        background: linear-gradient(180deg, rgba(206, 226, 242, 0.48), rgba(178, 205, 228, 0.52));
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.3);

        .titlebar {
            .title {
                color: rgba(16, 49, 79, 0.55);
            }

            .ctrl-btn {
                color: rgba(16, 49, 79, 0.5);
            }
        }
    }
}

.titlebar {
    background: linear-gradient(180deg,
            rgba(255, 255, 255, 0.38) 0%,
            rgba(255, 255, 255, 0.12) 55%,
            rgba(126, 176, 216, 0.22) 100%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.45);
    color: #10314f;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
}

.ctrl-btn {
    color: #10314f;
    transition: background 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.4);
    }
}

.close-btn {
    &:hover {
        background: rgba(220, 60, 50, 0.85);
    }
}

.content {
    background: transparent;
}
</style>
