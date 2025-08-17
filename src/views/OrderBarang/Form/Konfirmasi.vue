<template>
  <div class="form-container">
    <h1>Konfirmasi Order</h1>

    <!-- Ruang Order -->
    <div class="form-group">
      <label>Ruang Order</label>
      <select v-model="form.ruang_tujuan" class="input-field" disabled>
        <option value="">-- Pilih Ruang Tujuan --</option>
        <option v-for="r in ruangTujuanList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
      </select>
    </div>

    <!-- Ruang Tujuan -->
    <div class="form-group">
      <label>Ruang Tujuan</label>
      <select v-model="form.ruang_order" class="input-field" disabled>
        <option value="">-- Pilih Ruang Order --</option>
        <option v-for="r in ruangOrderList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
      </select>
    </div>

    <!-- Tanggal -->
    <div class="form-group">
      <label>Tanggal</label>
      <input v-model="form.tanggal" type="date" class="input-field" disabled />
    </div>

    <!-- Karyawan -->
    <div class="form-group">
      <label>Pengorder</label>
      <select v-model="form.karyawan" class="input-field" disabled>
        <option value="">-- Pilih Karyawan --</option>
        <option v-for="k in karyawanList" :key="k.id" :value="k.id">{{ k.nama }}</option>
      </select>
    </div>
    
    <div class="form-group">
    <label>Pengirim</label>
    <input type="text" v-model="pengirimNama" class="input-field" disabled />
    </div>

    <!-- Tombol Kirim -->
    <button @click="konfirmasiOrder" :disabled="!listBarang.length">Konfirmasi Order</button>
  </div>

  <!-- Tabel Barang -->
  <div v-if="listBarang.length" class="table-container">
    <div class="table-wrapper">
      <h2 class="table-title">Daftar Barang</h2>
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
          <tr v-for="(b, index) in listBarang.filter(item => item.status === 1)" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ b.namabarang }}</td>
            <td>{{ b.kodebarang }}</td>
            <td>{{ b.satuan }}</td>
            <td>{{ b.stock }}</td>
            <td>{{ b.jumlah }}</td>
            <td>
              <button @click="editBarang(index)">Edit</button>
              <button @click="hapusBarang(index)" style="background: #e74c3c; color: white;">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Modal Edit Barang -->
  <div v-if="showModal" class="modal">
    <div class="modal-content">
      <h3>Edit Barang</h3>

      <!-- Barang -->
      <div class="form-group">
        <label>Nama Barang</label>
        <input v-model="barangForm.namabarang" disabled class="input-disabled" />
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
        <button @click="updateBarang">Update</button>
        <button @click="showModal = false" type="button" style="background: #e74c3c;">Tutup</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
// import '../css/Form.css'
import '../../../assets/Form.css'


const route = useRoute()
const router = useRouter()
const idOrder = route.params.id
const pengirimNama = ref('')
const ruangOrderList = ref([])
const ruangTujuanList = ref([])
const karyawanList = ref([])
const pengirimData = ref([])
const listBarang = ref([])
const deletedBarang = ref([])

const form = ref({
    id: idOrder,
  ruang_order: '',
  ruang_tujuan: '',
  tanggal: '',
  karyawan: '',
  pengirim: '', // Tambah field pengirim
  catatan: ''
})

// Modal edit
const showModal = ref(false)
const barangForm = ref({})
const editIndex = ref(null)


onMounted(async () => {
  ruangOrderList.value = await authFetch('http://localhost:8000/api/ruanganorder').then(r => r.json())
  ruangTujuanList.value = ruangOrderList.value

  karyawanList.value = await authFetch('http://localhost:8000/api/karyawanorder').then(r => r.json())

  const orderData = await authFetch(`http://localhost:8000/api/order/${idOrder}`).then(r => r.json())

form.value = {
  id: idOrder, // ✅ Tambahkan ini juga di onMounted
  ruang_order: orderData.ruang_order,
  ruang_tujuan: orderData.ruang_tujuan,
  tanggal: orderData.tanggal,
  karyawan: orderData.karyawan,
  pengirim: orderData.pengirim,
  catatan: orderData.catatan ?? ''
}

  const detailData = await authFetch(`http://localhost:8000/api/order/${idOrder}/detailEdit`).then(r => r.json())
  listBarang.value = detailData

  // ✅ Perbaikan di sini
  pengirimData.value = await authFetch(`http://localhost:8000/api/order/${idOrder}/pengirim`).then(r => r.json())
  pengirimNama.value = pengirimData.value.nama
  form.value.pengirim = pengirimData.value.id
})


const editBarang = (index) => {
  barangForm.value = { ...listBarang.value[index] }
  editIndex.value = index
  showModal.value = true
}

const updateBarang = () => {
  if (editIndex.value !== null) {
    listBarang.value[editIndex.value] = { ...barangForm.value }
    showModal.value = false
    editIndex.value = null
  }
}

const hapusBarang = (index) => {
  const deletedItem = listBarang.value[index]
  deletedItem.status = 0
  deletedBarang.value.push(deletedItem)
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
const konfirmasiOrder = async () => {
  const itemsToSend = listBarang.value
    .filter(item => item.status === 1)
    .map(item => ({
      idbarang: item.idbarang,
      idsatuan: item.idsatuan,
      stock: item.stock,
      jumlah: item.jumlah,
      kadaluarsa: item.kadaluarsa ?? null,
    }))

  const payload = {
    id: form.value.id, // ✅ WAJIB
    ruang_order: form.value.ruang_order,
    ruang_tujuan: form.value.ruang_tujuan,
    tanggal: form.value.tanggal,
    karyawan: form.value.karyawan,
    pengirim: form.value.pengirim,
    catatan: form.value.catatan,
    items: itemsToSend,
  }

  
  console.log("Payload yang dikirim:", JSON.stringify(payload, null, 2))

  try {
    const res = await authFetch(`http://localhost:8000/api/order/konfirmasi`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    if (res.ok) {
      alert('Order berhasil dikonfirmasi')
      router.push({ name: 'orderhome' })
    } else {
      const err = await res.json()
      console.error(err)
      alert('Gagal mengkonfirmasi order')
    }
  } catch (error) {
    console.error(error)
    alert('Terjadi kesalahan saat mengirim konfirmasi order')
  }
}


</script>

