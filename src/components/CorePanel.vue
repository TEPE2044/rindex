<script lang="ts" setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { searchEngines, type UserLink } from '../apps'
import { engineIdx, groups, links } from '../prefs'
import { cachedFavicon, dropFavicon, fetchFavicon } from '../favicons'

/* ---------- 分组导航（模拟资源管理器前进/后退） ---------- */
const activeGroup = ref(groups.value[0] ?? '')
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

/* ---------- 编辑模式与添加对话框 ---------- */
const editing = ref(false)
const showDialog = ref(false)
const formName = ref('')
const formUrl = ref('')
const formGroup = ref(groups.value[0] ?? '')

const toggleEdit = () => {
    editing.value = !editing.value
    if (!editing.value) {
        showDialog.value = false
        renaming.value = null
    }
}

const openDialog = () => {
    formGroup.value = activeGroup.value
    showDialog.value = true
}

const addLink = () => {
    const name = formName.value.trim()
    let url = formUrl.value.trim()
    if (!name || !url) return
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`
    links.value = [...links.value, { id: `u${Date.now().toString(36)}`, name, url, group: formGroup.value }]
    navigate(formGroup.value)
    formName.value = ''
    formUrl.value = ''
    showDialog.value = false
}

const removeLink = (l: UserLink) => {
    links.value = links.value.filter(x => x.id !== l.id)
}

/* ---------- 分组管理（编辑模式下新建/重命名/删除） ---------- */
const renaming = ref<string | null>(null)
const renameVal = ref('')
const renameInput = ref<HTMLInputElement | null>(null)

const startRename = (g: string) => {
    if (!editing.value) return
    renaming.value = g
    renameVal.value = g
    nextTick(() => {
        const el = Array.isArray(renameInput.value) ? renameInput.value[0] : renameInput.value
        el?.focus()
        el?.select()
    })
}

const saveRename = (oldName: string) => {
    if (renaming.value !== oldName) return
    const name = renameVal.value.trim()
    renaming.value = null
    if (!name || name === oldName) return
    if (groups.value.includes(name)) return
    groups.value = groups.value.map(g => (g === oldName ? name : g))
    links.value = links.value.map(l => (l.group === oldName ? { ...l, group: name } : l))
    history.value = history.value.map(h => (h === oldName ? name : h))
    activeGroup.value = name
}

const cancelRename = () => (renaming.value = null)

const removeGroup = (g: string) => {
    if (countIn(g) > 0) return
    groups.value = groups.value.filter(x => x !== g)
    history.value = history.value.filter(h => h !== g)
    if (activeGroup.value === g) {
        activeGroup.value = groups.value[0] ?? ''
        histIdx.value = Math.max(0, history.value.lastIndexOf(activeGroup.value))
    }
}

const addGroup = () => {
    let name = '新分组'
    let n = 2
    while (groups.value.includes(name)) name = `新分组${n++}`
    groups.value = [...groups.value, name]
    activeGroup.value = name
    history.value = history.value.slice(0, histIdx.value + 1).concat(name)
    histIdx.value++
    startRename(name)
}

/* ---------- 图标多源链：localStorage 缓存 -> 本地文件(登记) -> icon.horse -> gstatic -> 首字母 ---------- */
import localFaviconListRaw from '../local-favicons.json?raw'
const bundledFavicons: string[] = JSON.parse(localFaviconListRaw)

const safeHost = (url: string): string => {
    try {
        return new URL(url).hostname
    } catch {
        return ''
    }
}
const favLocal = (url: string) => `./favicons/${safeHost(url)}.ico`
const REMOTES = [
    (url: string) => `https://icon.horse/icon/${safeHost(url)}`,
    (url: string) => `https://www.gstatic.cn/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(url)}`,
]

/** 0=本地文件 1..n=第 n 个在线源，超出则为首字母 */
const failed = ref<Record<string, number>>({})

const onFavError = (l: UserLink) => {
    // 命中缓存却加载失败：丢弃坏缓存，本轮先回退在线源
    if (cachedFavicon(l.url)) {
        dropFavicon(l.url)
        return
    }
    failed.value[l.id] = (failed.value[l.id] ?? 0) + 1
}

