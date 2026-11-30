<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import type { WinState } from '../apps'

defineProps<{ windows: WinState[]; activeId: number | null }>()
defineEmits<{
    toggleStart: []
    activate: [id: number]
}>()

const now = ref(new Date())
let timer: number | undefined

const fmtTime = (d: Date) =>
    `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
const fmtDate = (d: Date) => `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`

onMounted(() => {
    timer = window.setInterval(() => (now.value = new Date()), 1000)
})
onUnmounted(() => window.clearInterval(timer))
</script>

<template>
    <div class="taskbar w-full h-10 relative flex items-center" @click.stop @pointerdown.stop>
        <!-- 开始按钮 -->
        <button title="开始" class="start flex justify-center items-center w-[45px] h-[38px] shrink-0"
            @click="$emit('toggleStart')">
            <Icon class="w-full h-full start-icon" icon="streamline-logos:microsoft-windows-logo-1-solid" />
        </button>

        <!-- 分隔线 -->
        <div class="divider w-px h-6 mx-1 shrink-0"></div>

        <!-- 窗口按钮 -->
        <div class="win-btns flex items-center gap-1 flex-1 overflow-hidden px-1">
            <button v-for="w in windows" :key="w.id" :title="w.title"
                class="win-btn flex items-center gap-1.5 px-2.5 h-8 rounded-md max-w-[160px]"
                :class="{ active: activeId === w.id && !w.minimized }" @click="$emit('activate', w.id)">
                <Icon :icon="w.icon" width="15" height="15" class="shrink-0" />
                <span class="text-xs truncate">{{ w.title }}</span>
            </button>
        </div>

        <!-- 托盘区 -->
        <div class="tray flex items-center gap-2 pr-3 pl-2 h-full shrink-0">
            <Icon icon="mdi:chevron-up" width="14" height="14" class="opacity-60" />
            <Icon icon="mdi:wifi" width="15" height="15" class="tray-icon" />
            <Icon icon="mdi:volume-high" width="15" height="15" class="tray-icon" />
            <Icon icon="ri:input-method-line" width="15" height="15" class="tray-icon" />
            <div class="clock flex flex-col items-end leading-tight px-1 select-none">
                <span class="time text-xs">{{ fmtTime(now) }}</span>
                <span class="date text-[10px] opacity-70">{{ fmtDate(now) }}</span>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.taskbar {
    background:
        linear-gradient(180deg,
            rgba(130, 190, 245, 0.32) 0%,
            rgba(60, 105, 160, 0.38) 12%,
            rgba(18, 36, 60, 0.55) 45%,
            rgba(10, 22, 40, 0.62) 55%,
            rgba(30, 60, 100, 0.45) 100%);
    border-top: 1px solid rgba(180, 220, 255, 0.45);
    backdrop-filter: blur(30px) saturate(1.4);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 -4px 12px rgba(0, 0, 0, 0.25);
}

.start {
    position: relative;
    overflow: visible;
    border-radius: 0 8px 8px 0;
    background:
        linear-gradient(180deg,
            rgba(150, 200, 250, 0.5) 0%,
            rgba(70, 125, 185, 0.45) 45%,
            rgba(35, 70, 120, 0.5) 55%,
            rgba(60, 110, 170, 0.45) 100%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), inset -1px 0 0 rgba(0, 0, 0, 0.2);

    &:hover {
        filter: brightness(1.15);
    }

    &:active {
        filter: brightness(0.9);
    }

    .start-icon {
        transition: all 0.2s ease-in-out;
        padding: 9px;
        color: #ffffffe0;
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5));

        &:hover {
            transform: scale(1.06);
        }
    }
}

.divider {
    background: rgba(255, 255, 255, 0.18);
    box-shadow: 1px 0 0 rgba(0, 0, 0, 0.2);
}

.win-btn {
    color: rgba(255, 255, 255, 0.85);
    border: 1px solid transparent;
    transition: all 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.14);
    }

    &.active {
        background:
            linear-gradient(180deg, rgba(150, 205, 250, 0.4), rgba(60, 115, 180, 0.4));
        border-color: rgba(170, 215, 255, 0.45);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
        color: #fff;
    }
}

.tray-icon {
    color: rgba(255, 255, 255, 0.8);
}

.clock {
    color: rgba(255, 255, 255, 0.9);
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);
}
</style>
