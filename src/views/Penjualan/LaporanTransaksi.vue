<template>
  <div class="container">
    <h1 class="title">Laporan Penjualan</h1>
    <h2 class="title">Transaksi</h2>
    <LoadingPage v-if="loading"/>
    <div v-else>
    <!-- Filter -->
    <div class="search-container">
      <!-- Baris 1: Input & Select -->
      <div class="search-row">

        <div class="filter-group">
        <label class="label">No Struk</label>
        <input
            v-model="searchStruk"
            type="text"
            placeholder="Cari No Struk"
            class="input-field"
        />
        </div>

        <div class="filter-group">
        <label class="label">Metode</label>
        <select v-model="selectedMetode" class="input-field">
            <option value="">Semua Metode</option>
            <option
            v-for="mtd in metodeOptions"
            :key="mtd.id"
            :value="mtd.namametode"
            >
            {{ mtd.namametode }}
            </option>
        </select>
        </div>

        <div class="filter-group">
          <label class="label">Ruangan</label>
          <select v-model="selectedRuangan" class="input-field">
            <option value="">Semua Ruangan</option>
            <option
              v-for="ruang in ruanganOptions"
              :key="ruang.id"
              :value="ruang.ruangan"
            >
              {{ ruang.ruangan }}
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label class="label">Tanggal Awal</label>
          <input v-model="startDate" type="date" class="input-field" />
        </div>

        <div class="filter-group">
          <label class="label">Tanggal Akhir</label>
          <input v-model="endDate" type="date" class="input-field" />
        </div>
      </div>

      <!-- Baris 2: Tombol -->
      <div class="search-row">
        <button class="button button-reset" @click="resetSearch">Reset</button>
        <button class="button button-search" @click="fetchPenjualan">Search</button>
        <button class="button button-export" @click="exportExcel">Export Excel</button>
      </div>
    </div>

    <!-- Tabel -->
    <table>
      <thead>
        <tr>
          <th>No</th>
          <th>Tanggal</th>
          <th>Pembeli</th>
          <th>No Struk</th>
          <th>Ruangan</th>
          <th>Kasir</th>
          <th>Metode</th>
          <th>Total</th>
          <th>Catatan</th>
        </tr>
      </thead>
        <tbody>
        <template v-for="(item, index) in paginatedPenjualan" :key="item.id">
            <!-- Row utama -->
            <tr @click="toggleDetail(item.struksell)" style="cursor:pointer">
            <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td>{{ formatTanggal(item.tanggal) }}</td>
            <td>{{ item.namapelanggan }}</td>
            <td>{{ item.struksell }}</td>
            <td>{{ item.namaruangan }}</td>
            <td>{{ item.nama }}</td>
            <td>{{ item.namametode }}</td>
            <td>{{ formatRupiah(item.total) }}</td>
            <td>{{ item.catatan }}</td>
            </tr>

            <!-- Row detail -->
            <tr v-if="expandedRow === item.struksell">
            <td colspan="9">
                <table class="nested-table">
                <thead>
                    <tr>
                    <th>No</th>
                    <th>Nama Barang</th>
                    <th>Satuan</th>
                    <th>Qty</th>
                    <th>Harga</th>
                    <th>Diskon</th>
                    <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(det, idx) in detailData[item.struksell]" :key="idx">
                    <td>{{ idx + 1 }}</td>
                    <td>{{ det.namabarang }}</td>
                    <td>{{ det.satuan }}</td>
                    <td>{{ det.qty }}</td>
                    <td>{{ formatRupiah(det.harga) }}</td>
                    <td>{{ formatRupiah(det.diskon) }}</td>
                    <td>{{ formatRupiah(det.total) }}</td>
                    </tr>
                </tbody>
                </table>
            </td>
            </tr>
        </template>
        </tbody>

    </table>

    <!-- Pagination -->
    <div style="margin-top: 20px; text-align: center;">
      <button class="button" :disabled="currentPage === 1" @click="currentPage--">
        Sebelumnya
      </button>
      <span style="margin: 0 10px;">Halaman {{ currentPage }} dari {{ totalPages }}</span>
      <button
        class="button"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        Berikutnya
      </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import '../../assets/Tabel.css'
import LoadingPage from '../../assets/Loading/LoadingPage.vue'

const penjualanData = ref([])
const currentPage = ref(1)
const itemsPerPage = 10
const expandedRow = ref(null)
const detailData = ref({}) 
const loading = ref(false)

// Filter state
const searchNama = ref('')
const selectedRuangan = ref('')
const ruanganOptions = ref([])
const searchStruk = ref('')
const selectedMetode = ref('')
const metodeOptions = ref([])

const today = new Date()
const endDate = ref(today.toISOString().substr(0, 10))
const start = new Date(today)
start.setMonth(start.getMonth() - 1)
const startDate = ref(start.toISOString().substr(0, 10))

const paginatedPenjualan = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return penjualanData.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(penjualanData.value.length / itemsPerPage) || 1
})

const fetchMetode = async () => {
  try {
    const res = await authFetch('http://localhost:8000/api/metode')
    if (!res.ok) throw new Error('Gagal mengambil data metode')
    metodeOptions.value = await res.json()
  } catch (error) {
    console.error('Gagal mengambil data metode:', error)
  }
}