/** 某链接按当前失败进度可用的图标源列表（不含已缓存项） */
const sourcesFor = (l: UserLink): string[] => {
    const list: string[] = []
    const host = safeHost(l.url)
    if (host && bundledFavicons.includes(host)) list.push(favLocal(l.url))
    list.push(...REMOTES.map(fn => fn(l.url)))
    return list
}

/** 图标显示源：缓存 dataURL 优先，其次逐级回退源，空串则渲染首字母 */
const tileSrc = (l: UserLink) => cachedFavicon(l.url) || sourcesFor(l)[failed.value[l.id] ?? 0] || ''

/* 链接变化时自动后台抓取并缓存缺失的图标（成功后下次直接本地读取） */
watch(links, ls => ls.forEach(l => fetchFavicon(l.url)), { immediate: true })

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
    <div class="core-panel relative flex flex-col box-border rounded-lg overflow-hidden" @click.stop @pointerdown.stop>
        <!-- 工具栏：Vista 资源管理器式导航 + 地址式搜索框 -->
        <div class="toolbar flex items-center gap-2 px-3 py-2">
            <button class="nav-btn back flex items-center justify-center w-[30px] h-[30px] rounded-full shrink-0"
                title="后退" :class="{ enabled: histIdx > 0 }" :disabled="histIdx <= 0" @click="back">
                <Icon icon="mdi:arrow-left" width="18" height="18" />
            </button>
            <button class="nav-btn fwd flex items-center justify-center w-[30px] h-[30px] rounded-full shrink-0"
                title="前进" :class="{ enabled: histIdx < history.length - 1 }"
                :disabled="histIdx >= history.length - 1" @click="forward">
                <Icon icon="mdi:arrow-right" width="18" height="18" />
            </button>
            <div class="engine-select flex items-center gap-1.5 px-2.5 h-9 rounded-md shrink-0">
                <Icon :icon="searchEngines[engineIdx]?.icon ?? 'mdi:magnify'" width="16" height="16" />
                <select v-model.number="engineIdx" class="bg-transparent outline-none text-[13px] cursor-pointer"
                    title="搜索引擎">
                    <option v-for="(eng, i) in searchEngines" :key="eng.name" :value="i">{{ eng.name }}</option>
                </select>
            </div>
            <form class="addr flex items-center gap-2 flex-1 px-3 h-9 rounded-md" @submit.prevent="doSearch">
                <Icon icon="mdi:magnify" width="16" height="16" class="opacity-60 shrink-0" />
                <input v-model="keyword" type="text" placeholder="搜索一下…"
                    class="flex-1 bg-transparent outline-none text-[13px] min-w-0" />
                <button type="submit" class="go-btn px-3 h-7 rounded text-xs shrink-0">转到</button>
            </form>
            <button class="edit-btn flex items-center gap-1.5 px-3 h-9 rounded-md text-[13px] shrink-0"
                :class="{ on: editing }" @click="toggleEdit">
                <Icon :icon="editing ? 'mdi:check' : 'mdi:pencil'" width="16" height="16" />
                {{ editing ? '完成' : '编辑' }}
            </button>
        </div>

        <!-- 主体：分组树 + 大图标网格 -->
        <div class="body flex flex-1 overflow-hidden">
            <div class="sidebar w-40 py-2.5 flex flex-col gap-1 overflow-auto shrink-0">
                <div class="side-title px-3.5 pb-1.5 text-xs font-semibold tracking-wider select-none">收藏夹</div>
                <div v-for="g in groups" :key="g" class="side-row mx-1.5" :class="{ active: g === activeGroup }">
                    <template v-if="renaming === g">
                        <input ref="renameInput" v-model="renameVal" class="rename-inp flex-1 min-w-0 mx-1 my-1 px-2 h-7 rounded-md text-[13px]"
                            @keydown.enter="saveRename(g)" @keydown.esc.prevent="cancelRename" @blur="saveRename(g)" />
                    </template>
                    <template v-else>
                        <button class="side-item flex items-center gap-2 px-3 py-2 text-[13px] flex-1 min-w-0"
                            :title="g" @click="navigate(g)">
                            <Icon icon="mdi:folder" width="18" height="18" class="shrink-0 folder" />
                            <span class="flex-1 text-left truncate">{{ g }}</span>
                            <span v-if="!(editing && countIn(g) === 0)" class="count text-xs">{{ countIn(g) }}</span>
                        </button>
                        <span v-if="editing" class="grp-tools flex items-center pr-1 gap-0.5 shrink-0">
                            <button class="gtool w-[22px] h-[22px] rounded flex items-center justify-center" title="重命名分组"
                                @click.stop="startRename(g)">
                                <Icon icon="mdi:pencil-outline" width="14" height="14" />
                            </button>
                            <button v-if="countIn(g) === 0" class="gtool w-[22px] h-[22px] rounded flex items-center justify-center"
                                title="删除分组" @click.stop="removeGroup(g)">
                                <Icon icon="mdi:trash-can-outline" width="14" height="14" />
                            </button>
                        </span>
                    </template>
                </div>
                <button v-if="editing" class="add-group mx-1.5 mt-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-[13px] border border-dashed"
                    @click="addGroup">
                    <Icon icon="mdi:plus" width="15" height="15" /> 新建分组
                </button>
            </div>

            <div class="main flex-1 overflow-auto p-4">
                <div class="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">
                    <div v-for="l in shown" :key="l.id"
                        class="tile group relative flex flex-col items-center gap-2 py-3.5 px-1.5 rounded-lg">
                        <a :href="l.url" target="_blank" rel="noopener"
                            class="flex flex-col items-center gap-2 w-full">
                            <img v-if="tileSrc(l)" :src="tileSrc(l)" alt=""
                                class="w-11 h-11 rounded-md object-contain" @error="onFavError(l)">
                            <span v-else
                                class="fallback w-11 h-11 rounded-md flex items-center justify-center text-lg font-bold">{{ l.name.slice(0, 1) }}</span>
                            <span class="tile-name text-[13px] text-center px-1 w-full truncate">{{ l.name }}</span>
                        </a>
                        <button v-if="editing && !l.locked"
                            class="del absolute top-1.5 right-1.5 w-5.5 h-5.5 rounded-full flex items-center justify-center"
                            title="删除" @click="removeLink(l)">
                            <Icon icon="mdi:close" width="13" height="13" />
                        </button>
                    </div>
                </div>
                <div v-if="shown.length === 0"
                    class="empty h-full min-h-[140px] flex flex-col items-center justify-center gap-3 text-sm">
                    <Icon icon="mdi:folder-open" width="44" height="44" />
                    这个分组还没有快捷方式
                </div>
            </div>
        </div>

        <!-- 状态栏 -->
        <div class="status flex items-center gap-2.5 px-3.5 h-8 text-xs select-none">
            <span>{{ shown.length }} 个项目</span>
            <span class="sep">|</span>
            <span class="opacity-80 truncate">{{ editing ? '编辑模式：双击/铅笔重命名分组，可新建分组、删除空分组' : '单击图标打开网站，点「编辑」管理快捷方式与分组' }}</span>
            <div class="flex-1"></div>
            <button v-if="editing"
                class="add-btn flex items-center gap-1 px-3 h-7 rounded text-xs font-medium" @click="openDialog">
                <Icon icon="mdi:plus" width="15" height="15" /> 添加快捷方式
            </button>
        </div>

        <!-- 添加快捷方式对话框（Vista 风格） -->
        <Transition name="dlg">
            <div v-if="showDialog" class="dlg-scrim absolute inset-0 z-20 flex items-center justify-center"
                @click.self="showDialog = false">
                <div class="dlg w-[400px] max-w-[92%] rounded-lg overflow-hidden" @click.stop>
                    <div class="dlg-title flex items-center gap-2 px-4 h-10 text-sm font-medium select-none">
                        <Icon icon="mdi:link-plus" width="16" height="16" /> 添加快捷方式
                    </div>
                    <div class="dlg-body flex flex-col gap-3.5 px-5 py-4">
                        <div>
                            <div class="dlabel mb-1.5">名称</div>
                            <input v-model="formName" class="dinp w-full h-9 px-3 rounded-md text-sm"
                                placeholder="例如：哔哩哔哩" @keydown.enter="addLink" />
                        </div>
                        <div>
                            <div class="dlabel mb-1.5">网址</div>
                            <input v-model="formUrl" class="dinp w-full h-9 px-3 rounded-md text-sm"
                                placeholder="example.com 或 https://…" @keydown.enter="addLink" />
                        </div>
                        <div>
                            <div class="dlabel mb-1.5">分组</div>
                            <select v-model="formGroup" class="dinp w-full h-9 px-2.5 rounded-md text-sm cursor-pointer">
                                <option v-for="g in groups" :key="g" :value="g">{{ g }}</option>
                            </select>
                        </div>
                    </div>
                    <div class="flex justify-end gap-2 px-5 pb-4">
                        <button class="dbtn px-4 h-8 rounded-md text-[13px]" @click="showDialog = false">取消</button>
                        <button class="dbtn primary px-4 h-8 rounded-md text-[13px] font-medium" @click="addLink">添加</button>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>

