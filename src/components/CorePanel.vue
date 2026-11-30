<script lang="ts" setup>
import { computed, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { linkGroups, searchEngines, type UserLink } from '../apps'
import { engineIdx, links } from '../prefs'

/* ---------- 分组导航（模拟资源管理器前进/后退） ---------- */
const activeGroup = ref(linkGroups[0]!)
const history = ref<string[]>([activeGroup.value])
const histIdx = ref(0)

const navigate = (g: string) => {
    if (g === activeGroup.value) return
    activeGroup.value = g
    history.value = history.value.slice(0, histIdx.value + 1).concat(g)
    histIdx.value++
}
const back = () => {
    if (histIdx.value <= 0) return
    histIdx.value--
    activeGroup.value = history.value[histIdx.value]!
}
const forward = () => {
    if (histIdx.value >= history.value.length - 1) return
    histIdx.value++
    activeGroup.value = history.value[histIdx.value]!
}

/* ---------- 链接列表 ---------- */
const shown = computed(() => links.value.filter(l => l.group === activeGroup.value))
const countIn = (g: string) => links.value.filter(l => l.group === g).length

/* ---------- 编辑模式 ---------- */
const editing = ref(false)
const showForm = ref(false)
const formName = ref('')
const formUrl = ref('')
const formGroup = ref(linkGroups[0]!)

const toggleEdit = () => {
    editing.value = !editing.value
    if (!editing.value) showForm.value = false
}

const addLink = () => {
    const name = formName.value.trim()
    let url = formUrl.value.trim()
    if (!name || !url) return
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`
    links.value = [...links.value, { id: `u${Date.now().toString(36)}`, name, url, group: formGroup.value }]
    formName.value = ''
    formUrl.value = ''
    showForm.value = false
}

const removeLink = (l: UserLink) => {
    links.value = links.value.filter(x => x.id !== l.id)
}

/* ---------- favicon：gstatic 国内可用，失败回退首字母 ---------- */
const fav = (url: string) => {
    try {
        return `https://www.gstatic.cn/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(url)}`
    } catch {
        return ''
    }
}
const failed = ref<Record<string, boolean>>({})

/* ---------- 搜索 ---------- */
const keyword = ref('')
const doSearch = () => {
    const eng = searchEngines[engineIdx.value] ?? searchEngines[0]
    const kw = keyword.value.trim()
    if (!kw || !eng) return
    window.open(eng.url + encodeURIComponent(kw), '_blank')
}
</script>

<template>
    <div class="core-panel flex flex-col box-border rounded-xl overflow-hidden" @click.stop @pointerdown.stop>
        <!-- 工具栏：导航 + 地址式搜索框 -->
        <div class="toolbar flex items-center gap-1.5 px-2.5 py-2">
            <button class="nav-btn flex items-center justify-center w-[26px] h-[26px] rounded-md shrink-0" title="后退"
                :disabled="histIdx <= 0" @click="back">
                <Icon icon="mdi:chevron-left" width="18" height="18" />
            </button>
            <button class="nav-btn flex items-center justify-center w-[26px] h-[26px] rounded-md shrink-0" title="前进"
                :disabled="histIdx >= history.length - 1" @click="forward">
                <Icon icon="mdi:chevron-right" width="18" height="18" />
            </button>
            <div class="engine-select flex items-center gap-1 px-2 h-8 rounded-md shrink-0">
                <Icon :icon="searchEngines[engineIdx]?.icon ?? 'mdi:magnify'" width="14" height="14" />
                <select v-model.number="engineIdx" class="bg-transparent outline-none text-xs cursor-pointer"
                    title="搜索引擎">
                    <option v-for="(eng, i) in searchEngines" :key="eng.name" :value="i">{{ eng.name }}</option>
                </select>
            </div>
            <form class="addr flex items-center gap-1.5 flex-1 px-2.5 h-8 rounded-md" @submit.prevent="doSearch">
                <Icon icon="mdi:magnify" width="15" height="15" class="opacity-50 shrink-0" />
                <input v-model="keyword" type="text" placeholder="搜索一下…"
                    class="flex-1 bg-transparent outline-none text-xs min-w-0" />
                <button type="submit" class="go-btn px-2.5 h-6 rounded text-xs text-white shrink-0">转到</button>
            </form>
            <button class="edit-btn flex items-center gap-1 px-2.5 h-8 rounded-md text-xs shrink-0"
                :class="{ on: editing }" @click="toggleEdit">
                <Icon :icon="editing ? 'mdi:check' : 'mdi:pencil-outline'" width="14" height="14" />
                {{ editing ? '完成' : '编辑' }}
            </button>
        </div>

        <!-- 添加表单 -->
        <div v-if="showForm && editing" class="form flex items-center gap-1.5 px-2.5 pb-2">
            <input v-model="formName" placeholder="名称" class="f-input flex-1 min-w-0" @keydown.enter="addLink" />
            <input v-model="formUrl" placeholder="网址，如 example.com" class="f-input flex-[2] min-w-0"
                @keydown.enter="addLink" />
            <select v-model="formGroup" class="f-input w-20 shrink-0 cursor-pointer">
                <option v-for="g in linkGroups" :key="g" :value="g">{{ g }}</option>
            </select>
            <button class="go-btn px-2.5 h-7 rounded text-xs text-white shrink-0" @click="addLink">添加</button>
        </div>

        <!-- 主体：分组树 + 大图标网格 -->
        <div class="body flex flex-1 overflow-hidden">
            <div class="sidebar w-36 py-2 flex flex-col gap-0.5 overflow-auto shrink-0">
                <div class="side-title px-3 pb-1 text-[10px] tracking-wider opacity-50 select-none">收藏夹</div>
                <button v-for="g in linkGroups" :key="g" class="side-item flex items-center gap-2 px-3 py-1.5 text-xs"
                    :class="{ active: g === activeGroup }" @click="navigate(g)">
                    <Icon icon="mdi:folder-outline" width="15" height="15" class="shrink-0" />
                    <span class="flex-1 text-left truncate">{{ g }}</span>
                    <span class="count opacity-50">{{ countIn(g) }}</span>
                </button>
            </div>

            <div class="main flex-1 overflow-auto p-3">
                <div class="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-1.5">
                    <div v-for="l in shown" :key="l.id"
                        class="tile group relative flex flex-col items-center gap-1.5 py-3 px-1 rounded-lg">
                        <a :href="l.url" target="_blank" rel="noopener" class="flex flex-col items-center gap-1.5 w-full">
                            <img v-if="!failed[l.id]" :src="fav(l.url)" alt="" class="w-9 h-9 rounded-md object-contain"
                                @error="failed[l.id] = true">
                            <span v-else
                                class="fallback w-9 h-9 rounded-md flex items-center justify-center text-sm font-semibold">{{ l.name.slice(0, 1) }}</span>
                            <span class="tile-name text-xs text-center px-0.5 w-full truncate">{{ l.name }}</span>
                        </a>
                        <button v-if="editing"
                            class="del absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center"
                            title="删除" @click="removeLink(l)">
                            <Icon icon="mdi:close" width="12" height="12" />
                        </button>
                    </div>
                </div>
                <div v-if="shown.length === 0"
                    class="empty h-full min-h-[120px] flex flex-col items-center justify-center gap-2 opacity-50 text-xs">
                    <Icon icon="mdi:folder-open-outline" width="36" height="36" />
                    这个分组还没有快捷方式
                </div>
            </div>
        </div>

        <!-- 状态栏 -->
        <div class="status flex items-center gap-2 px-3 h-7 text-[11px] select-none">
            <span>{{ shown.length }} 个项目</span>
            <span class="opacity-40">|</span>
            <span class="opacity-70 truncate">{{ editing ? '编辑模式：点「添加」新增，图标右上角可删除' : '点击图标打开网站，点「编辑」管理快捷方式' }}</span>
            <div class="flex-1"></div>
            <button v-if="editing && !showForm"
                class="add-btn flex items-center gap-1 px-2 h-6 rounded text-[11px]" @click="showForm = true">
                <Icon icon="mdi:plus" width="13" height="13" /> 添加
            </button>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.core-panel {
    width: min(880px, 92vw);
    height: min(560px, 86vh);
    background:
        linear-gradient(180deg, rgba(30, 55, 85, 0.8), rgba(14, 28, 50, 0.86));
    border: 1px solid rgba(170, 215, 255, 0.4);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(30px) saturate(1.4);
}

