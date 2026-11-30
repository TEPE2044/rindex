<script lang="ts" setup>
/** ReKindlers 原创标志：平视四圆角窗格，自定蓝色渐变（区别于 Windows 官方斜切图标） */
const uid = Math.random().toString(36).slice(2, 8)
</script>

<template>
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
            <linearGradient :id="`rk1-${uid}`" x1="6" y1="6" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                <stop stop-color="#A5DDFF" />
                <stop offset="1" stop-color="#4EA8EE" />
            </linearGradient>
            <linearGradient :id="`rk2-${uid}`" x1="27" y1="6" x2="42" y2="21" gradientUnits="userSpaceOnUse">
                <stop stop-color="#6FB9F4" />
                <stop offset="1" stop-color="#1D66C4" />
            </linearGradient>
            <linearGradient :id="`rk3-${uid}`" x1="6" y1="27" x2="21" y2="42" gradientUnits="userSpaceOnUse">
                <stop stop-color="#5BACED" />
                <stop offset="1" stop-color="#17539F" />
            </linearGradient>
            <linearGradient :id="`rk4-${uid}`" x1="27" y1="27" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                <stop stop-color="#7FC6F6" />
                <stop offset="1" stop-color="#2472C8" />
            </linearGradient>
        </defs>
        <rect x="5" y="5" width="17" height="17" rx="5" :fill="`url(#rk1-${uid})`" />
        <rect x="26" y="5" width="17" height="17" rx="5" :fill="`url(#rk2-${uid})`" />
        <rect x="5" y="26" width="17" height="17" rx="5" :fill="`url(#rk3-${uid})`" />
        <rect x="26" y="26" width="17" height="17" rx="5" :fill="`url(#rk4-${uid})`" />
    </svg>
</template>
