<script lang="ts" setup>
import RekLogo from './RekLogo.vue'
</script>

<template>
    <div class="about-app h-full box-border p-5 flex flex-col items-center justify-center gap-2 text-center">
        <div class="logo flex items-center justify-center w-16 h-16 rounded-xl mb-1">
            <RekLogo class="w-10 h-10" />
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
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.15));
    border: 1px solid rgba(255, 255, 255, 0.6);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.name {
    color: #10314f;
}

.ver {
    color: #3d6485;
}

.desc {
    color: #2c5170;
}
</style>
