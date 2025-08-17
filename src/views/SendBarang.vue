<template>
  <div class="form-container">
    <h1>Kirim Barang</h1>

    <!-- Ruang Pengirim -->
    <div class="form-group">
      <label>Ruang Pengirim</label>
      <select v-model="form.ruang_pengirim" class="input-field" @change="loadBarangByRuangPengirim">
        <option value="">-- Pilih Ruang Pengirim --</option>
        <option v-for="r in ruangPengirimList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
      </select>
    </div>

    <!-- Ruang Penerima -->
    <div class="form-group">
      <label>Ruang Penerima</label>
      <select v-model="form.ruang_penerima" class="input-field">
        <option value="">-- Pilih Ruang Penerima --</option>
        <option v-for="r in ruangPenerimaList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
      </select>
    </div>

    <!-- Tanggal -->
    <div class="form-group">
      <label>Tanggal</label>
      <input v-model="form.tanggal" type="date" class="input-field" />
    </div>

    <!-- Karyawan -->
    <div class="form-group">
      <label>Karyawan</label>
      <select v-model="form.karyawan" class="input-field">
        <option value="">-- Pilih Karyawan --</option>
        <option v-for="k in karyawanList" :key="k.id" :value="k.id">{{ k.nama }}</option>
      </select>
    </div>

    <!-- Tombol Tambah Barang -->
    <button type="button" @click="showModal = true" :disabled="isTambahBarangDisabled">+ Tambah Barang</button>

    <!-- Modal -->
    <div v-if="showModal" class="modal">
      <div class="modal-content">
        <h3>{{ isEdit ? 'Edit Barang' : 'Tambah Barang' }}</h3>
      <div class="form-group">
        <label>Barang</label>
        <input 
          v-model="barangForm.namabarang"
          list="barangList"
          class="input-field"
          @change="onBarangChange"
          placeholder="Pilih barang..."
        />
        <datalist id="barangList">
          <option 
            v-for="b in barangList.slice(0, 10)" 
            :key="b.id" 
            :value="b.namabarang"
          >
            {{ `Nama: ${b.namabarang} | Kode: ${b.kodebarang} | Stock: ${b.jumlah}` }}
          </option>
        </datalist>
      </div>

        <div class="form-group">
          <label>Kode Barang</label>
          <input v-model="barangForm.kodebarang" disabled class="input-disabled" />
        </div>

        <div class="form-group">
          <label>Stock</label>
          <input v-model="barangForm.stock" disabled class="input-disabled" />
        </div>

        <div class="form-group">
          <label>Kadaluarsa</label>
          <input v-model="barangForm.kadaluarsa" type="date" class="input-field" />
        </div>

        <div class="form-group">
          <label>Jumlah</label>
          <input v-model.number="barangForm.jumlah" type="number" class="input-field" />
        </div>

        <div class="form-row" style="justify-content: flex-end; gap: 8px;">
          <button @click="tambahBarangKeList">{{ isEdit ? 'Update' : 'Simpan' }}</button>
          <button @click="showModal = false" type="button" style="background: #e74c3c;">Tutup</button>
        </div>
      </div>
    </div>

    <!-- Simpan -->
    <button @click="simpanKirimBarang" :disabled="!listBarang.length">Simpan</button>
  </div>

  <!-- Tabel -->
  <div v-if="listBarang.length" class="table-container">
    <div class="table-wrapper">
      <h2 class="table-title">Daftar Barang yang Akan Dikirim</h2>
      <table class="custom-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Nama Barang</th>
            <th>Kode</th>
             <th>Stock</th>
            <th>Jumlah</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(b, index) in listBarang" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ b.namabarang }}</td>
            <td>{{ b.kodebarang }}</td>
             <td>{{ b.stock }}</td>
            <td>{{ b.jumlah }}</td>
            <td>
              <button class="btn-edit" @click="editBarang(index)">Edit</button>
              <button class="btn-delete" @click="hapusBarang(index)">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted, computed } from 'vue'
// import './css/Form.css'
import '../assets/Form.css'

const showModal = ref(false)
const ruangList = ref([])
const karyawanList = ref([])
const barangList = ref([])
const listBarang = ref([])
const isEdit = ref(false)
const editIndex = ref(null)
const ruangPengirimList = ref([])
const ruangPenerimaList = ref([])

const form = ref({
  ruang_pengirim: '',
  ruang_penerima: '',
  tanggal: new Date().toISOString().split('T')[0],
  karyawan: ''
})

const isTambahBarangDisabled = computed(() => {
  return !form.value.ruang_pengirim || !form.value.ruang_penerima || !form.value.karyawan
})

const barangForm = ref({
  idbarang: '',
  namabarang: '',
  kodebarang: '',
  stock: '',
  kadaluarsa: '',
  jumlah: 0
})

onMounted(async () => {
  const data = await authFetch('http://localhost:8000/api/ruangkirim').then(r => r.json())

  ruangList.value = data
  ruangPengirimList.value = ruangList.value.filter(r => r.departemen_id === 1)
  ruangPenerimaList.value = ruangList.value.filter(r => r.departemen_id === 2)

  karyawanList.value = await authFetch('http://localhost:8000/api/karyawan').then(r => r.json())
})


const onBarangChange = async () => {
  const b = barangList.value.find(
    item => item.namabarang === barangForm.value.namabarang
  )
  if (b) {
    barangForm.value.idbarang = b.id
    barangForm.value.kodebarang = b.kodebarang
    barangForm.value.namabarang = b.namabarang

    // Ambil stock sesuai ruang pengirim (jika dipilih)
    if (form.value.ruang_pengirim) {
      const res = await authFetch(`http://localhost:8000/api/stock-barang?barang=${b.id}&ruangan=${form.value.ruang_pengirim}`)
      const data = await res.json()
      barangForm.value.stock = data?.stock ?? 0
      barangForm.value.kadaluarsa = data?.kadaluarsa ?? ''
    } else {
      barangForm.value.stock = b.jumlah // fallback jika ruang pengirim belum dipilih
    }
  } else {
    barangForm.value = { idbarang: '', namabarang: '', kodebarang: '', stock: '', kadaluarsa: '', jumlah: 0 }
  }
}

const tambahBarangKeList = () => {
  if (!barangForm.value.idbarang || !barangForm.value.jumlah) {
    alert('Lengkapi data barang')
    return
  }
  if (isEdit.value) {
    listBarang.value[editIndex.value] = { ...barangForm.value }
  } else {
    listBarang.value.push({ ...barangForm.value })
  }
  barangForm.value = { idbarang: '', namabarang: '', kodebarang: '', jumlah: 0 }
  showModal.value = false
  isEdit.value = false
}

const editBarang = (index) => {
  barangForm.value = { ...listBarang.value[index] }
  isEdit.value = true
  editIndex.value = index
  showModal.value = true
}
const hapusBarang = (index) => {
  listBarang.value.splice(index, 1)
}

const simpanKirimBarang = async () => {
  const payload = { ...form.value, items: listBarang.value }
  const res = await authFetch('http://localhost:8000/api/kirim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (res.ok) {
    alert('Barang berhasil dikirim')
    listBarang.value = []
  } else {
    alert('Gagal mengirim barang')
  }
}

const loadBarangByRuangPengirim = async () => {
  if (!form.value.ruang_pengirim) {
    barangList.value = []
    return
  }
  
  // API ini perlu kamu buat di backend supaya filter by ruangan & stok > 0
  const res = await authFetch(`http://localhost:8000/api/barang-by-ruang/${form.value.ruang_pengirim}`)
  barangList.value = await res.json()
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
