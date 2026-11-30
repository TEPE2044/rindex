<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { searchEngines } from '../apps'
import { engineIdx, resetLinks, username } from '../prefs'

const resetHint = ref(false)
const onReset = () => {
    resetLinks()
    resetHint.value = true
    window.setTimeout(() => (resetHint.value = false), 2000)
}
</script>

<template>
    <div class="settings-app h-full overflow-auto box-border p-5 flex flex-col gap-5">
        <div class="row">
            <div class="label flex items-center gap-1.5 text-xs mb-1.5 opacity-80">
                <Icon icon="mdi:account-outline" width="15" height="15" /> 用户名
            </div>
            <input v-model="username" class="inp w-full h-8 px-2.5 rounded-md text-xs" placeholder="开始菜单显示的名字" />
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-xs mb-1.5 opacity-80">
                <Icon icon="mdi:magnify" width="15" height="15" /> 默认搜索引擎
            </div>
            <select v-model.number="engineIdx" class="inp w-full h-8 px-2 rounded-md text-xs cursor-pointer">
                <option v-for="(eng, i) in searchEngines" :key="eng.name" :value="i">{{ eng.name }}</option>
            </select>
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-xs mb-1.5 opacity-80">
                <Icon icon="mdi:link-variant" width="15" height="15" /> 快捷链接
            </div>
            <div class="flex items-center gap-2">
                <button class="reset-btn flex items-center gap-1.5 px-3 h-8 rounded-md text-xs"
                    @click="onReset">
                    <Icon icon="mdi:restore" width="14" height="14" /> 恢复默认链接
                </button>
                <span v-if="resetHint" class="text-xs text-emerald-300">已恢复</span>
            </div>
        </div>

        <div class="foot text-[11px] opacity-50 mt-auto leading-5">
            所有设置与链接均保存在浏览器本地（localStorage），刷新不丢失。
        </div>
    </div>
</template>

<style lang="scss" scoped>
.inp {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #fff;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);

    &:focus {
        border-color: rgba(120, 190, 255, 0.6);
        outline: none;
    }

    &::placeholder {
        color: rgba(255, 255, 255, 0.35);
    }

    option {
        color: #000;
        background: #fff;
    }
}

.reset-btn {
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.85);
    transition: all 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.12);
        color: #fff;
    }
}
</style>
