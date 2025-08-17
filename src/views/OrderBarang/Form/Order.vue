<template>
  <div class="form-container">
    <h1>Order Barang</h1>

    <!-- Ruang Order -->
    <div class="form-group">
      <label>Ruang Order</label>
      <select v-model="form.ruang_order" class="input-field">
        <option value="">-- Pilih Ruang Order --</option>
        <option v-for="r in ruangOrderList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
      </select>
    </div>

    <!-- Ruang Tujuan -->
    <div class="form-group">
      <label>Ruang Tujuan</label>
      <select v-model="form.ruang_tujuan" class="input-field" @change="loadBarangByRuangTujuan">
        <option value="">-- Pilih Ruang Tujuan --</option>
        <option v-for="r in ruangTujuanList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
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
<button type="button" @click="openTambahBarangModal" :disabled="isTambahBarangDisabled">
  + Tambah Barang
</button>


    <!-- Modal Tambah Barang -->
    <div v-if="showModal" class="modal">
      <div class="modal-content">
        <h3>{{ isEdit ? 'Edit Barang' : 'Tambah Barang' }}</h3>

        <!-- Barang -->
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
              {{ `Nama: ${b.namabarang} | Kode: ${b.kodebarang} | Stock: ${b.stock}` }}
            </option>
          </datalist>
        </div>

        <!-- Kode Barang -->
        <div class="form-group">
          <label>Kode Barang</label>
          <input v-model="barangForm.kodebarang" disabled class="input-disabled" />
        </div>

        <!-- Satuan -->
        <div class="form-group">
          <label>Satuan</label>
          <input v-model="barangForm.satuan" disabled class="input-disabled" />
        </div>

        <!-- Stock -->
        <div class="form-group">
          <label>Stock</label>
          <input v-model="barangForm.stock" disabled class="input-disabled" />
        </div>

        <!-- Kadaluarsa -->
        <div class="form-group">
          <label>Kadaluarsa</label>
          <input v-model="barangForm.kadaluarsa" type="date" class="input-field" />
        </div>

        <!-- Jumlah -->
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
    <button @click="simpanOrderBarang" :disabled="!listBarang.length">Simpan</button>
  </div>

  <!-- Tabel -->
  <div v-if="listBarang.length" class="table-container">
    <div class="table-wrapper">
      <h2 class="table-title">Daftar Barang yang Akan Diorder</h2>
      <table class="custom-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Nama Barang</th>
            <th>Kode</th>
            <th>Satuan</th>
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
            <td>{{ b.satuan }}</td>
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
import { useRouter } from 'vue-router'
// import './css/Form.css'
import '../../../assets/Form.css'


const showModal = ref(false)
const ruangOrderList = ref([])
const ruangTujuanList = ref([])
const karyawanList = ref([])
const barangList = ref([])
const listBarang = ref([])
const isEdit = ref(false)
const editIndex = ref(null)
const router = useRouter()

const form = ref({
  ruang_order: '',
  ruang_tujuan: '',
  tanggal: new Date().toISOString().split('T')[0],
  karyawan: '',
  catatan: ''
})

const isTambahBarangDisabled = computed(() => {
  return !form.value.ruang_order || !form.value.ruang_tujuan || !form.value.karyawan
})

const barangForm = ref({
  idbarang: '',
  idsatuan: '',
  namabarang: '',
  kodebarang: '',
  satuan: '',
  stock: '',
  kadaluarsa: '',
  jumlah: 0
})

const openTambahBarangModal = async () => {
  await loadBarangByRuangTujuan();

  // Filter barang supaya yang sudah ada di listBarang tidak muncul lagi
  const existingIds = listBarang.value.map(item => item.idbarang);
  barangList.value = barangList.value.filter(b => !existingIds.includes(b.idbarang));

  // Reset form barang
  barangForm.value = {
    idbarang: '',
    idsatuan: '',
    namabarang: '',
    kodebarang: '',
    satuan: '',
    stock: '',
    kadaluarsa: '',
    jumlah: 0
  };

  isEdit.value = false;
  editIndex.value = null;
  showModal.value = true;
};


onMounted(async () => {
  ruangOrderList.value = await authFetch('http://localhost:8000/api/ruanganorder').then(r => r.json())
  ruangTujuanList.value = ruangOrderList.value
  karyawanList.value = await authFetch('http://localhost:8000/api/karyawanorder').then(r => r.json())
})

const loadBarangByRuangTujuan = async () => {
  if (!form.value.ruang_tujuan) {
    barangList.value = []
    return
  }
  barangList.value = await authFetch(`http://localhost:8000/api/barangorder-by-ruang/${form.value.ruang_tujuan}`)
    .then(r => r.json())
}

const onBarangChange = () => {
  const b = barangList.value.find(item => item.namabarang === barangForm.value.namabarang)
  if (b) {
    barangForm.value.idbarang = b.idbarang
    barangForm.value.kodebarang = b.kodebarang
    barangForm.value.satuan = b.satuan
    barangForm.value.idsatuan = b.idsatuan
    barangForm.value.stock = b.stock
    barangForm.value.kadaluarsa = b.kadaluarsa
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
  barangForm.value = { idbarang: '', idsatuan: '', namabarang: '', kodebarang: '', satuan: '', stock: '', kadaluarsa: '', jumlah: 0 }
  showModal.value = false
  isEdit.value = false
}

const editBarang = async (index) => {
  await loadBarangByRuangTujuan();

  // Saat edit, filter hanya barang lain yang belum ada di list, tapi tetap sertakan barang yang sedang diedit
  const existingIds = listBarang.value
    .filter((_, i) => i !== index)
    .map(item => item.idbarang);

  barangList.value = barangList.value.filter(b => !existingIds.includes(b.idbarang));

  barangForm.value = { ...listBarang.value[index] };
  isEdit.value = true;
  editIndex.value = index;
  showModal.value = true;
};


const hapusBarang = (index) => {
  listBarang.value.splice(index, 1)
}

const simpanOrderBarang = async () => {
  const payload = { ...form.value, items: listBarang.value }
  const res = await authFetch('http://localhost:8000/api/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (res.ok) {
    const data = await res.json()
    alert(`Order berhasil disimpan. No Order: ${data.noorder}`)
    listBarang.value = []
    router.push('/orderhome')
  } else {
    alert('Gagal menyimpan order')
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
