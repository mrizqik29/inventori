<template>
  <div class="form-container">
    <h1>Penjualan</h1>

    <!-- Gudang / Ruang Pengirim -->
    <div class="form-group">
      <label>Ruangan</label>
      <select 
        v-model="form.id_ruangan" 
        class="input-field" 
        @change="loadBarangByRuangan"
        :disabled="isRuanganLocked"
      >
        <option value="">-- Pilih Ruangan --</option>
        <option v-for="r in ruangList" :key="r.id" :value="r.id">
          {{ r.ruangan }}
        </option>
      </select>
    </div>
    <div class="form-group" style="margin-top: 10px; position: relative; height: 40px;">
      <button 
        type="button" 
        @click="resetForm"
        style="position: absolute; right: 0; 
        top: 0; font-size: 12px; width: 60px; 
        border-radius: 4px; background: #da0303b9; color: white; 
        border: none; cursor: pointer; text-align: center;"
      >
        Reset
      </button>
    </div>
        <!-- Pelanggan -->
    <div class="form-group">
      <label>Pelanggan</label>
      <input v-model="form.pelanggan" type="text" placeholder="Nama pelanggan" class="input-field" />
    </div>

    <!-- Tanggal -->
    <div class="form-group">
      <label>Tanggal</label>
      <input v-model="form.tanggal" type="date" class="input-field" />
    </div>

    <!-- Karyawan -->
    <div class="form-group">
      <label>Kasir</label>
      <select v-model="form.id_karyawan" class="input-field">
        <option value="">-- Pilih Kasir --</option>
        <option v-for="k in karyawanList" :key="k.id" :value="k.id">{{ k.nama }}</option>
      </select>
    </div>

    <!-- Metode Pembayaran -->
    <div class="form-group">
      <label>Metode Pembayaran</label>
      <select v-model="form.id_metode" class="input-field">
        <option v-for="m in metodeList" :key="m.id" :value="m.id">
          {{ m.namametode }}
        </option>
      </select>
    </div>

    <!-- Catatan -->
    <div class="form-group">
      <label>Catatan</label>
      <textarea v-model="form.catatan" class="input-field" placeholder="Catatan tambahan..."></textarea>
    </div>

    <!-- Tombol Tambah Barang -->
    <button 
      type="button" 
      @click="showModal = true" 
      :disabled="isTambahBarangDisabled"
    >
      + Tambah Barang
    </button>

    <!-- Modal Tambah Barang -->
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
              v-for="b in filteredBarangList.slice(0, 10)" 
              :key="b.id" 
              :value="b.namabarang"
            >
              {{ `Kode: ${b.kodebarang} | Stock: ${b.jumlah}` }}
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

        <div class="form-group">
          <label>Harga Jual</label>
          <input v-model.number="barangForm.harga" type="number" class="input-field" />
        </div>

        <div class="form-group">
          <label>Diskon</label>
          <div style="display: flex; gap: 8px;">
            <input 
              v-model.number="barangForm.diskon" 
              type="number" 
              class="input-field" 
              :placeholder="barangForm.diskonType === 'percent' ? '%' : 'Rp'"
            />
            <select v-model="barangForm.diskonType" class="input-field" style="width: 80px;">
              <option value="percent">%</option>
              <option value="nominal">Rp</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Subtotal</label>
          <input 
            :value="hitungSubtotal()" 
            disabled 
            class="input-disabled" 
          />
        </div>

        <div class="form-row" style="justify-content: flex-end; gap: 8px;">
          <button @click="tambahBarangKeList">{{ isEdit ? 'Update' : 'Simpan' }}</button>
          <button @click="showModal = false" type="button" style="background: #e74c3c;">Tutup</button>
        </div>
      </div>
    </div>
    <!-- Simpan -->
    <button @click="simpanPenjualan" :disabled="!listBarang.length">Simpan</button>
  </div>

      <!-- Tabel Barang -->
    <div v-if="listBarang.length" class="table-container">
      <div class="table-wrapper">
      <h2 class="table-title">Daftar Barang Terjual</h2>
      <table class="custom-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Nama Barang</th>
            <th>Kode</th>
            <th>Stock</th>
            <th>Jumlah</th>
            <th>Harga</th>
            <th>Diskon</th>
            <th>Subtotal</th>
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
            <td>{{ formatRupiah(b.harga) }}</td>
            <td>{{ formatRupiah(b.diskon || 0) }}</td>
            <td>{{ formatRupiah(b.subtotal) }}</td>
            <td>
              <button @click="editBarang(index)">Edit</button>
              <button @click="hapusBarang(index)">Hapus</button>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <td colspan="8" style="text-align: right;">Total Keseluruhan:</td>
            <h3>{{ formatRupiah(totalHarga) }}</h3>
        </tfoot>
      </table>

      </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import '../assets/Form.css'

const showModal = ref(false)
const ruangList = ref([])
const karyawanList = ref([])
const metodeList = ref([])
const barangList = ref([])
const listBarang = ref([])
const isEdit = ref(false)
const editIndex = ref(null)
const isRuanganLocked = ref(false)

const form = ref({
  id_ruangan: '',
  tanggal: new Date().toISOString().split('T')[0],
  id_karyawan: '',
  pelanggan: '',
  id_metode: 1, // default metode pembayaran
  catatan: ''
})