<style lang="scss" scoped>
/* ===== Vista 资源管理器浅色主题 ===== */
.core-panel {
    width: min(940px, 94vw);
    height: min(640px, 88vh);
    background: linear-gradient(180deg, rgba(216, 237, 250, 0.52), rgba(182, 212, 238, 0.6));
    backdrop-filter: blur(26px) saturate(1.55);
    border: 1px solid rgba(255, 255, 255, 0.55);
    outline: 1px solid rgba(21, 52, 84, 0.45);
    box-shadow: 0 18px 56px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.65);
}

.toolbar {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.1) 55%, rgba(126, 176, 216, 0.18) 100%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.4);
}

.nav-btn {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.38), rgba(255, 255, 255, 0.12));
    border: 1px solid rgba(255, 255, 255, 0.6);
    color: #5b7f9e;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
    transition: all 0.15s;

    &.enabled {
        &.back {
            background: linear-gradient(180deg, #7cb8ec, #2f6fc0);
            border-color: #1f5ba8;
            color: #fff;
        }

        &.fwd {
            background: linear-gradient(180deg, #a5cdf2, #5a94d4);
            border-color: #3c7ab5;
            color: #fff;
        }
    }

    &:disabled {
        opacity: 0.55;
        cursor: default;
    }
}

.engine-select {
    background: rgba(255, 255, 255, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.65);
    color: #24507c;
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08), 0 1px 0 rgba(255, 255, 255, 0.4);

    select {
        color: #24507c;

        option {
            color: #1a1a1a;
            background: #fff;
        }
    }
}

