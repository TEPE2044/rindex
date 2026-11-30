import { createRouter, createWebHashHistory } from "vue-router";


export const router = createRouter({
    // hash 模式：兼容 file:// 本地直开与任意静态托管
    history: createWebHashHistory(),
    routes:[{
        path: '/',
        name: 'Home',
        component: () => import('../layouts/Home.vue')
    }]

})