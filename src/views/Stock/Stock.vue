<template>
  <div>
    <!-- Container Tabs -->
    <div class="tabs">
      <button
        class="button tab-button"
        @click="activeTab = 'stockbarang'"
        :class="{ active: activeTab === 'stockbarang' }"
      >
        Semua Stock
      </button>

      <button
        class="button tab-button"
        @click="activeTab = 'stockhabis'"
        :class="{ active: activeTab === 'stockhabis' }"
      >
        Stock Rendah
      </button>
    </div>
      <StockBarang v-if="activeTab === 'stockbarang'" />
      <StockWarning v-if="activeTab === 'stockhabis'" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import StockBarang from './Tabs/StockBarang.vue'
import StockWarning from './Tabs/StockWarning.vue'
const activeTab = ref('stockbarang')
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
