<script lang="ts" setup>
import { Icon } from '@iconify/vue'
</script>

<template>
    <div class="about-app h-full box-border p-5 flex flex-col items-center justify-center gap-2 text-center">
        <div class="logo flex items-center justify-center w-16 h-16 rounded-xl mb-1">
            <Icon icon="logos:microsoft-windows-icon" width="40" height="40" />
        </div>
        <div class="name text-xl font-semibold">ReKindlers 导航页</div>
        <div class="ver text-[13px]">v0.1.0</div>
        <div class="desc text-[13px] mt-2 leading-6">
            一个 Windows 桌面风格的浏览器起始页<br />
            Vue 3 · TypeScript · Vite · Tailwind CSS
        </div>
    </div>
</template>

<style lang="scss" scoped>
.logo {
    background: linear-gradient(180deg, #f6f9fc, #dde9f4);
    border: 1px solid #9db8cf;
    box-shadow: inset 0 1px 0 #fff;
}

.name {
    color: #1e3448;
}

.ver {
    color: #7c8fa0;
}

.desc {
    color: #4a627a;
}
</style>
