<template>
  <div class="form-container">
    <h1>Edit Order</h1>

    <!-- Ruang Order -->
    <div class="form-group">
      <label>Ruang Order</label>
            <select v-model="form.ruang_tujuan" class="input-field" @change="loadBarangByRuangTujuan">
        <option value="">-- Pilih Ruang Tujuan --</option>
        <option v-for="r in ruangTujuanList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
      </select>
    </div>

    <!-- Ruang Tujuan -->
    <div class="form-group">
      <label>Ruang Tujuan</label>
        <select v-model="form.ruang_order" class="input-field">
        <option value="">-- Pilih Ruang Order --</option>
        <option v-for="r in ruangOrderList" :key="r.id" :value="r.id">{{ r.ruangan }}</option>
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

    <!-- Modal Tambah/Edit Barang -->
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
            <option v-for="b in barangList.slice(0, 10)" :key="b.id" :value="b.namabarang">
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
    <button @click="updateOrder" :disabled="!listBarang.length">Simpan Perubahan</button>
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
import { useRoute, useRouter } from 'vue-router'
// import '../css/Form.css'
import '../../../assets/Form.css'


const route = useRoute()
const router = useRouter()

const idOrder = route.params.id

const showModal = ref(false)
const ruangOrderList = ref([])
const ruangTujuanList = ref([])
const karyawanList = ref([])
const barangList = ref([])
const listBarang = ref([])
const isEdit = ref(false)
const editIndex = ref(null)
const deletedBarang = ref([])
const form = ref({
  ruang_order: '',
  ruang_tujuan: '',
  tanggal: '',
  karyawan: '',
  catatan: ''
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

// Load data awal
onMounted(async () => {
  ruangOrderList.value = await authFetch('http://localhost:8000/api/ruanganorder').then(r => r.json())
  ruangTujuanList.value = ruangOrderList.value
  karyawanList.value = await authFetch('http://localhost:8000/api/karyawanorder').then(r => r.json())

  // Ambil header order
  const orderData = await authFetch(`http://localhost:8000/api/order/${idOrder}`).then(r => r.json())
  form.value = {
    ruang_order: orderData.ruang_order,
    ruang_tujuan: orderData.ruang_tujuan,
    tanggal: orderData.tanggal,
    karyawan: orderData.karyawan,
    catatan: orderData.catatan
  }

  // Ambil detail barang
  const detailData = await authFetch(`http://localhost:8000/api/order/${idOrder}/detailEdit`).then(r => r.json())
  listBarang.value = detailData
})

// Load barang berdasarkan ruang tujuan
const loadBarangByRuangTujuan = async () => {
  if (!form.value.ruang_order) {
    barangList.value = [];
    return;
  }

  // Ambil semua barang dari ruang tujuan
  let allBarang = await authFetch(
    `http://localhost:8000/api/barangorder-by-ruang/${form.value.ruang_order}`
  ).then(r => r.json());

  // Ambil id barang yang sudah ada di listBarang (status 1 artinya masih aktif)
  const existingIds = listBarang.value
    .filter(item => item.status === 1) // cuma yang masih aktif
    .map(item => item.idbarang);

  // Filter supaya barang yang sudah ada di daftar tidak muncul lagi di pilihan
  barangList.value = allBarang.filter(b => !existingIds.includes(b.idbarang));
};



// Pilih barang dari modal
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
    alert('Lengkapi data barang');
    return;
  }

  barangForm.value.status = 1; // default aktif

  if (isEdit.value) {
    listBarang.value[editIndex.value] = { ...barangForm.value };
  } else {
    listBarang.value.push({ ...barangForm.value });
  }

  barangForm.value = { idbarang: '', idsatuan: '', namabarang: '', kodebarang: '', satuan: '', stock: '', kadaluarsa: '', jumlah: 0, status: 1 };
  showModal.value = false;
  isEdit.value = false;
};


const editBarang = async (index) => {
  // Simpan ID barang yang sedang di-edit
  const editingId = listBarang.value[index].idbarang;

  // Load semua barang dari ruang tujuan
  let allBarang = await authFetch(
    `http://localhost:8000/api/barangorder-by-ruang/${form.value.ruang_tujuan}`
  ).then(r => r.json());

  // Ambil id barang yang sudah ada (kecuali barang yang lagi di-edit)
  const existingIds = listBarang.value
    .filter((item, i) => item.status === 1 && i !== index)
    .map(item => item.idbarang);

  // Filter
  barangList.value = allBarang.filter(b => !existingIds.includes(b.idbarang));

  // Isi form barang dengan data yang mau diedit
  barangForm.value = { ...listBarang.value[index] };

  isEdit.value = true;
  editIndex.value = index;
  showModal.value = true;
};

const openTambahBarangModal = async () => {
  await loadBarangByRuangTujuan(); // pastikan barangList terisi sesuai ruang tujuan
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


const hapusBarang = (index) => {
  const deletedItem = listBarang.value[index];

  // Set status 0 agar backend tahu barang ini dihapus
  deletedItem.status = 0;

  // Simpan ke daftar barang yang dihapus
  deletedBarang.value.push(deletedItem);

  // Hapus dari tampilan langsung
  listBarang.value.splice(index, 1);
};


const updateOrder = async () => {
  const payload = {
    ...form.value,
    items: [...listBarang.value, ...deletedBarang.value] // kirim semua
  };

  const res = await authFetch(`http://localhost:8000/api/order/${idOrder}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    alert('Order berhasil diperbarui');
    router.push({ name: 'orderhome' });
  } else {
    alert('Gagal memperbarui order');
  }
};

</script>