const isTambahBarangDisabled = computed(() => {
  return !form.value.id_ruangan || !form.value.id_karyawan
})

const barangForm = ref({
  idbarang: '',
  namabarang: '',
  kodebarang: '',
  stock: '',
  kadaluarsa: '',
  jumlah: 0,
  harga: 0,
  diskon: 0,
  diskonType: 'percent' // defaultnya persen
})

onMounted(async () => {
  ruangList.value = await authFetch('http://localhost:8000/api/ruangan').then(r => r.json());
  karyawanList.value = await authFetch('http://localhost:8000/api/kasir').then(r => r.json());
  metodeList.value = await authFetch('http://localhost:8000/api/metodebayar').then(r => r.json());

  // Set default id_metode ke 1
  form.id_metode = 1;
});

const filteredBarangList = computed(() => {
  // Ambil semua idbarang yang sudah ada di listBarang
  const selectedIds = listBarang.value.map(b => b.idbarang)
  // Filter barangList agar tidak menampilkan barang yang sudah dipilih
  return barangList.value.filter(b => !selectedIds.includes(b.id))
})

const loadBarangByRuangan = async () => {
  if (form.value.id_ruangan) {
    isRuanganLocked.value = true // kunci dropdown setelah dipilih
  }
  if (!form.value.id_ruangan) {
    barangList.value = []
    return
  }
  const res = await authFetch(`http://localhost:8000/api/barang-by-ruang/${form.value.id_ruangan}`)
  barangList.value = await res.json()
}

const onBarangChange = async () => {
  const b = barangList.value.find(item => item.namabarang === barangForm.value.namabarang)
  if (b) {
    barangForm.value.idbarang = b.id
    barangForm.value.kodebarang = b.kodebarang
    barangForm.value.namabarang = b.namabarang

    if (form.value.id_ruangan) {
      const res = await authFetch(`http://localhost:8000/api/stock-barang?barang=${b.id}&ruangan=${form.value.id_ruangan}`)
      const data = await res.json()
      
      barangForm.value.stock = data?.stock ?? 0
      barangForm.value.kadaluarsa = data?.kadaluarsa ?? ''
      barangForm.value.harga = data?.harga_jual ?? 0 // <-- auto isi harga jual di modal
    } else {
      barangForm.value.stock = b.jumlah
      barangForm.value.harga = b.harga_jual ?? 0 // fallback kalau ambil dari list barang langsung
    }
  } else {
    barangForm.value = { idbarang: '', namabarang: '', kodebarang: '', stock: '', kadaluarsa: '', jumlah: 0, harga: 0, diskon: 0 }
  }
}

const tambahBarangKeList = () => {
  if (!barangForm.value.idbarang || !barangForm.value.jumlah) {
    alert('Lengkapi data barang')
    return
  }

  // Hitung diskon nominal (kalau persen dikonversi)
  let diskonNominal = barangForm.value.diskonType === 'percent'
    ? (barangForm.value.jumlah * barangForm.value.harga) * (barangForm.value.diskon / 100)
    : barangForm.value.diskon || 0

  const subtotal = (barangForm.value.jumlah * barangForm.value.harga) - diskonNominal

  // Simpan ke list, tapi diskon yang disimpan sudah dalam rupiah
  const item = { 
    ...barangForm.value, 
    diskon: diskonNominal, // sudah jadi angka rupiah
    subtotal,
    diskonType: barangForm.value.diskonType // tetap simpan untuk edit
  }

  if (isEdit.value) {
    listBarang.value[editIndex.value] = item
  } else {
    listBarang.value.push(item)
  }

  // Reset form modal
  barangForm.value = { idbarang: '', namabarang: '', kodebarang: '', jumlah: 0, harga: 0, diskon: 0, diskonType: 'percent' }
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

const simpanPenjualan = async () => {
    if (!confirm("Apakah Anda sudah yakin ingin menyimpan ?")) {
    return; // batal simpan kalau user pilih Cancel
  }
  const payload = { ...form.value, items: listBarang.value }
  const res = await authFetch('http://localhost:8000/api/penjualan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (res.ok) {
    alert('Penjualan berhasil disimpan')
    listBarang.value = []
  } else {
    alert('Gagal menyimpan penjualan')
  }
}

const hitungSubtotal = () => {
  let total = barangForm.value.jumlah * barangForm.value.harga
  if (barangForm.value.diskonType === 'percent') {
    total -= total * (barangForm.value.diskon / 100)
  } else {
    total -= barangForm.value.diskon || 0
  }
  return total
}

const resetForm = () => {
  if (!confirm("Apakah anda yakin untuk menghapus form?")) {
    return // batal reset
  }

const isTambahBarangDisabled = computed(() => {
  return !form.value.id_ruangan || !form.value.id_karyawan || !form.value.pelanggan
})


  const tanggalLama = form.value.tanggal
  const metodeLama = form.value.id_metode

  form.value = {
    id_ruangan: '',
    tanggal: tanggalLama,  // tidak direset
    id_karyawan: '',
    pelanggan: '',
    id_metode: metodeLama,  // tidak direset
    catatan: ''
  }

  listBarang.value = []
  barangList.value = []
  isRuanganLocked.value = false // buka lagi dropdown ruangan
}

const totalHarga = computed(() => listBarang.value.reduce((sum, b) => sum + b.subtotal, 0))

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(angka)
}
</script>
