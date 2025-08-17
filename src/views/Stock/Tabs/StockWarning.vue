<template>
  <div class="container">
    <LoadingPage v-if="loading"/>
    <div v-else>
      <h1 class="title">Stock Rendah</h1>

      <!-- Input Search -->
      <div class="search-container">
        <div class="search-row">
          <div class="filter-group">
            <label class="label">Nama Barang</label>
            <input v-model="searchNama" type="text" placeholder="Nama Barang" class="input-field" />
          </div>

          <div class="filter-group">
            <label class="label">Kode Barang</label>
            <input v-model="searchKode" type="text" placeholder="Kode Barang" class="input-field" />
          </div>

        <div class="filter-group">
          <label class="label">Jenis Barang</label>
          <select v-model="selectedJenis" class="input-field">
            <option value="">Semua Jenis</option>
            <option v-for="jenis in jenisBarangOptions" :key="jenis.id" :value="jenis.namajenis">
              {{ jenis.namajenis }}
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label class="label">Ruangan</label>
          <select v-model="selectedRuangan" class="input-field">
            <option value="">Semua Ruangan</option>
            <option v-for="ruang in [...new Set(originalBarang.map(b => b.ruangan))]" :key="ruang">
              {{ ruang }}
            </option>
          </select>
        </div>
        </div>

        <div class="search-row">
          <button class="button button-reset" @click="resetSearch">Reset</button>
          <button class="button button-search" @click="applySearch">Search</button>
          <button class="button button-export" @click="exportToExcel">Export Excel</button>
        </div>
      </div>

      <!-- Tabel -->
      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>Ruangan</th>
            <th>Nama Barang</th>
            <th>Kode Barang</th>
            <th>Jenis Barang</th>
            <th>Stok</th>
            <th>Average Pemakaian</th>
            <th>Stock Minimum</th>
          </tr>
        </thead>
        <tbody>
            <tr v-for="(item, index) in paginatedBarang" :key="item.idbarang + '-' + item.idruangan">
            <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td>{{ item.ruangan }}</td>
            <td>{{ item.namabarang }}</td>
            <td>{{ item.kodebarang }}</td>
            <td>{{ item.jenisbarang }}</td>
            <td>{{ item.jumlah }}</td>
            <td>{{ item.rataRataPemakaian }}</td>
            <td>{{ item.stockMinimum }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div style="margin-top:20px;text-align:center">
        <button class="button" :disabled="currentPage===1" @click="currentPage--">Sebelumnya</button>
        <span style="margin:0 10px;">Halaman {{ currentPage }} dari {{ totalPages }}</span>
        <button class="button" :disabled="currentPage===totalPages" @click="currentPage++">Berikutnya</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import '../../../assets/Tabel.css'
import { ref, computed, onMounted } from 'vue'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import LoadingPage from '../../../assets/Loading/LoadingPage.vue'

const currentPage = ref(1)
const itemsPerPage = 10
const barangList = ref([])
const originalBarang = ref([])
const searchNama = ref('')
const searchKode = ref('')
const selectedJenis = ref('')
const selectedRuangan = ref('')
const jenisBarangOptions = ref([])
const ruanganOptions = ref([])
const loading = ref(false)


// Fetch data dari backend
// Fetch data dari backend
const fetchBarangWarning = async () => {
  loading.value = true
  try {
    const res = await authFetch('http://localhost:8000/api/barangwarning')
    const data = await res.json()


    const result = data.map(item => {
      const rataRataPemakaian = Math.round(item.qty / 30) || 1
      const stockMinimum = 25
      return { 
        ...item, 
        rataRataPemakaian, 
        stockMinimum 
      }
    })

    const filtered = result
      .filter(item => item.jumlah <= item.stockMinimum)
      .sort((a, b) => a.jumlah - b.jumlah)

    barangList.value = filtered
    originalBarang.value = [...filtered]

  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const fetchJenisBarang = async () => {
  try {
    const response = await authFetch('http://localhost:8000/api/jenisbarang')
    jenisBarangOptions.value = await response.json()
  } catch (error) {
    console.error('Gagal mengambil jenis barang:', error)
  }
}

const fetchRuangan = async () => {
  try {
    const response = await authFetch('http://localhost:8000/api/ruangan')
    ruanganOptions.value = await response.json()
  } catch (error) {
    console.error('Gagal mengambil data ruangan:', error)
  }
}
// Fungsi search
const applySearch = () => {
  const filtered = [...originalBarang.value].filter(item => {
    const matchNama = searchNama.value
      ? item.namabarang.toLowerCase().includes(searchNama.value.toLowerCase())
      : true
    const matchKode = searchKode.value
      ? item.kodebarang.toLowerCase().includes(searchKode.value.toLowerCase())
      : true
    const matchJenis = selectedJenis.value
      ? item.jenisbarang === selectedJenis.value
      : true
    const matchRuangan = selectedRuangan.value
      ? item.ruangan === selectedRuangan.value
      : true

    return matchNama && matchKode && matchJenis && matchRuangan
  })

  barangList.value = filtered // array baru
  currentPage.value = 1 // selalu reset ke halaman 1
}

// Reset search
const resetSearch = () => {
  searchNama.value = ''
  searchKode.value = ''
  selectedJenis.value = ''
  selectedRuangan.value = ''
  barangList.value = [...originalBarang.value] // copy dari original
  currentPage.value = 1
}

// Pagination
const paginatedBarang = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return barangList.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(barangList.value.length / itemsPerPage)
})

// Export Excel
const exportToExcel = async () => {
  if (barangList.value.length === 0) {
    alert("Tidak ada data untuk diexport!");
    return;
  }

  const tanggalSekarang = new Date()
    .toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Stock Barang');

  // Judul
  worksheet.mergeCells(1, 1, 1, 8); // A1 sampai H1 (8 kolom)
  const titleCell = worksheet.getCell('A1');
  titleCell.value = `LAPORAN STOCK BARANG - ${tanggalSekarang}`;
  titleCell.font = { size: 14, bold: true };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

  // Header
  const header = [
    'No',
    'Ruangan',
    'Nama Barang',
    'Kode Barang',
    'Jenis Barang',
    'Stock',
    'Average Pemakaian',
    'Stock Minimum',
  ];
  worksheet.addRow(header).font = { bold: true };
  worksheet.getRow(2).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFC000' } // kuning
  };

  // Data
  barangList.value.forEach((item, index) => {
    worksheet.addRow([
      index + 1,
      item.ruangan,
      item.namabarang,
      item.kodebarang,
      item.jenisbarang,
      item.jumlah,
      item.rataRataPemakaian,
      item.stockMinimum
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
  saveAs(new Blob([buffer]), `Laporan_Stock_Barang_${tanggalSekarang}.xlsx`);
};

// Auth fetch
const authFetch = async (url, options={}) => {
  const token = localStorage.getItem("token")
  options.headers = { ...options.headers, Authorization:`Bearer ${token}`, "Content-Type":"application/json" }
  return fetch(url, options)
}

onMounted(async () => {
  loading.value = true
  await fetchJenisBarang()
  await fetchRuangan()
  await fetchBarangWarning()
  loading.value = false
})
</script>