.addr {
    background: rgba(255, 255, 255, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.7);
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08), 0 1px 0 rgba(255, 255, 255, 0.4);

    &:focus-within {
        border-color: rgba(255, 255, 255, 0.95);
        box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08), 0 0 6px rgba(120, 180, 240, 0.55);
    }

    input {
        color: #1f3345;

        &::placeholder {
            color: #5f7f9c;
        }
    }
}

.go-btn {
    background: linear-gradient(180deg, #6aa9e4, #2c6cb5);
    border: 1px solid #1f5ba8;
    color: #fff;
    text-shadow: 0 1px 1px rgba(0, 30, 60, 0.35);

    &:hover {
        filter: brightness(1.1);
    }
}

.edit-btn {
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

.sidebar {
    background: rgba(255, 255, 255, 0.14);
    border-right: 1px solid rgba(255, 255, 255, 0.35);
}

.side-title {
    color: #4a6c88;
}

.side-row {
    display: flex;
    align-items: center;
    border: 1px solid transparent;
    border-radius: 6px;
    transition: background 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.32);

        .grp-tools {
            opacity: 1;
        }
    }

    &.active {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.62), rgba(255, 255, 255, 0.34));
        border-color: rgba(255, 255, 255, 0.75);
        box-shadow: 0 1px 3px rgba(30, 70, 110, 0.12);

        .side-item {
            color: #0f3257;
            font-weight: 600;
        }

        .grp-tools {
            opacity: 1;
        }
    }
}

.side-item {
    color: #1c4260;
    background: transparent;
    border: none;
    cursor: pointer;
    transition: color 0.15s;

    &:hover {
        color: #0f3257;
    }

    .folder {
        color: #e8a33d;
        filter: drop-shadow(0 1px 1px rgba(120, 80, 0, 0.25));
    }

    .count {
        color: #52718d;
    }
}

.grp-tools {
    opacity: 0;
    transition: opacity 0.15s;
}

