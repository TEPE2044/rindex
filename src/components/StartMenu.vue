<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { username } from '../prefs'

defineProps<{ visible: boolean }>()
const emit = defineEmits<{
    openPanel: []
    openWallpaper: []
    openSettings: []
    openAbout: []
    standby: []
    shutdown: []
}>()

type MenuKey = 'panel' | 'wallpaper' | 'settings' | 'about' | 'standby' | 'shutdown'
type MenuEvent = 'openPanel' | 'openWallpaper' | 'openSettings' | 'openAbout' | 'standby' | 'shutdown'
const menuItems: { key: MenuKey; event: MenuEvent; icon: string; label: string }[] = [
    { key: 'panel', event: 'openPanel', icon: 'mdi:view-dashboard-outline', label: '核心面板' },
    { key: 'wallpaper', event: 'openWallpaper', icon: 'mdi:image-outline', label: '更换壁纸' },
    { key: 'settings', event: 'openSettings', icon: 'mdi:cog-outline', label: '设置' },
    { key: 'about', event: 'openAbout', icon: 'mdi:information-outline', label: '关于' },
    { key: 'standby', event: 'standby', icon: 'mdi:power-sleep', label: '睡眠' },
    { key: 'shutdown', event: 'shutdown', icon: 'mdi:power', label: '关机' },
]

const onItem = (item: (typeof menuItems)[number]) => {
    if (item.event === 'openPanel') emit('openPanel')
    else if (item.event === 'openWallpaper') emit('openWallpaper')
    else if (item.event === 'openSettings') emit('openSettings')
    else if (item.event === 'openAbout') emit('openAbout')
    else if (item.event === 'standby') emit('standby')
    else emit('shutdown')
}
</script>

<template>
    <Transition name="menu">
        <div v-if="visible" class="start-menu absolute box-border flex flex-col overflow-hidden" @click.stop
            @pointerdown.stop>
            <!-- 用户 -->
            <div class="user flex items-center gap-2.5 px-3.5 py-3">
                <div class="avatar flex items-center justify-center w-11 h-11 rounded-md overflow-hidden">
                    <Icon icon="mdi:account" width="28" height="28" />
                </div>
                <span class="text-sm font-medium">{{ username }}</span>
            </div>
            <div class="divider h-px w-full"></div>

            <!-- 真实功能项 -->
            <div class="items flex flex-col gap-1 p-2">
                <button v-for="item in menuItems" :key="item.key"
                    class="side-item flex items-center gap-2.5 px-3 py-2.5 rounded-md text-[13px]"
                    :class="{ danger: item.key === 'standby' || item.key === 'shutdown' }" @click="onItem(item)">
                    <Icon :icon="item.icon" width="18" height="18" /> {{ item.label }}
                </button>
            </div>
        </div>
    </Transition>
</template>

<style lang="scss" scoped>
.start-menu {
    width: 250px;
    left: 0.5rem;
    bottom: 45px;
    border-radius: 8px;
    background:
        linear-gradient(180deg, rgba(30, 55, 85, 0.86), rgba(12, 24, 42, 0.9));
    border: 1px solid rgba(170, 215, 255, 0.45);
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(28px) saturate(1.4);

    .spacer {
        min-height: 4rem;
    }
}

.user {
    color: #fff;
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);

    .avatar {
        background: linear-gradient(180deg, rgba(140, 200, 250, 0.5), rgba(50, 100, 160, 0.5));
        border: 1px solid rgba(200, 230, 255, 0.5);
        color: rgba(255, 255, 255, 0.9);
    }
}

.divider {
    background: rgba(255, 255, 255, 0.15);
}

.side-item {
    color: rgba(255, 255, 255, 0.96);
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.45);
    transition: background 0.15s;

    &:hover {
        background: linear-gradient(180deg, rgba(130, 190, 245, 0.5), rgba(60, 115, 180, 0.5));
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
        color: #fff;
    }

    &.danger:hover {
        background: rgba(200, 50, 40, 0.7);
    }
}

.menu-enter-active,
.menu-leave-active {
    transition: opacity 0.22s ease, transform 0.22s ease;
}

.menu-enter-from,
.menu-leave-to {
    opacity: 0;
    transform: translateY(12px);
}
</style>
