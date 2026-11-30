<script lang="ts" setup>
import { Icon } from '@iconify/vue'

const emit = defineEmits<{
    openPanel: []
    openWallpaper: []
    openSettings: []
    openAbout: []
    standby: []
}>()

type ItemKey = 'panel' | 'wallpaper' | 'settings' | 'about' | 'standby'
type ItemEvent = 'openPanel' | 'openWallpaper' | 'openSettings' | 'openAbout' | 'standby'
const items: { key: ItemKey; event: ItemEvent; icon: string; label: string }[] = [
    { key: 'panel', event: 'openPanel', icon: 'mdi:view-dashboard-outline', label: '核心面板' },
    { key: 'wallpaper', event: 'openWallpaper', icon: 'mdi:image-outline', label: '更换壁纸' },
    { key: 'settings', event: 'openSettings', icon: 'mdi:cog-outline', label: '设置' },
    { key: 'about', event: 'openAbout', icon: 'mdi:information-outline', label: '关于' },
    { key: 'standby', event: 'standby', icon: 'mdi:power-sleep', label: '待机' },
]

const onItem = (item: (typeof items)[number]) => {
    if (item.event === 'openPanel') emit('openPanel')
    else if (item.event === 'openWallpaper') emit('openWallpaper')
    else if (item.event === 'openSettings') emit('openSettings')
    else if (item.event === 'openAbout') emit('openAbout')
    else emit('standby')
}
</script>

<template>
    <div class="desktop-sidebar absolute top-2 right-2 bottom-2 w-[80px] flex flex-col items-center gap-1 py-2.5 rounded-xl overflow-y-auto"
        @click.stop @pointerdown.stop>
        <div class="sb-title pt-0.5 pb-1.5 text-[10px] tracking-widest select-none">控制面板</div>
        <button v-for="it in items" :key="it.key"
            class="sb-item w-[64px] flex flex-col items-center gap-1.5 py-2.5 rounded-lg"
            :class="{ danger: it.key === 'standby' }" @click="onItem(it)">
            <Icon :icon="it.icon" width="22" height="22" />
            <span class="text-[11px] leading-none">{{ it.label }}</span>
        </button>
    </div>
</template>

<style lang="scss" scoped>
.desktop-sidebar {
    background:
        linear-gradient(180deg, rgba(30, 55, 85, 0.6), rgba(12, 24, 42, 0.68));
    border: 1px solid rgba(170, 215, 255, 0.4);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.28);
    backdrop-filter: blur(26px) saturate(1.35);
}

.sb-title {
    color: rgba(255, 255, 255, 0.85);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.sb-item {
    color: rgba(255, 255, 255, 0.96);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
    border: 1px solid transparent;
    transition: all 0.15s;

    &:hover {
        background: linear-gradient(180deg, rgba(130, 190, 245, 0.45), rgba(60, 115, 180, 0.45));
        border-color: rgba(170, 215, 255, 0.4);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
    }

    &.danger:hover {
        background: rgba(200, 50, 40, 0.65);
    }
}
</style>
