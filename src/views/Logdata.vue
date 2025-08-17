<template>
  <div class="container">
    <LoadingPage v-if="loading"/>
    <div v-else>
    <h1 class="title">Log Data Barang</h1>

    <!-- Filter -->
    <div class="search-container">
      <!-- Baris 1: Input & Select -->
      <div class="search-row">
        <div class="filter-group">
          <label class="label">Nama Barang</label>
          <input v-model="searchNama" type="text" placeholder="Cari Nama Barang" class="input-field" />
        </div>

        <div class="filter-group">
          <label class="label">Ruangan</label>
          <select v-model="selectedRuangan" class="input-field">
            <option value="">Semua Ruangan</option>
            <option v-for="ruang in ruanganOptions" :key="ruang.id" :value="ruang.ruangan">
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
        <button class="button button-search" @click="fetchLogData">Search</button>
        <button class="button button-export" @click="cetakExcel">Export Excel</button>
      </div>
    </div>

    <!-- Tabel -->
    <table>
      <thead>
        <tr>
          <th>No</th>
          <th>Keterangan</th>
          <th>Nama Barang</th>
          <th>Ruangan</th>
          <th>Awal</th>
          <th>Masuk</th>
          <th>Keluar</th>
          <th>Total</th>
          <th>Tanggal</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in paginatedLog" :key="item.id">
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td>{{ item.keterangan }}</td>
          <td>{{ `${item.barang} [${item.kode}]` }}</td>
          <td>{{ item.ruangan }}</td>
          <td>{{ item.awal }}</td>
          <td>{{ item.masuk }}</td>
          <td>{{ item.keluar }}</td>
          <td>{{ item.total }}</td>
          <td>{{ formatTanggal(item.tanggal) }}</td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <div style="margin-top: 20px; text-align: center;">
      <button class="button" :disabled="currentPage === 1" @click="currentPage--">Sebelumnya</button>
      <span style="margin: 0 10px;">Halaman {{ currentPage }} dari {{ totalPages }}</span>
      <button class="button" :disabled="currentPage === totalPages" @click="currentPage++">Berikutnya</button>
    </div>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted, computed } from 'vue'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import LoadingPage from '../assets/Loading/LoadingPage.vue'
import '../assets/Tabel.css'


const logData = ref([])
const currentPage = ref(1)
const itemsPerPage = 10
const loading = ref(false)
const searchNama = ref('')
const selectedRuangan = ref('')
const ruanganOptions = ref([])
const today = new Date()
const endDate = ref(today.toISOString().substr(0, 10))
const start = new Date(today)
start.setMonth(start.getMonth() - 1)
const startDate = ref(start.toISOString().substr(0, 10))

const paginatedLog = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return logData.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(logData.value.length / itemsPerPage)
})

const fetchRuangan = async () => {
  try {
    const response = await authFetch('http://localhost:8000/api/ruangan')
    if (!response.ok) throw new Error('Gagal mengambil data ruangan')
    ruanganOptions.value = await response.json()
  } catch (error) {
    console.error('Gagal mengambil data ruangan:', error)
  }
}


const fetchLogData = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      nama: searchNama.value || '',
      ruangan: selectedRuangan.value || '',
      start_date: startDate.value || '',
      end_date: endDate.value || ''
    })

    const response = await authFetch(`http://localhost:8000/api/logdata?${params.toString()}`)
    if (!response.ok) throw new Error('Gagal mengambil data log')
    logData.value = await response.json()
    currentPage.value = 1
  } catch (error) {
    console.error(error)
    logData.value = []
  } finally {
    loading.value = false
  }
}

const resetSearch = async () => {
  searchNama.value = ''
  selectedRuangan.value = ''
  const today = new Date()
  endDate.value = today.toISOString().substr(0, 10)
  const start = new Date(today)
  start.setMonth(start.getMonth() - 1)
  startDate.value = start.toISOString().substr(0, 10)
  await fetchLogData()
}

function formatTanggal(tanggalStr) {
  const tanggal = new Date(tanggalStr)
  return tanggal.toLocaleDateString('id-ID')
}

const cetakExcel = async () => {
  if (logData.value.length === 0) {
    alert("Tidak ada data untuk diexport!");
    return;
  }

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Log Data Barang');

  // Judul
  worksheet.mergeCells(1, 1, 1, 9); // A1 sampai I1 (9 kolom)
  const titleCell = worksheet.getCell('A1');
  titleCell.value = 'LOG DATA BARANG';
  titleCell.font = { size: 14, bold: true };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

  // Header
  const header = ['No', 'Keterangan', 'Nama Barang', 'Ruangan', 'Awal', 'Masuk', 'Keluar', 'Total', 'Tanggal'];
  worksheet.addRow(header);
  const headerRow = worksheet.getRow(2);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFC000' }
  };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' };

  // Data
  logData.value.forEach((item, index) => {
    worksheet.addRow([
      index + 1,
      item.keterangan,
      `${item.barang} [${item.kode}]`,
      item.ruangan,
      item.awal,
      item.masuk,
      item.keluar,
      item.total,
      formatTanggal(item.tanggal)
    ]);
  });

  // Auto lebar kolom
  worksheet.columns.forEach(col => {
    let maxLength = 0;
    col.eachCell({ includeEmpty: true }, cell => {
      const cellLength = cell.value ? cell.value.toString().length : 10;
      if (cellLength > maxLength) {
        maxLength = cellLength;
      }
    });
    col.width = maxLength < 10 ? 10 : maxLength;
  });

  // Simpan file
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), 'Log_Data_Barang.xlsx');
};

onMounted(async() => {
  loading.value = true
  try{
  await fetchRuangan()
  await fetchLogData()
  }catch(err) {
    console.error(err)
  }finally{
    loading.value = false
  }
})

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
</script>




