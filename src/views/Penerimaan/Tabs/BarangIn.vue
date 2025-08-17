<template>
  <div class="container">
    <h1 class="title">Penerimaan Barang</h1>
    <LoadingPage v-if="loading"/>
    <div v-else>
    <!-- Filter -->
    <div class="search-container">
      <div class="search-row">
        <div class="filter-group">
          <label class="label">Faktur</label>
          <input v-model="searchFaktur" placeholder="Cari Faktur" class="input-field" />
        </div>

        <div class="filter-group">
          <label class="label">Struk Penerimaan</label>
          <input v-model="searchStruk" placeholder="Cari Struk Penerimaan" class="input-field" />
        </div>

        <div class="filter-group">
          <label class="label">Distributor</label>
          <input v-model="searchDistributor" placeholder="Cari Distributor" class="input-field" />
        </div>

        <div class="filter-group">
          <label class="label">Tanggal</label>
          <input type="date" v-model="searchTanggal" class="input-field" />
        </div>
      </div>

      <div class="search-row">
        <button class="button button-reset" @click="resetSearch">Reset</button>
          <button class="button button-add" @click="router.push('/tambahbarangmasuk')">
            Tambah Penerimaan
          </button>
      </div>
    </div>

    <!-- Tabel -->
    <div>
      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>Faktur</th>
            <th>Struk Penerimaan</th>
            <th>Penerima</th>
            <th>Distributor</th>
            <th>Jumlah Barang</th>
            <th>Total</th>
            <th>Tanggal</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in paginatedBarangMasukList"
            :key="item.id"
            style="cursor: pointer"
          >
            <td @click="openDetailModal(item.id)">{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
            <td @click="openDetailModal(item.id)">{{ item.faktur }}</td>
            <td @click="openDetailModal(item.id)">{{ item.strukbarang }}</td>
            <td @click="openDetailModal(item.id)">{{ item.penerima }}</td>
            <td @click="openDetailModal(item.id)">{{ item.distributor }}</td>
            <td @click="openDetailModal(item.id)">{{ item.jumlah }}</td>
            <td @click="openDetailModal(item.id)">{{ formatRupiah(item.total) }}</td>
            <td @click="openDetailModal(item.id)">{{ formatTanggal(item.tanggal) }}</td>
            <td>
              <div class="dropdown">
                <button class="dropdown-btn" @click.stop="showDropdown($event, item.id)">⋮</button>
              </div>

              <!-- Dropdown via Teleport -->
              <teleport to="body">
                <div
                  v-if="activeDropdown === item.id"
                  class="dropdown-content"
                  :style="{ top: dropdownPos.top + 'px', left: dropdownPos.left + 'px' }"
                >
                  <a @click.prevent="cetakData(item.id)">Cetak</a>
                  <a @click.prevent="hapusData(item.id)">Hapus</a>
                </div>
              </teleport>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div style="margin-top: 20px; text-align: center;">
      <button class="button" :disabled="currentPage === 1" @click="currentPage--">Sebelumnya</button>
      <span style="margin: 0 10px;">Halaman {{ currentPage }} dari {{ totalPages }}</span>
      <button class="button" :disabled="currentPage === totalPages" @click="currentPage++">Berikutnya</button>
    </div>

    <p style="font-style: italic; margin-top: 25px; color: #FAFF08; font-size: 14px;">
      Note: Untuk melihat detail barang, silahkan klik data yang diinginkan
    </p>

    <!-- Modal Detail -->
    <div v-if="showDetailModal" class="modal">
      <div class="modal-content" style="width: 90%; max-width: 800px;">
        <h2>Detail Barang Masuk</h2>
        <table style="margin-top: 1rem;">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Barang</th>
              <th>Kode Barang</th>
              <th>Harga</th>
              <th>Jumlah</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(detail, index) in detailList" :key="detail.id">
              <td>{{ index + 1 }}</td>
              <td>{{ detail.namabarang }}</td>
              <td>{{ detail.kodebarang }}</td>
              <td>{{ formatRupiah(detail.harga) }}</td>
              <td>{{ detail.jumlah }}</td>
              <td>{{ formatRupiah(detail.total) }}</td>
            </tr>
          </tbody>
        </table>
        <div class="modal-actions" style="margin-top: 20px;">
          <div class="button-container">
            <button class="button-close" @click="showDetailModal = false">Tutup</button>
          </div>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'
import LoadingPage from '../../../assets/Loading/LoadingPage.vue'
import '../../../assets/Tabel.css'
import { useRouter } from "vue-router";

const router = useRouter();
const barangMasukList = ref([])
const showDetailModal = ref(false)
const detailList = ref([])
const searchStruk = ref('')
const searchFaktur = ref('')
const searchDistributor = ref('')
const today = new Date().toISOString().substr(0, 10)
const searchTanggal = ref(today)
const loading = ref(false)

const currentPage = ref(1)
const itemsPerPage = 5
const activeDropdown = ref(null)
const dropdownPos = ref({ top: 0, left: 0 })

const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  options.headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const res = await fetch(url, options);

  // Jika token kadaluarsa / tidak valid
  if (res.status === 401) {
    localStorage.removeItem("token");
    router.push("/login"); // redirect ke login
  }

  return res;
};