const fetchRuangan = async () => {
  try {
    const res = await authFetch('http://localhost:8000/api/ruangan')
    if (!res.ok) throw new Error('Gagal mengambil data ruangan')
    ruanganOptions.value = await res.json()
  } catch (error) {
    console.error('Gagal mengambil data ruangan:', error)
  }
}

const toggleDetail = async (struksell) => {
  if (expandedRow.value === struksell) {
    expandedRow.value = null // kalau klik lagi, tutup
    return
  }
  
  if (!detailData.value[struksell]) {
    try {
      const res = await authFetch(`http://localhost:8000/api/detailjual?struksell=${struksell}`)
      if (!res.ok) throw new Error('Gagal ambil detail jual')
      const data = await res.json()
      detailData.value[struksell] = data
    } catch (err) {
      console.error(err)
      return
    }
  }
  
  expandedRow.value = struksell
}

const fetchPenjualan = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      nama: searchNama.value || '',
      struksell: searchStruk.value || '',
      metode: selectedMetode.value || '',
      ruangan: selectedRuangan.value || '',
      start_date: startDate.value || '',
      end_date: endDate.value || ''
    })
    const res = await authFetch(`http://localhost:8000/api/laporantransaksi?${params.toString()}`)
    if (!res.ok) throw new Error('Gagal mengambil data penjualan')
    penjualanData.value = await res.json()
    currentPage.value = 1
  } catch (error) {
    console.error(error)
    penjualanData.value = [] // pastikan data dikosongkan jika gagal
  } finally {
    loading.value = false
  }
}

const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  options.headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const res = await fetch(url, options);
  if (res.status === 401) {
    localStorage.removeItem("token");
    router.push("/login");
  }

  return res;
};

const resetSearch = async () => {
  searchNama.value = ''
  searchStruk.value = ''
  selectedMetode.value = ''
  selectedRuangan.value = ''
  const today = new Date()
  endDate.value = today.toISOString().substr(0, 10)
  const start = new Date(today)
  start.setMonth(start.getMonth() - 1)
  startDate.value = start.toISOString().substr(0, 10)
  await fetchPenjualan()
}

function formatTanggal(dateStr) {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID')
}

function formatRupiah(value) {
  const number = Number(value);

  if (isNaN(number)) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(number);
}

const exportExcel = async () => {
  const headerTransaksi = [
    'No', 'Tanggal', 'No Struk', 'Ruangan', 'Kasir', 'Metode', 'Total', 'Catatan'
  ]
  const headerDetail = [
    'No', 'Nama Barang', 'Satuan', 'Qty', 'Harga', 'Diskon', 'Total'
  ]

  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Penjualan')

  let rowNumber = 1

  // Judul laporan
  worksheet.mergeCells(`A${rowNumber}:H${rowNumber}`)
  worksheet.getCell(`A${rowNumber}`).value = 'Laporan Penjualan PerTransaksi'
  worksheet.getCell(`A${rowNumber}`).alignment = { horizontal: 'center', vertical: 'middle' }
  worksheet.getCell(`A${rowNumber}`).font = { size: 14, bold: true }
  rowNumber += 2 // Spasi

  for (let i = 0; i < penjualanData.value.length; i++) {
    const item = penjualanData.value[i]

    // Header transaksi
    const headerRowTrans = worksheet.addRow(headerTransaksi)
    headerRowTrans.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFC000' }
      }
      cell.font = { bold: true }
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
    })
    rowNumber++

    // Data transaksi
    worksheet.addRow([
      i + 1,
      formatTanggal(item.tanggal),
      item.struksell,
      item.namaruangan,
      item.nama,
      item.namametode,
      formatRupiah(item.total),
      item.catatan || '-'
    ])
    rowNumber++

    // Ambil detail jika belum ada
    if (!detailData.value[item.struksell]) {
      try {
        const res = await authFetch(`http://localhost:8000/api/detailjual?struksell=${item.struksell}`)
        detailData.value[item.struksell] = res.ok ? await res.json() : []
      } catch {
        detailData.value[item.struksell] = []
      }
    }

    // Spasi sebelum detail
    worksheet.addRow([])
    rowNumber++

    // Header detail
    const headerRowDetail = worksheet.addRow(headerDetail)
    headerRowDetail.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '92D050' }
      }
      cell.font = { bold: true }
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
    })
    rowNumber++

    // Data detail
    detailData.value[item.struksell].forEach((det, idx) => {
      worksheet.addRow([
        idx + 1,
        det.namabarang,
        det.satuan,
        det.qty,
        formatRupiah(det.harga),
        formatRupiah(det.diskon),
        formatRupiah(det.total)
      ])
      rowNumber++
    })

    // Spasi antar transaksi
    worksheet.addRow([])
    rowNumber++
  }

  // Auto width kolom
  worksheet.columns.forEach((col) => {
    let maxLength = 0
    col.eachCell({ includeEmpty: true }, (cell) => {
      const length = cell.value ? cell.value.toString().length : 0
      if (length > maxLength) {
        maxLength = length
      }
    })
    col.width = maxLength < 10 ? 10 : maxLength
  })

  // Simpan file
  const buffer = await workbook.xlsx.writeBuffer()
  saveAs(new Blob([buffer]), 'Laporan_Penjualan_PerTransaksi.xlsx')
}



onMounted(async () => {
  loading.value = true
  try {
    await fetchRuangan()
    await fetchMetode()
    await fetchPenjualan()
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
})
</script>
