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
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:account-outline" width="16" height="16" /> 用户名
            </div>
            <input v-model="username" class="inp w-full h-9 px-3 rounded-md text-[13px]"
                placeholder="开始菜单显示的名字" />
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:magnify" width="16" height="16" /> 默认搜索引擎
            </div>
            <select v-model.number="engineIdx" class="inp w-full h-9 px-2.5 rounded-md text-[13px] cursor-pointer">
                <option v-for="(eng, i) in searchEngines" :key="eng.name" :value="i">{{ eng.name }}</option>
            </select>
        </div>

        <div class="row">
            <div class="label flex items-center gap-1.5 text-[13px] mb-1.5">
                <Icon icon="mdi:link-variant" width="16" height="16" /> 快捷链接
            </div>
            <div class="flex items-center gap-2.5">
                <button class="reset-btn flex items-center gap-1.5 px-3.5 h-9 rounded-md text-[13px]" @click="onReset">
                    <Icon icon="mdi:restore" width="15" height="15" /> 恢复默认链接
                </button>
                <span v-if="resetHint" class="hint text-[13px]">已恢复</span>
            </div>
        </div>

        <div class="foot text-xs mt-auto leading-5">
            所有设置与链接均保存在浏览器本地（localStorage），刷新不丢失。
        </div>
    </div>
</template>

<style lang="scss" scoped>
.label {
    color: #35506a;
    font-weight: 600;
}

.inp {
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

    option {
        color: #1a1a1a;
        background: #fff;
    }
}

.reset-btn {
    background: linear-gradient(180deg, #f6f9fc, #dde9f4);
    border: 1px solid #9db8cf;
    color: #24507c;
    box-shadow: inset 0 1px 0 #fff;
    transition: all 0.15s;

    &:hover {
        background: linear-gradient(180deg, #e6f0fa, #cfe0f0);
    }
}

.hint {
    color: #1e7d46;
    font-weight: 600;
}

.foot {
    color: #7c8fa0;
}
</style>
