<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { startMenuApps, type AppConfig } from '../apps'

defineProps<{ visible: boolean }>()
const emit = defineEmits<{
    launch: [app: AppConfig]
    close: []
    openWallpaper: []
}>()

const onLaunch = (app: AppConfig) => {
    emit('launch', app)
    emit('close')
}
</script>

<template>
    <Transition name="menu">
        <div v-if="visible" class="start-menu absolute box-border flex overflow-hidden" @click.stop
            @pointerdown.stop>
            <!-- 左列：应用列表 + 搜索 -->
            <div class="left w-[210px] flex flex-col box-border p-2 gap-2">
                <div class="list flex-1 overflow-auto flex flex-col gap-0.5">
                    <button v-for="app in startMenuApps" :key="app.name" class="menu-item flex items-center gap-2.5 px-2 py-1.5 rounded-md"
                        @click="onLaunch(app)">
                        <Icon :icon="app.icon" width="24" height="24" class="shrink-0" />
                        <span class="text-xs">{{ app.name }}</span>
                    </button>
                </div>
                <div class="search flex items-center gap-1.5 rounded-md px-2 h-7">
                    <Icon icon="mdi:magnify" width="14" height="14" class="opacity-50" />
                    <input type="search" placeholder="搜索程序" class="flex-1 bg-transparent outline-none text-xs w-full" />
                </div>
            </div>

            <!-- 右列：用户 + 快捷操作 -->
            <div class="right flex-1 flex flex-col box-border p-3 gap-2">
                <div class="user flex items-center gap-2 px-1 py-1">
                    <div class="avatar flex items-center justify-center w-10 h-10 rounded-md overflow-hidden">
                        <Icon icon="mdi:account" width="24" height="24" />
                    </div>
                    <span class="text-xs font-medium">Elisa</span>
                </div>
                <div class="divider h-px w-full"></div>
                <button class="side-item flex items-center gap-2 px-2 py-1.5 rounded-md text-xs"
                    @click="$emit('openWallpaper')">
                    <Icon icon="mdi:image-outline" width="16" height="16" /> 更换壁纸
                </button>
                <button class="side-item flex items-center gap-2 px-2 py-1.5 rounded-md text-xs">
                    <Icon icon="mdi:cog-outline" width="16" height="16" /> 设置
                </button>
                <div class="flex-1"></div>
                <button class="side-item shutdown flex items-center gap-2 px-2 py-1.5 rounded-md text-xs">
                    <Icon icon="mdi:power" width="16" height="16" /> 关机
                </button>
            </div>
        </div>
    </Transition>
</template>

<style lang="scss" scoped>
.start-menu {
    width: 420px;
    height: 480px;
    left: 0.5rem;
    bottom: 45px;
    border-radius: 8px;
    background:
        linear-gradient(180deg, rgba(30, 55, 85, 0.78), rgba(12, 24, 42, 0.82));
    border: 1px solid rgba(170, 215, 255, 0.4);
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(28px) saturate(1.4);

    .left {
        background: rgba(8, 16, 30, 0.45);
        border-right: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 8px 0 0 8px;
    }
}

.menu-item {
    color: rgba(255, 255, 255, 0.88);
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.4);

    &:hover {
        background: linear-gradient(180deg, rgba(130, 190, 245, 0.4), rgba(60, 115, 180, 0.4));
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }
}

.search {
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #fff;

    input {
        color: #fff;

        &::placeholder {
            color: rgba(255, 255, 255, 0.4);
        }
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

    &:hover {
        background: rgba(255, 255, 255, 0.12);
        color: #fff;
    }

    &.shutdown:hover {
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