const showDropdown = (event, id) => {
  const rect = event.currentTarget.getBoundingClientRect()
  dropdownPos.value = {
    top: rect.bottom + window.scrollY,
    left: rect.left + window.scrollX
  }
  activeDropdown.value = activeDropdown.value === id ? null : id
}

const handleClickOutside = () => {
  activeDropdown.value = null
}
document.addEventListener('click', handleClickOutside)
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})

function formatTanggal(tanggalStr) {
  const tanggal = new Date(tanggalStr)
  return tanggal.toLocaleDateString('id-ID')
}

const filteredBarangMasukList = computed(() => {
  return barangMasukList.value.filter((item) => {
    const itemDate = new Date(item.tanggal).toISOString().substr(0, 10)
    return (
      item.strukbarang.toLowerCase().includes(searchStruk.value.toLowerCase()) &&
      item.faktur.toLowerCase().includes(searchFaktur.value.toLowerCase()) &&
      item.distributor.toLowerCase().includes(searchDistributor.value.toLowerCase()) &&
      itemDate === searchTanggal.value
    )
  })
})

const paginatedBarangMasukList = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredBarangMasukList.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(filteredBarangMasukList.value.length / itemsPerPage)
})

const openDetailModal = async (barangMasukId) => {
  try {
    const response = await authFetch(`http://localhost:8000/api/barangmasuk/${barangMasukId}/detail`)
    if (!response.ok) throw new Error('Gagal mengambil data detail')
    const data = await response.json()
    detailList.value = data
    showDetailModal.value = true
  } catch (error) {
    console.error('Gagal ambil detail barang masuk:', error)
  }
}

const fetchBarangMasuk = async () => {
  loading.value = true
  try {
    const response = await authFetch('http://localhost:8000/api/barangmasuk')
    if (!response.ok) throw new Error('Gagal mengambil data barang masuk')
    barangMasukList.value = await response.json()
  } catch (error) {
    console.error('Gagal ambil data:', error)
  }
}

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR'
  }).format(angka)
}

const resetSearch = () => {
  searchFaktur.value = ''
  searchStruk.value = ''
  searchDistributor.value = ''
  searchTanggal.value = today
}

const cetakData = (id) => {
  window.open(`http://localhost:8000/api/barangmasuk/${id}/cetak`, '_blank')
}

const hapusData = async (id) => {
  if (!confirm('Yakin ingin menghapus data ini?')) return
  try {
    const response = await authFetch(`http://localhost:8000/api/barangmasuk/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Gagal hapus data')
    alert('Data berhasil dihapus')
    await fetchBarangMasuk()
  } catch (err) {
    console.error('Gagal hapus:', err)
    alert('Terjadi kesalahan saat menghapus data.')
  }
}

onMounted(async() => {
  loading.value = true
  try{
  await fetchBarangMasuk()
  }catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
  
})
</script>

<style scoped>
.dropdown-btn {
  background-color: #3498db;
  color: white;
  /* padding: 8px 12px; */
  border: none;
  cursor: pointer;
  border-radius: 6px;
  font-size: 14px;
}

.dropdown-btn:hover {
  background-color: #2980b9;
}

.dropdown-content {
  position: absolute;
  background: white;
  min-width: 140px;
  border-radius: 6px;
  box-shadow: 0px 4px 8px rgba(0,0,0,0.2);
  z-index: 99999;
}

.dropdown-content a {
  display: block;
  padding: 10px;
  color: #333;
  text-decoration: none;
}

.dropdown-content a:hover {
  background-color: #f1f1f1;
}
</style>
