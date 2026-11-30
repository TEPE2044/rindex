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

/* ---------- 编辑模式与添加对话框 ---------- */
const editing = ref(false)
const showDialog = ref(false)
const formName = ref('')
const formUrl = ref('')
const formGroup = ref(linkGroups[0]!)

const toggleEdit = () => {
    editing.value = !editing.value
    if (!editing.value) showDialog.value = false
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
                <button v-for="g in linkGroups" :key="g"
                    class="side-item flex items-center gap-2 mx-1.5 px-3 py-2 rounded-md text-[13px]"
                    :class="{ active: g === activeGroup }" @click="navigate(g)">
                    <Icon icon="mdi:folder" width="18" height="18" class="shrink-0 folder" />
                    <span class="flex-1 text-left truncate">{{ g }}</span>
                    <span class="count text-xs">{{ countIn(g) }}</span>
                </button>
            </div>

            <div class="main flex-1 overflow-auto p-4">
                <div class="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">
                    <div v-for="l in shown" :key="l.id"
                        class="tile group relative flex flex-col items-center gap-2 py-3.5 px-1.5 rounded-lg">
                        <a :href="l.url" target="_blank" rel="noopener"
                            class="flex flex-col items-center gap-2 w-full">
                            <img v-if="!failed[l.id]" :src="fav(l.url)" alt=""
                                class="w-11 h-11 rounded-md object-contain" @error="failed[l.id] = true">
                            <span v-else
                                class="fallback w-11 h-11 rounded-md flex items-center justify-center text-lg font-bold">{{ l.name.slice(0, 1) }}</span>
                            <span class="tile-name text-[13px] text-center px-1 w-full truncate">{{ l.name }}</span>
                        </a>
                        <button v-if="editing"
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
            <span class="opacity-80 truncate">{{ editing ? '编辑模式：点「添加快捷方式」新增，图标右上角可删除' : '单击图标打开网站，点「编辑」管理快捷方式' }}</span>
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
                                <option v-for="g in linkGroups" :key="g" :value="g">{{ g }}</option>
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
    background: #f4f8fc;
    border: 1px solid rgba(170, 215, 255, 0.65);
    outline: 1px solid rgba(20, 45, 75, 0.55);
    box-shadow: 0 18px 56px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.toolbar {
    background: linear-gradient(180deg, #f8fbfe 0%, #e4eef8 55%, #d7e5f3 100%);
    border-bottom: 1px solid #bcd0e2;
}

.nav-btn {
    background: linear-gradient(180deg, #f2f7fc, #d5e4f2);
    border: 1px solid #9db8cf;
    color: #5b7f9e;
    box-shadow: inset 0 1px 0 #fff;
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
    background: #fff;
    border: 1px solid #a9bdd0;
    color: #24507c;
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08);

    select {
        color: #24507c;

        option {
            color: #1a1a1a;
            background: #fff;
        }
    }
}

.addr {
    background: #fff;
    border: 1px solid #a9bdd0;
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08);

    &:focus-within {
        border-color: #5a94d4;
        box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08), 0 0 5px rgba(90, 148, 212, 0.45);
    }

    input {
        color: #1f3345;

        &::placeholder {
            color: #8ba0b3;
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
    background: linear-gradient(180deg, #f2f7fc, #dde9f4);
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

.sidebar {
    background: linear-gradient(180deg, #f0f6fb, #e5eef6);
    border-right: 1px solid #cddceb;
}

.side-title {
    color: #6d86a0;
}

.side-item {
    color: #274560;
    border: 1px solid transparent;
    transition: background 0.15s;

    &:hover {
        background: #dbe9f6;
    }

    &.active {
        background: linear-gradient(180deg, #dcebfa, #b9d7f2);
        border-color: #8fbcdf;
        color: #123c63;
        font-weight: 600;
    }

    .folder {
        color: #e8a33d;
        filter: drop-shadow(0 1px 1px rgba(120, 80, 0, 0.25));
    }

    .count {
        color: #6d86a0;
    }
}

.main {
    background: #f7fafd;
}

.tile {
    color: #21415e;
    border: 1px solid transparent;
    transition: all 0.15s;

    &:hover {
        background: #e1eefb;
        border-color: #a5c8e8;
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
    color: #7c93a8;
}

.status {
    background: linear-gradient(180deg, #eef4fa, #e2ebf4);
    border-top: 1px solid #cddceb;
    color: #3a5871;

    .sep {
        color: #9db2c4;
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
    background: #f6f9fc;
    border: 1px solid #8fbcdf;
    outline: 1px solid rgba(20, 45, 75, 0.45);
    box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.dlg-title {
    background: linear-gradient(180deg, #9dc6ea 0%, #5e93c8 50%, #4d84bb 100%);
    border-bottom: 1px solid #2c5a8c;
    color: #fff;
    text-shadow: 0 1px 2px rgba(0, 30, 60, 0.5);
}

.dlg-body {
    background: #fff;
    border-bottom: 1px solid #dbe5ee;
}

.dlabel {
    color: #35506a;
    font-weight: 600;
    font-size: 12px;
}

.dinp {
    background: #fff;
    border: 1px solid #a9bdd0;
    color: #1f3345;
    box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08);

    &:focus {
        border-color: #5a94d4;
        outline: none;
        box-shadow: inset 0 1px 2px rgba(30, 60, 90, 0.08), 0 0 5px rgba(90, 148, 212, 0.45);
    }

    &::placeholder {
        color: #9aacbd;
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
