<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { username } from '../prefs'

defineProps<{ visible: boolean }>()
const emit = defineEmits<{
    openWallpaper: []
    openSettings: []
    openAbout: []
    standby: []
}>()
</script>

<template>
    <Transition name="menu">
        <div v-if="visible" class="start-menu absolute box-border flex flex-col overflow-hidden" @click.stop
            @pointerdown.stop>
            <!-- 用户 -->
            <div class="user flex items-center gap-2 px-3 py-2.5">
                <div class="avatar flex items-center justify-center w-10 h-10 rounded-md overflow-hidden">
                    <Icon icon="mdi:account" width="24" height="24" />
                </div>
                <span class="text-xs font-medium">{{ username }}</span>
            </div>
            <div class="divider h-px w-full"></div>

            <!-- 真实功能项 -->
            <div class="items flex flex-col gap-0.5 p-2">
                <button class="side-item flex items-center gap-2 px-2.5 py-2 rounded-md text-xs"
                    @click="$emit('openWallpaper')">
                    <Icon icon="mdi:image-outline" width="16" height="16" /> 更换壁纸
                </button>
                <button class="side-item flex items-center gap-2 px-2.5 py-2 rounded-md text-xs"
                    @click="$emit('openSettings')">
                    <Icon icon="mdi:cog-outline" width="16" height="16" /> 设置
                </button>
                <button class="side-item flex items-center gap-2 px-2.5 py-2 rounded-md text-xs"
                    @click="$emit('openAbout')">
                    <Icon icon="mdi:information-outline" width="16" height="16" /> 关于
                </button>
                <div class="spacer flex-1 min-h-2"></div>
                <button class="side-item standby flex items-center gap-2 px-2.5 py-2 rounded-md text-xs"
                    @click="$emit('standby')">
                    <Icon icon="mdi:power-sleep" width="16" height="16" /> 待机
                </button>
            </div>
        </div>
    </Transition>
</template>

<style lang="scss" scoped>
.start-menu {
    width: 230px;
    left: 0.5rem;
    bottom: 45px;
    border-radius: 8px;
    background:
        linear-gradient(180deg, rgba(30, 55, 85, 0.8), rgba(12, 24, 42, 0.85));
    border: 1px solid rgba(170, 215, 255, 0.4);
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.25);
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
    color: rgba(255, 255, 255, 0.8);
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);
    transition: background 0.15s;

    &:hover {
        background: linear-gradient(180deg, rgba(130, 190, 245, 0.4), rgba(60, 115, 180, 0.4));
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
        color: #fff;
    }

    &.standby:hover {
        background: rgba(200, 50, 40, 0.6);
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
