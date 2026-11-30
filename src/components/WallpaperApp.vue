<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { wallpapers } from '../apps'

defineProps<{ wallpaper: string }>()
const emit = defineEmits<{
    selectWallpaper: [src: string]
}>()
</script>

<template>
    <div class="wallpaper-app h-full overflow-auto box-border p-4">
        <div class="grid grid-cols-2 gap-3">
            <button v-for="wp in wallpapers" :key="wp.src" class="wp-item relative flex flex-col rounded-lg overflow-hidden text-left"
                :class="{ active: wp.src === wallpaper }" @click="emit('selectWallpaper', wp.src)">
                <img :src="wp.src" :alt="wp.name" class="thumb w-full h-24 object-cover" loading="lazy">
                <div class="meta flex items-center gap-1.5 px-2.5 py-1.5">
                    <Icon v-if="wp.src === wallpaper" icon="mdi:check-circle" width="14" height="14" class="check shrink-0" />
                    <span class="name text-xs truncate">{{ wp.name }}</span>
                </div>
            </button>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.wp-item {
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.05);
    transition: border-color 0.15s, background 0.15s;

    &:hover {
        border-color: rgba(160, 210, 255, 0.45);
        background: rgba(255, 255, 255, 0.1);
    }

    &.active {
        border-color: rgba(170, 215, 255, 0.75);
        box-shadow: 0 0 0 1px rgba(170, 215, 255, 0.5), 0 4px 14px rgba(0, 0, 0, 0.35);

        .name {
            color: #fff;
        }
    }

    .thumb {
        pointer-events: none;
    }

    .meta {
        color: rgba(255, 255, 255, 0.75);

        .check {
            color: #7ec1f5;
        }
    }
}
</style>
