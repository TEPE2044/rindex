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
        <div>
            <div class="sec-title mb-1.5">显示方式</div>
            <div class="flex items-center gap-1.5">
                <button v-for="f in fitModes" :key="f.value" class="fit-btn flex-1 h-8 rounded-md text-[13px]"
                    :class="{ on: wallpaperFit === f.value }" @click="wallpaperFit = f.value">
                    {{ f.label }}
                </button>
            </div>
        </div>

        <!-- 内置壁纸 -->
        <div>
            <div class="sec-title mb-1.5">选择壁纸</div>
            <div class="grid grid-cols-2 gap-3">
                <button v-for="wp in wallpapers" :key="wp.src"
                    class="wp-item relative flex flex-col rounded-lg overflow-hidden text-left"
                    :class="{ active: wp.src === wallpaper }" @click="wallpaper = wp.src">
                    <img :src="wp.src" :alt="wp.name" class="thumb w-full h-26 object-cover" loading="lazy">
                    <div class="meta flex items-center gap-1.5 px-2.5 py-1.5">
                        <Icon v-if="wp.src === wallpaper" icon="mdi:check-circle" width="14" height="14"
                            class="check shrink-0" />
                        <span class="name text-[13px] truncate">{{ wp.name }}</span>
                    </div>
                </button>
            </div>
        </div>

        <!-- 自定义壁纸 -->
        <div>
            <div class="sec-title mb-1.5">自定义壁纸</div>
            <div class="custom rounded-lg p-2.5 flex flex-col gap-2.5">
                <div class="flex items-center gap-2">
                    <input v-model="customUrl" placeholder="粘贴图片链接 https://…"
                        class="cinput flex-1 min-w-0 h-8 px-2.5 rounded-md text-xs" @keydown.enter="applyUrl" />
                    <button class="cbtn px-2.5 h-8 rounded-md text-xs shrink-0" @click="applyUrl">应用</button>
                    <label class="cbtn flex items-center gap-1.5 px-2.5 h-8 rounded-md text-xs shrink-0 cursor-pointer">
                        <Icon icon="mdi:upload" width="14" height="14" /> 上传图片
                        <input type="file" accept="image/*" class="hidden" @change="onFile">
                    </label>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.sec-title {
    color: #24506f;
    font-weight: 600;
    font-size: 13px;
}

.fit-btn {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.38), rgba(255, 255, 255, 0.12));
    border: 1px solid rgba(255, 255, 255, 0.6);
    color: #24507c;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
    transition: all 0.15s;

    &:hover {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.28));
    }

    &.on {
        background: linear-gradient(180deg, #6aa9e4, #2c6cb5);
        border-color: #1f5ba8;
        color: #fff;
        text-shadow: 0 1px 1px rgba(0, 30, 60, 0.35);
    }
}

.wp-item {
    border: 1px solid rgba(255, 255, 255, 0.6);
    background: rgba(255, 255, 255, 0.42);
    transition: all 0.15s;

    &:hover {
        border-color: rgba(255, 255, 255, 0.85);
        background: rgba(255, 255, 255, 0.55);
    }

    &.active {
        border-color: #1c5aa8;
        box-shadow: 0 0 0 2px rgba(28, 90, 168, 0.4), 0 3px 10px rgba(0, 0, 0, 0.15);
    }

    .thumb {
        pointer-events: none;
    }

    .meta {
        color: #24506f;

        .check {
            color: #1c5aa8;
        }
    }
}

.custom {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.55);

    .cinput {
        background: rgba(255, 255, 255, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.7);
        color: #12395c;
        box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08);

        &:focus {
            border-color: rgba(255, 255, 255, 0.95);
            outline: none;
            box-shadow: 0 0 6px rgba(120, 180, 240, 0.5);
        }

        &::placeholder {
            color: #6c8ba5;
        }
    }

    .cbtn {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.38), rgba(255, 255, 255, 0.12));
        border: 1px solid rgba(255, 255, 255, 0.6);
        color: #17456e;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
        transition: all 0.15s;

        &:hover {
            background: linear-gradient(180deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.28));
        }
    }
}
</style>
