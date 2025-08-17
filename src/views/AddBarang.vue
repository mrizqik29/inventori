<template>
  <div class="form-container">
    <!-- Tabs -->
    <div class="tabs-container">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </div>
    </div>

    <!-- Content -->
    <div class="tab-content space-y-4">
      <!-- ==================== BARANG ==================== -->
      <div v-if="activeTab === 'barang'" class="space-y-2">
        <h1 class="text-xl font-semibold mb-4">Barang</h1>

        <label>Nama Barang</label>
        <input v-model="formBarang.namabarang" type="text" class="input-field" />

        <label>Kode Barang</label>
        <input v-model="formBarang.kodebarang" type="text" class="input-field" />

        <label>Jenis Barang</label>
        <select v-model="formBarang.jenisbarang" class="input-field">
          <option value="" disabled>Pilih Jenis</option>
          <option v-for="j in jenisOptions" :key="j.id" :value="j.id">{{ j.namajenis }}</option>
        </select>

        <label>Satuan</label>
        <select v-model="formBarang.satuan" class="input-field">
          <option value="" disabled>Pilih Satuan</option>
          <option v-for="s in satuanOptions" :key="s.id" :value="s.id">{{ s.satuan }}</option>
        </select>

        <button @click="handleConfirmBarang" class="btn-primary">Simpan</button>
      </div>

      <!-- ==================== JENIS BARANG ==================== -->
      <div v-if="activeTab === 'jenis'" class="space-y-2">
        <h1 class="text-xl font-semibold mb-4">Jenis Barang</h1>
        <label>Nama Jenis</label>
        <input v-model="formJenis.namajenis" type="text" class="input-field" />
        <button @click="saveJenis" class="btn-primary">Simpan</button>
      </div>

      <!-- ==================== SATUAN ==================== -->
      <div v-if="activeTab === 'satuan'" class="space-y-2">
        <h1 class="text-xl font-semibold mb-4">Satuan</h1>
        <label>Nama Satuan</label>
        <input v-model="formSatuan.satuan" type="text" class="input-field" />
        <button @click="saveSatuan" class="btn-primary">Simpan</button>
      </div>

      <!-- ==================== RUANGAN ==================== -->
      <div v-if="activeTab === 'ruangan'" class="space-y-2">
        <h1 class="text-xl font-semibold mb-4">Ruangan</h1>
        <label>Nama Ruangan</label>
        <input v-model="formRuangan.ruangan" type="text" class="input-field" />

        <label>Departemen</label>
        <select v-model="formRuangan.departemen" class="input-field">
          <option value="" disabled>Pilih Departemen</option>
          <option v-for="d in departemenOptions" :key="d.id" :value="d.id">{{ d.departemen }}</option>
        </select>

        <button @click="saveRuangan" class="btn-primary">Simpan</button>
      </div>

      <!-- ==================== DEPARTEMEN ==================== -->
      <div v-if="activeTab === 'departemen'" class="space-y-2">
        <h1 class="text-xl font-semibold mb-4">Departemen</h1>
        <label>Nama Departemen</label>
        <input v-model="formDepartemen.namadepartemen" type="text" class="input-field" />
        <button @click="saveDepartemen" class="btn-primary">Simpan</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import '../assets/Form.css'

const router = useRouter()

const tabs = [
  { key: 'barang', label: 'Barang' },
  { key: 'jenis', label: 'Jenis Barang' },
  { key: 'satuan', label: 'Satuan' }, // <-- Tambah Tab Satuan
  { key: 'ruangan', label: 'Ruangan' },
  { key: 'departemen', label: 'Departemen' }
]
const activeTab = ref('barang')

const formBarang = ref({
  namabarang: '',
  kodebarang: '',
  jenisbarang: '',
  satuan: '' // <-- Tambah field satuan
})
const jenisOptions = ref([])
const satuanOptions = ref([]) // <-- List satuan untuk dropdown

const formJenis = ref({ namajenis: '' })
const formSatuan = ref({ satuan: '' }) // <-- Form Satuan

const formRuangan = ref({ ruangan: '', departemen: '' })
const departemenOptions = ref([])
const formDepartemen = ref({ namadepartemen: '' })

onMounted(async () => {
  jenisOptions.value = await authFetch('http://localhost:8000/api/jenisbarang').then(r => r.json())
  satuanOptions.value = await authFetch('http://localhost:8000/api/satuan').then(r => r.json()) // <-- Ambil list satuan
  departemenOptions.value = await authFetch('http://localhost:8000/api/departemen').then(r => r.json())
})

// ==================== SIMPAN BARANG ====================
async function handleConfirmBarang() {
  if (confirm('Apakah Anda yakin ingin menyimpan barang ini?')) {
    const res = await authFetch('http://localhost:8000/api/barang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formBarang.value)
    })
    if (res.ok) {
      alert('Barang berhasil disimpan')
      router.push('/home')
    }
  }
}

// ==================== SIMPAN JENIS ====================
async function saveJenis() {
  const res = await authFetch('http://localhost:8000/api/jenisbarang', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formJenis.value)
  })
  if (res.ok) {
    alert('Jenis Barang berhasil disimpan')
    formJenis.value.namajenis = ''
    jenisOptions.value = await authFetch('http://localhost:8000/api/jenisbarang').then(r => r.json())
  }
}

// ==================== SIMPAN SATUAN ====================
async function saveSatuan() {
  const res = await authFetch('http://localhost:8000/api/satuan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formSatuan.value)
  })
  if (res.ok) {
    alert('Satuan berhasil disimpan')
    formSatuan.value.satuan = ''
    satuanOptions.value = await authFetch('http://localhost:8000/api/satuan').then(r => r.json()) // Refresh list
  }
}

// ==================== SIMPAN RUANGAN ====================
async function saveRuangan() {
  const res = await authFetch('http://localhost:8000/api/ruangan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formRuangan.value)
  })
  if (res.ok) {
    alert('Ruangan berhasil disimpan')
    formRuangan.value = { ruangan: '', departemen: '' }
  }
}

// ==================== SIMPAN DEPARTEMEN ====================
async function saveDepartemen() {
  const res = await authFetch('http://localhost:8000/api/departemen', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formDepartemen.value)
  })
  if (res.ok) {
    alert('Departemen berhasil disimpan')
    formDepartemen.value.namadepartemen = ''
    departemenOptions.value = await authFetch('http://localhost:8000/api/departemen').then(r => r.json())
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
</script>


<style scoped>
.tabs-container {
  display: flex;
  background: #002833;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 12px 0;
  color: #ffffffb3;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: bold;
  border-bottom: 3px solid transparent;
}

.tab-item:hover {
  background: #004c5c;
}

.tab-item.active {
  background: #00E0FF;
  color: white;
  border-bottom: 3px solid #00bcd4;
}

.tab-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>

