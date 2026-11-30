<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { wallpapers } from '../apps'
import { wallpaper, wallpaperFit, type WallpaperFit } from '../prefs'

const fitModes: { label: string; value: WallpaperFit }[] = [
    { label: '填充', value: 'cover' },
    { label: '适应', value: 'contain' },
    { label: '拉伸', value: 'fill' },
    { label: '居中', value: 'center' },
    { label: '平铺', value: 'tile' },
]

const customUrl = ref('')

const applyUrl = () => {
    const u = customUrl.value.trim()
    if (/^https?:\/\//i.test(u) || u.startsWith('data:')) {
        wallpaper.value = u
        customUrl.value = ''
    }
}

const onFile = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => (wallpaper.value = String(reader.result))
    reader.readAsDataURL(file)
}
</script>

<template>
    <div class="wallpaper-app h-full overflow-auto box-border p-4 flex flex-col gap-3">
        <!-- 显示方式 -->
        <div class="fit-row flex items-center gap-1">
            <button v-for="f in fitModes" :key="f.value" class="fit-btn flex-1 h-7 rounded-md text-xs"
                :class="{ on: wallpaperFit === f.value }" @click="wallpaperFit = f.value">
                {{ f.label }}
            </button>
        </div>

        <!-- 内置壁纸 -->
        <div class="grid grid-cols-2 gap-3">
            <button v-for="wp in wallpapers" :key="wp.src"
                class="wp-item relative flex flex-col rounded-lg overflow-hidden text-left"
                :class="{ active: wp.src === wallpaper }" @click="wallpaper = wp.src">
                <img :src="wp.src" :alt="wp.name" class="thumb w-full h-24 object-cover" loading="lazy">
                <div class="meta flex items-center gap-1.5 px-2.5 py-1.5">
                    <Icon v-if="wp.src === wallpaper" icon="mdi:check-circle" width="14" height="14" class="check shrink-0" />
                    <span class="name text-xs truncate">{{ wp.name }}</span>
                </div>
            </button>
        </div>

        <!-- 自定义壁纸 -->
        <div class="custom rounded-lg p-3 flex flex-col gap-2">
            <div class="ctitle flex items-center gap-1.5 text-xs opacity-80 select-none">
                <Icon icon="mdi:image-plus-outline" width="15" height="15" /> 自定义壁纸
            </div>
            <div class="flex items-center gap-2">
                <input v-model="customUrl" placeholder="粘贴图片链接 https://…"
                    class="cinput flex-1 min-w-0 h-8 px-2.5 rounded-md text-xs" @keydown.enter="applyUrl" />
                <button class="cbtn px-2.5 h-8 rounded-md text-xs shrink-0" @click="applyUrl">应用</button>
                <label class="cbtn flex items-center gap-1 px-2.5 h-8 rounded-md text-xs shrink-0 cursor-pointer">
                    <Icon icon="mdi:upload" width="14" height="14" /> 上传图片
                    <input type="file" accept="image/*" class="hidden" @change="onFile">
                </label>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.fit-btn {
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: rgba(255, 255, 255, 0.75);
    transition: all 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.1);
    }

    &.on {
        background: linear-gradient(180deg, rgba(120, 185, 240, 0.4), rgba(40, 110, 180, 0.4));
        border-color: rgba(170, 215, 255, 0.5);
        color: #fff;
    }
}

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

.custom {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.14);

    .cinput {
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #fff;

        &:focus {
            border-color: rgba(120, 190, 255, 0.6);
            outline: none;
        }

        &::placeholder {
            color: rgba(255, 255, 255, 0.35);
        }
    }

    .cbtn {
        border: 1px solid rgba(170, 215, 255, 0.4);
        color: #d5eaff;
        transition: background 0.15s;

        &:hover {
            background: rgba(120, 185, 240, 0.22);
            color: #fff;
        }
    }
}
</style>
