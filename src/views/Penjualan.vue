<template>
  <div>
    <!-- Container Tabs -->
    <div class="tabs">
      <button
        class="button tab-button"
        @click="activeTab = 'transaksi'"
        :class="{ active: activeTab === 'transaksi' }"
      >
        Transaksi
      </button>

      <button
        class="button tab-button"
        @click="activeTab = 'perbarang'"
        :class="{ active: activeTab === 'perbarang' }"
      >
        Barang
      </button>

        <button
        class="button tab-button"
        @click="activeTab = 'perkasir'"
        :class="{ active: activeTab === 'perkasir' }"
        >
        Kasir
      </button>
    </div>
      <LaporanTransaksi v-if="activeTab === 'transaksi'" />
      <LaporanPerBarang v-if="activeTab === 'perbarang'" />
      <LaporanPerKasir v-if="activeTab === 'perkasir'" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LaporanTransaksi from './Penjualan/LaporanTransaksi.vue'
import LaporanPerBarang from './Penjualan/LaporanPerbarang.vue'
import LaporanPerKasir from './Penjualan/LaporanPerKasir.vue'
const activeTab = ref('transaksi')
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
