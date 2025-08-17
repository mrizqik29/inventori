<template>
  <div class="container">
    <h1 class="title">Pembelian & Penjualan</h1>

    <LoadingPage v-show="loading" />

    <div style="text-align: center; margin-bottom: 20px;">
      <p><strong>Total Pembelian:</strong> {{ formatRupiah(pembelian) }}</p>
      <p><strong>Total Penjualan:</strong> {{ formatRupiah(penjualan) }}</p>
    </div>

    <div style="max-width: 600px; margin: auto;">
      <canvas ref="chartCanvas" width="600" height="400"></canvas>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Chart from 'chart.js/auto'
import LoadingPage from '../../../assets/Loading/LoadingPage.vue'

const router = useRouter()
const loading = ref(false)
const pembelian = ref(0)
const penjualan = ref(0)
const chartCanvas = ref(null)
let chartInstance = null

const authFetch = async (url) => {
  const token = localStorage.getItem("token")
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
  })
  if (res.status === 401) {
    localStorage.removeItem("token")
    router.push("/login")
  }
  return res.json()
}

// Fungsi format Rupiah
const formatRupiah = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value)
}

const renderChart = () => {
  if (!chartCanvas.value) return
  if (chartInstance) chartInstance.destroy()

  chartInstance = new Chart(chartCanvas.value.getContext('2d'), {
    type: 'bar',
    data: {
      labels: ['Pembelian', 'Penjualan'],
      datasets: [{
        label: 'Total',
        data: [pembelian.value, penjualan.value],
        backgroundColor: ['rgba(54, 162, 235, 0.7)', 'rgba(255, 99, 132, 0.7)'],
        borderColor: ['rgba(54, 162, 235, 1)', 'rgba(255, 99, 132, 1)'],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (context) => formatRupiah(context.raw)
          }
        }
      },
      scales: { 
        y: { 
          beginAtZero: true, 
          ticks: { 
            callback: (value) => formatRupiah(value),
            precision: 0 
          } 
        } 
      }
    }
  })
}

const fetchData = async () => {
  loading.value = true
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setFullYear(endDate.getFullYear() - 1)

    const formatDate = (date) => date.toISOString().split('T')[0] // yyyy-mm-dd

    const dataPembelian = await authFetch(`http://localhost:8000/api/getPembelian?start_date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`)
    const dataPenjualan = await authFetch(`http://localhost:8000/api/getPenjualan?start_date=${formatDate(startDate)}&end_date=${formatDate(endDate)}`)

    pembelian.value = Number(dataPembelian.pembelian || 0)
    penjualan.value = Number(dataPenjualan.penjualan || 0)

    await nextTick()
    renderChart()
  } catch (error) {
    console.error('Fetch error:', error)
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)
onBeforeUnmount(() => {
  if (chartInstance) chartInstance.destroy()
})
</script>

<style scoped>
.container {
  padding: 20px;
}
.title {
  text-align: center;
  margin-bottom: 20px;
}
</style>