.gtool {
    color: #52718d;
    border: none;
    background: transparent;
    cursor: pointer;
    transition: all 0.15s;

    &:hover {
        color: #17456e;
        background: rgba(255, 255, 255, 0.45);
    }
}

.rename-inp {
    background: rgba(255, 255, 255, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.85);
    color: #12395c;

    &:focus {
        outline: none;
        border-color: rgba(255, 255, 255, 1);
        box-shadow: 0 0 5px rgba(120, 180, 240, 0.55);
    }
}

.add-group {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.5);
    color: #33607f;
    border-style: dashed;
    cursor: pointer;
    transition: all 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.8);
        color: #17456e;
    }
}

.main {
    background: transparent;
}

.tile {
    color: #16405f;
    border: 1px solid transparent;
    transition: all 0.15s;

    &:hover {
        background: rgba(255, 255, 255, 0.42);
        border-color: rgba(255, 255, 255, 0.65);
        box-shadow: 0 1px 4px rgba(30, 70, 110, 0.12);
    }

    .fallback {
        background: linear-gradient(180deg, #8ec3ef, #3a79c4);
        border: 1px solid #2c6cb5;
        color: #fff;
        text-shadow: 0 1px 1px rgba(0, 30, 60, 0.4);
    }

    .del {
        background: linear-gradient(180deg, #e8574d, #c0271e);
        border: 1px solid #9e1a12;
        color: #fff;
        width: 22px;
        height: 22px;

        &:hover {
            filter: brightness(1.12);
        }
    }
}

.empty {
    color: #4a6c88;
}

.status {
    background: rgba(255, 255, 255, 0.18);
    border-top: 1px solid rgba(255, 255, 255, 0.4);
    color: #24506f;

    .sep {
        color: #6c8ba5;
    }
}

.add-btn {
    background: linear-gradient(180deg, #6aa9e4, #2c6cb5);
    border: 1px solid #1f5ba8;
    color: #fff;
    text-shadow: 0 1px 1px rgba(0, 30, 60, 0.35);

    &:hover {
        filter: brightness(1.1);
    }
}

/* ===== 对话框 ===== */
.dlg-scrim {
    background: rgba(15, 35, 60, 0.35);
    border-radius: 8px;
}

.dlg {
    background: rgba(238, 247, 253, 0.92);
    backdrop-filter: blur(20px) saturate(1.4);
    border: 1px solid rgba(255, 255, 255, 0.65);
    outline: 1px solid rgba(21, 52, 84, 0.4);
    box-shadow: 0 12px 36px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.dlg-title {
    background: linear-gradient(180deg, #9dc6ea 0%, #5e93c8 50%, #4d84bb 100%);
    border-bottom: 1px solid #2c5a8c;
    color: #fff;
    text-shadow: 0 1px 2px rgba(0, 30, 60, 0.5);
}

.dlg-body {
    background: rgba(255, 255, 255, 0.6);
    border-bottom: 1px solid rgba(255, 255, 255, 0.6);
}

.dlabel {
    color: #24506f;
    font-weight: 600;
    font-size: 12px;
}

.dinp {
    background: rgba(255, 255, 255, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.75);
    color: #12395c;
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08);

    &:focus {
        border-color: rgba(255, 255, 255, 1);
        outline: none;
        box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08), 0 0 6px rgba(120, 180, 240, 0.5);
    }

    &::placeholder {
        color: #6c8ba5;
    }

    option {
        color: #1a1a1a;
        background: #fff;
    }
}

.dbtn {
    background: linear-gradient(180deg, #f6f9fc, #dde9f4);
    border: 1px solid #9db8cf;
    color: #24507c;
    box-shadow: inset 0 1px 0 #fff;

    &:hover {
        background: linear-gradient(180deg, #e6f0fa, #cfe0f0);
    }

    &.primary {
        background: linear-gradient(180deg, #6aa9e4, #2c6cb5);
        border-color: #1f5ba8;
        color: #fff;
        text-shadow: 0 1px 1px rgba(0, 30, 60, 0.35);

        &:hover {
            filter: brightness(1.1);
        }
    }
}

.dlg-enter-active,
.dlg-leave-active {
    transition: opacity 0.18s ease;
}

.dlg-enter-from,
.dlg-leave-to {
    opacity: 0;
}
</style>
