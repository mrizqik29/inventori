<template>
  <div class="container">
    <!-- Loading dulu -->
    <LoadingPage v-if="loading" />

    <!-- Konten utama muncul setelah loading selesai -->
    <div v-else class="row">
      <TopBarang />
      <TotalPenjualan />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import TopBarang from './Data/TopBarang.vue';
import LoadingPage from '../../assets/Loading/LoadingPage.vue';
import TotalPenjualan from './Data/TotalPenjualan.vue';

const loading = ref(true);
async function fetchData() {
  return new Promise(resolve => setTimeout(resolve, 2000));
}

onMounted(async () => {
  await fetchData();
  loading.value = false; 
});
</script>

<style scoped>
.container {
  padding: 30px;
  width: 1000px;
  border-radius: 10px;
}

/* Flex row untuk dua komponen */
.row {
  display: flex;
  gap: 20px; /* jarak antar komponen */
  flex-wrap: wrap; /* biar responsive di layar kecil */
}

/* Optional: agar komponen punya lebar setara */
.row > * {
  flex: 3; /* setiap komponen mengambil space sama */
  min-width: 300px; /* tetap responsive */
}
</style>
