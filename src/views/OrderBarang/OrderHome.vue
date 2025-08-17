<template>
  <div>
    <!-- Container Tabs -->
    <div class="tabs">
      <button
        class="button tab-button"
        @click="activeTab = 'listorder'"
        :class="{ active: activeTab === 'listorder' }"
      >
        Order
      </button>

      <button
        class="button tab-button"
        @click="activeTab = 'listrequest'"
        :class="{ active: activeTab === 'listrequest' }"
      >
        Request
      </button>
    </div>
      <ListOrder v-if="activeTab === 'listorder'" />
      <ListRequest v-if="activeTab === 'listrequest'" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ListOrder from './Tabs/ListOrder.vue';
import ListRequest from './Tabs/ListRequest.vue';
const activeTab = ref('listorder')
</script>

<style scoped>
.tabs {
  display: flex;
  margin-left: 20rem;
  gap: 10px;
  position: relative;
  top: 2.5rem;
  z-index: 1;

}

.tab-button {
  width: auto;
  padding: 0.5rem 1.5rem;
  border-radius: 10px 10px 0 0;
  background: rgba(236, 234, 234, 0.12);
  border: 3px solid #00e0ff;
  border-bottom-color: transparent;
  color: #001f33;
  font-family: 'Poppins', sans-serif;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.3s, color 0.3s, border-color 0.3s;
}

.tab-button:hover {
  background-color: #00e0ff;
  color: #000000;
  border-color: #00e0ff;
  border-bottom-color: transparent;
}

.tab-button.active {
  background-color: #001f33;
  color: #00e0ff;
  border-color: #00e0ff;
  border-bottom-color: #001f33;
  cursor: default;
}

.tab-button.active:hover {
  background-color: #001f33;
  color: #00e0ff;
  border-color: #00e0ff;
}
</style>
