<script lang="ts" setup>
import { Icon } from '@iconify/vue'
</script>

<template>
    <div class="about-app h-full box-border p-5 flex flex-col items-center justify-center gap-2 text-center">
        <div class="logo flex items-center justify-center w-14 h-14 rounded-xl mb-1">
            <Icon icon="logos:microsoft-windows-icon" width="34" height="34" />
        </div>
        <div class="name text-lg text-white font-semibold">ReKindlers 导航页</div>
        <div class="ver text-xs opacity-60">v0.1.0</div>
        <div class="desc text-xs opacity-70 mt-2 leading-5">
            一个 Windows 桌面风格的浏览器起始页<br />
            Vue 3 · TypeScript · Vite · Tailwind CSS
        </div>
    </div>
</template>

<style lang="scss" scoped>
.logo {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
}
</style>
