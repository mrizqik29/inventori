<template>
  <div class="container">
    <h1 class="title">Barang Terlaris</h1>
    <LoadingPage v-if="loading" />
    <div v-else>
      <!-- Diagram Top 10 -->
      <div style="max-width: 900px; margin-bottom: 20px;">
        <canvas
          ref="chartCanvas"
          style="max-height: 420px;"
        ></canvas>
      </div>

      <!-- Tabel -->
      <table>
        <thead>
          <tr>
            <th>Nama Barang</th>
            <th>Qty</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in paginatedBarang" :key="`${item.id}-${index}`">
            <td>{{ item.namabarang }}</td>
            <td>{{ item.qty }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Chart from 'chart.js/auto' // cukup ini saja, tidak perlu register manual
import '../../../assets/Tabel.css'
import LoadingPage from '../../../assets/Loading/LoadingPage.vue'

const router = useRouter()

const barangList = ref([])
const loading = ref(false)
const chartCanvas = ref(null)
let chartInstance = null

const paginatedBarang = computed(() => barangList.value)

const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token")
  options.headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }
  const res = await fetch(url, options)
  if (res.status === 401) {
    localStorage.removeItem("token")
    router.push("/login")
  }
  return res
}

const aggregateById = (rows) => {
  const map = new Map()
  rows.forEach(r => {
    const key = r.id
    if (!map.has(key)) {
      map.set(key, { ...r, qty: Number(r.qty || 0) })
    } else {
      map.get(key).qty += Number(r.qty || 0)
    }
  })
  return Array.from(map.values())
}

const getTop10 = (merged) =>
  [...merged].sort((a, b) => b.qty - a.qty).slice(0, 10)

const renderChart = (topData) => {
  const ctx = chartCanvas.value?.getContext('2d')
  if (!ctx) return

  if (chartInstance) chartInstance.destroy()

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: topData.map(i => i.namabarang),
      datasets: [{
        label: 'Qty',
        data: topData.map(i => i.qty),
        backgroundColor: 'rgba(0, 224, 255)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: { display: true, text: 'Top 10 Barang Terlaris' }
      },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  })
}

const fetchBarang = async () => {
  loading.value = true
  try {
    const response = await authFetch('http://localhost:8000/api/topbarang')
    if (!response.ok) throw new Error('Gagal mengambil data')
    const raw = await response.json()

    // Tidak perlu filter tanggal lagi
    const merged = aggregateById(raw)
    barangList.value = merged

    const top10 = getTop10(merged)

    loading.value = false
    await nextTick()
    renderChart(top10)
  } catch (error) {
    console.error('Error:', error)
    loading.value = false
  }
}



onMounted(fetchBarang)
onBeforeUnmount(() => { if (chartInstance) chartInstance.destroy() })
</script>
