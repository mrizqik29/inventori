<template>
  <div id="app">
    <Sidebar v-if="showSidebar" :isOpen="isSidebarOpen" @toggle="toggleSidebar" />
    <div :class="['main-content', { 'with-sidebar': showSidebar, 'sidebar-open': isSidebarOpen }]">
      
      <!-- Transition menggunakan GSAP -->
    <transition
      :css="false"
      mode="default"
      @enter="el => pageEnter(el, () => {})"
      @leave="el => pageLeave(el, () => {})"
    >
      <RouterView :key="route.fullPath" />
    </transition>

    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import { pageEnter, pageLeave } from '../src/assets/Animation/PageTransition.js'

const route = useRoute()
const isSidebarOpen = ref(true)

const showSidebar = computed(() => route.path !== '/login')

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<style scoped>
#app {
  display: flex;
}

.main-content {
  flex: 1;
  transition: margin-left 0.3s ease;
}

.with-sidebar {
  margin-left: 220px;
}
.with-sidebar.sidebar-open {
  margin-left: 220px;
}
.with-sidebar:not(.sidebar-open) {
  margin-left: 60px;
}
</style>
