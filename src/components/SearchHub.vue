<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { searchEngines, quickSites } from '../apps'

const engineIdx = ref(0)
const keyword = ref('')

const doSearch = () => {
    const kw = keyword.value.trim()
    const eng = searchEngines[engineIdx.value]
    if (!kw || !eng) return
    window.open(eng.url + encodeURIComponent(kw), '_blank')
}
</script>

<template>
    <div class="search-hub flex flex-col h-full box-border p-4 gap-3">
        <!-- 引擎切换 -->
        <div class="engines flex items-center gap-1">
            <button v-for="(eng, i) in searchEngines" :key="eng.name" class="engine flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs"
                :class="{ active: i === engineIdx }" @click="engineIdx = i">
                <Icon :icon="eng.icon" width="14" height="14" />
                <span>{{ eng.name }}</span>
            </button>
        </div>

        <!-- 搜索框 -->
        <form class="search-box flex items-center gap-2 rounded-lg pl-3 pr-1.5 py-1.5" @submit.prevent="doSearch">
            <Icon icon="mdi:magnify" width="18" height="18" class="opacity-50 shrink-0" />
            <input v-model="keyword" type="text" placeholder="搜索一下…" class="flex-1 bg-transparent outline-none text-sm" />
            <button type="submit" class="go-btn px-3 py-1 rounded-md text-xs text-white">Go</button>
        </form>

        <!-- 快捷入口 -->
        <div class="quick grid grid-cols-4 gap-2 flex-1 content-start overflow-auto">
            <a v-for="site in quickSites" :key="site.name" :href="site.url" target="_blank"
                class="quick-item flex flex-col items-center gap-1.5 py-3 rounded-lg">
                <Icon :icon="site.icon" width="28" height="28" />
                <span class="text-xs">{{ site.name }}</span>
            </a>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.engine {
    border: 1px solid transparent;
    color: rgba(255, 255, 255, 0.75);

    &:hover {
        background: rgba(255, 255, 255, 0.1);
    }

    &.active {
        background: rgba(120, 180, 230, 0.25);
        border-color: rgba(160, 210, 255, 0.45);
        color: #fff;
    }
}

.search-box {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35);

    &:focus-within {
        border-color: rgba(120, 190, 255, 0.6);
        box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35), 0 0 6px rgba(90, 170, 240, 0.45);
    }

    input {
        color: #fff;

        &::placeholder {
            color: rgba(255, 255, 255, 0.4);
        }
    }
}

.go-btn {
    background: linear-gradient(180deg, rgba(120, 185, 240, 0.9), rgba(40, 110, 180, 0.9));
    border: 1px solid rgba(160, 210, 255, 0.5);

    &:hover {
        filter: brightness(1.15);
    }
}

.quick-item {
    color: rgba(255, 255, 255, 0.85);

    &:hover {
        background: rgba(255, 255, 255, 0.12);
    }
}
</style>
