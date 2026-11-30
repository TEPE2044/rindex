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
                        class="cinput flex-1 min-w-0 h-9 px-3 rounded-md text-[13px]" @keydown.enter="applyUrl" />
                    <button class="cbtn px-3 h-9 rounded-md text-[13px] shrink-0" @click="applyUrl">应用</button>
                    <label class="cbtn flex items-center gap-1.5 px-3 h-9 rounded-md text-[13px] shrink-0 cursor-pointer">
                        <Icon icon="mdi:upload" width="15" height="15" /> 上传图片
                        <input type="file" accept="image/*" class="hidden" @change="onFile">
                    </label>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.sec-title {
    color: #35506a;
    font-weight: 600;
    font-size: 13px;
}

.fit-btn {
    background: linear-gradient(180deg, #f6f9fc, #dde9f4);
    border: 1px solid #9db8cf;
    color: #24507c;
    box-shadow: inset 0 1px 0 #fff;
    transition: all 0.15s;

    &:hover {
        background: linear-gradient(180deg, #e6f0fa, #cfe0f0);
    }

    &.on {
        background: linear-gradient(180deg, #6aa9e4, #2c6cb5);
        border-color: #1f5ba8;
        color: #fff;
        text-shadow: 0 1px 1px rgba(0, 30, 60, 0.35);
    }
}

.wp-item {
    border: 1px solid #c3d4e2;
    background: #fff;
    transition: border-color 0.15s;

    &:hover {
        border-color: #7fb0d8;
    }

    &.active {
        border-color: #2c6cb5;
        box-shadow: 0 0 0 2px rgba(44, 108, 181, 0.35), 0 3px 10px rgba(0, 0, 0, 0.12);
    }

    .thumb {
        pointer-events: none;
    }

    .meta {
        color: #35506a;

        .check {
            color: #2c6cb5;
        }
    }
}

.custom {
    background: #eef4fa;
    border: 1px solid #c3d4e2;

    .cinput {
        background: #fff;
        border: 1px solid #a9bdd0;
        color: #1f3345;
        box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08);

        &:focus {
            border-color: #5a94d4;
            outline: none;
        }

        &::placeholder {
            color: #9aacbd;
        }
    }

    .cbtn {
        background: linear-gradient(180deg, #f6f9fc, #dde9f4);
        border: 1px solid #9db8cf;
        color: #24507c;
        box-shadow: inset 0 1px 0 #fff;
        transition: all 0.15s;

        &:hover {
            background: linear-gradient(180deg, #e6f0fa, #cfe0f0);
        }
    }
}
</style>
