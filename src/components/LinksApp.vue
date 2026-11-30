<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { linkGroups } from '../apps'
</script>

<template>
    <div class="links-app h-full overflow-auto box-border p-4 flex flex-col gap-4">
        <div v-for="group in linkGroups" :key="group.title">
            <div class="group-title text-xs font-semibold tracking-wider mb-2 flex items-center gap-2">
                <span class="bar inline-block w-1 h-3 rounded-sm"></span>
                {{ group.title }}
            </div>
            <div class="grid grid-cols-3 gap-2">
                <a v-for="site in group.sites" :key="site.name" :href="site.url" target="_blank"
                    class="link-item flex items-center gap-2 px-3 py-2 rounded-lg text-sm">
                    <Icon :icon="site.icon" width="18" height="18" class="shrink-0" />
                    <span>{{ site.name }}</span>
                </a>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.group-title {
    color: rgba(255, 255, 255, 0.7);

    .bar {
        background: linear-gradient(180deg, #7ec1f5, #2a6fb4);
    }
}

.link-item {
    color: rgba(255, 255, 255, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.05);

    &:hover {
        background: rgba(120, 185, 240, 0.18);
        border-color: rgba(160, 210, 255, 0.4);
    }
}
</style>