.toolbar {
    background:
        linear-gradient(180deg,
            rgba(150, 205, 250, 0.35) 0%,
            rgba(70, 120, 180, 0.25) 60%,
            rgba(50, 90, 140, 0.3) 100%);
    border-bottom: 1px solid rgba(0, 0, 0, 0.3);
}

.nav-btn {
    color: rgba(255, 255, 255, 0.9);
    transition: background 0.15s;

    &:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.16);
    }

    &:disabled {
        opacity: 0.3;
        cursor: default;
    }
}

.engine-select {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: #fff;

    select {
        color: #fff;

        option {
            color: #000;
            background: #fff;
        }
    }
}

.addr {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.22);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);

    &:focus-within {
        border-color: rgba(120, 190, 255, 0.6);
        box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3), 0 0 6px rgba(90, 170, 240, 0.45);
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

.edit-btn {
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.85);
    transition: all 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.12);
    }

    &.on {
        background: linear-gradient(180deg, rgba(120, 185, 240, 0.4), rgba(40, 110, 180, 0.4));
        border-color: rgba(170, 215, 255, 0.5);
        color: #fff;
    }
}

.form {
    .f-input {
        height: 30px;
        padding: 0 8px;
        border-radius: 6px;
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #fff;
        font-size: 12px;

        &::placeholder {
            color: rgba(255, 255, 255, 0.35);
        }

        &:focus {
            border-color: rgba(120, 190, 255, 0.6);
            outline: none;
        }

        option {
            color: #000;
            background: #fff;
        }
    }
}

.body {
    border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.sidebar {
    background: rgba(8, 16, 30, 0.4);
    border-right: 1px solid rgba(255, 255, 255, 0.12);
}

.side-item {
    color: rgba(255, 255, 255, 0.8);
    margin: 0 6px;
    border-radius: 6px;
    transition: background 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.1);
    }

    &.active {
        background: linear-gradient(180deg, rgba(130, 190, 245, 0.4), rgba(60, 115, 180, 0.4));
        color: #fff;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }
}

.tile {
    color: rgba(255, 255, 255, 0.88);
    transition: background 0.15s, outline-color 0.15s;

    &:hover {
        background: rgba(120, 185, 240, 0.16);
        outline: 1px solid rgba(160, 210, 255, 0.3);
    }

    img {
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.4));
    }

    .fallback {
        background: linear-gradient(180deg, rgba(140, 200, 250, 0.5), rgba(50, 100, 160, 0.5));
        border: 1px solid rgba(200, 230, 255, 0.4);
        color: #fff;
    }

    .del {
        background: rgba(200, 50, 40, 0.85);
        color: #fff;

        &:hover {
            background: rgba(230, 60, 50, 0.95);
        }
    }
}

.status {
    background: rgba(8, 16, 30, 0.45);
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.75);
}

.add-btn {
    border: 1px solid rgba(170, 215, 255, 0.4);
    color: #bfe1ff;

    &:hover {
        background: rgba(120, 185, 240, 0.2);
    }
}
</style>
