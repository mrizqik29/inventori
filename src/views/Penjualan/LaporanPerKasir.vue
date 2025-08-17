<template>
  <div class="container">
    <h1 class="title">Laporan Penjualan</h1>
    <h1 class="title">Kasir</h1>
    <LoadingPage v-if="loading"/>
    <div v-else>
    <!-- Input Search -->
        <div class="search-container">
        <!-- Baris 1: Input & Select -->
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
            <label class="label">Kasir</label>
            <select v-model="selectedKasir" class="input-field">
                <option value="">Semua Kasir</option>
                <option v-for="kasir in kasirOptions" :key="kasir.id" :value="kasir.nama">
                {{ kasir.nama }}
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
            <button class="button button-search" @click="applySearch">Search</button>
            <button 
        class="button button-export" 
        @click="exportExcel" 
        :disabled="barangList.length === 0">
        Export Excel
        </button>
        </div>
        </div>
        <!-- Tabel -->
        <table>
        <thead>
            <tr>
            <th>No</th>
            <th>Tanggal</th>
            <th>Kasir</th>
            <th>Nama Barang</th>
            <th>Kode Barang</th>
            <th>Satuan</th>
            <th>Jenis Barang</th>
            <th>Harga</th>
            <th>Qty</th>
            <th>Total</th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="(item, index) in paginatedBarang" :key="`${item.kodebarang}-${item.karyawan}-${index}`">
            <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td>{{ formatTanggal(item.tanggal) }}</td>
            <td>{{ item.karyawan }}</td>
            <td>{{ item.namabarang }}</td>
            <td>{{ item.kodebarang }}</td>
            <td>{{ item.satuan }}</td>
            <td>{{ item.namajenis }}</td>
            <td>{{ formatRupiah(item.harga) }}</td>
            <td>{{ item.qty }}</td>
            <td>{{ formatRupiah(item.total) }}</td>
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
import { ref, computed, onMounted } from 'vue'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import '../../assets/Tabel.css'
import LoadingPage from '../../assets/Loading/LoadingPage.vue'

const currentPage = ref(1)
const itemsPerPage = 10
const barangList = ref([])
const originalBarang = ref([])


const searchNama = ref('')
const searchKode = ref('')
const selectedJenis = ref('')
const jenisBarangOptions = ref([])
const selectedKasir = ref('')
const kasirOptions = ref([])
const loading = ref(false)

// Tanggal default: 1 bulan sebelum hari ini - hari ini
const today = new Date()
const endDate = ref(today.toISOString().substr(0, 10))
const start = new Date(today)
start.setMonth(start.getMonth() - 1)
const startDate = ref(start.toISOString().substr(0, 10))

const fetchBarang = async () => {
    loading.value = true
    try {
    const response = await authFetch('http://localhost:8000/api/laporankasir')
    if (!response.ok) throw new Error('Gagal mengambil data')
    const data = await response.json()

    // Group & sum qty
    const grouped = Object.values(
      data.reduce((acc, item) => {
        const key = `${item.idbarang}-${item.harga}-${item.idkaryawan}`
        if (!acc[key]) {
          acc[key] = { ...item, qty: Number(item.qty) || 0 }
        } else {
          acc[key].qty += Number(item.qty) || 0
        }
        return acc
      }, {})
    ).map(item => ({
      ...item,
      total: item.harga * item.qty
    }))
    .sort((a, b) => b.qty - a.qty)

    originalBarang.value = grouped
    barangList.value = [...grouped]
  } catch (error) {
    console.error('Error:', error)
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

const fetchKasir = async () => {
  try {
    const response = await authFetch('http://localhost:8000/api/kasir')
    kasirOptions.value = await response.json()
  } catch (error) {
    console.error('Gagal mengambil data Kasir:', error)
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

const applySearch = () => {
  const filtered = originalBarang.value.filter(item => {
    const matchNama = searchNama.value
      ? item.namabarang?.toLowerCase().includes(searchNama.value.toLowerCase())
      : true
    const matchKode = searchKode.value
      ? item.kodebarang?.toLowerCase().includes(searchKode.value.toLowerCase())
      : true
    const matchJenis = selectedJenis.value
      ? item.namajenis === selectedJenis.value
      : true
    const matchKasir = selectedKasir.value
      ? item.karyawan === selectedKasir.value
      : true

    const matchTanggal = (() => {
      if (!item.tanggal) return false
      const tgl = new Date(item.tanggal)
      const start = new Date(startDate.value)
      const end = new Date(endDate.value)
      start.setHours(0,0,0,0)
      end.setHours(23,59,59,999)
      return tgl >= start && tgl <= end
    })()

    return matchNama && matchKode && matchJenis && matchKasir && matchTanggal
  })

  barangList.value = filtered
  currentPage.value = 1
}

const resetSearch = () => {
  searchNama.value = ''
  searchKode.value = ''
  selectedJenis.value = ''
  selectedKasir.value = ''
  const today = new Date()
  endDate.value = today.toISOString().substr(0, 10)
  const start = new Date(today)
  start.setMonth(start.getMonth() - 1)
  startDate.value = start.toISOString().substr(0, 10)
  barangList.value = [...originalBarang.value]
  currentPage.value = 1
}

const paginatedBarang = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return barangList.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(barangList.value.length / itemsPerPage)
})

const formatTanggal = (tanggal) => {
  if (!tanggal) return '-'
  const d = new Date(tanggal)
  return isNaN(d) ? tanggal : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(angka)
}

const exportExcel = async () => {
  if (barangList.value.length === 0) {
    alert("Tidak ada data untuk diexport!");
    return;
  }

  // Buat workbook & worksheet
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Penjualan');

  // Judul Laporan
  worksheet.mergeCells(1, 1, 1, 10); // merge dari kolom 1 ke 10
  const titleCell = worksheet.getCell('A1');
  titleCell.value = 'Laporan Penjualan PerKasir';
  titleCell.font = { size: 16, bold: true };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

  // Header
  const header = [
    'No',
    'Tanggal',
    'Kasir',
    'Nama Barang',
    'Kode Barang',
    'Satuan',
    'Jenis Barang',
    'Harga',
    'Qty',
    'Total'
  ];

  worksheet.addRow(header);
  worksheet.getRow(2).font = { bold: true };
  worksheet.getRow(2).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFC000' } // kuning
  };

  // Data
  barangList.value.forEach((item, idx) => {
    worksheet.addRow([
      idx + 1,
      formatTanggal(item.tanggal),
      item.karyawan,
      item.namabarang,
      item.kodebarang,
      item.satuan,
      item.namajenis,
      item.harga,
      item.qty,
      item.total
    ]);
  });

  // Auto width kolom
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

  // Export ke file
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), 'Laporan_Penjualan_PerKasir.xlsx');
};

onMounted(async () => {
    loading.value = true
  await fetchJenisBarang()
  await fetchKasir()
  await fetchBarang()
  loading.value = false
})
</script>