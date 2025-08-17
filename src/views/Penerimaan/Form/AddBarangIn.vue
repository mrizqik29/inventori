<template>
  <div class="form-container">
    <h1>Tambah Barang Masuk</h1>

    <!-- Informasi Umum -->
    <div class="form-group-row">
      <div class="form-group flex-1">
        <label>Penerima</label>
        <select v-model="form.penerima_nama" class="input-field" @change="setPenerimaId">
          <option value="">Pilih Penerima</option>
          <option v-for="k in karyawanList" :key="k.id" :value="k.nama">
            {{ k.nama }}
          </option>
        </select>
      </div>

      <div class="form-group flex-1">
        <label>Distributor</label>
        <select v-model="form.distributor_nama" class="input-field" @change="setDistributorId">
          <option value="">Pilih Distributor</option>
          <option v-for="d in distributorList" :key="d.id" :value="d.nama">
            {{ d.nama }}
          </option>
        </select>
      </div>
    </div>

    <div class="form-group-row">
      <div class="form-group flex-1">
        <label>Struk Barang</label>
        <input v-model="form.strukbarang" type="text" class="input-field" />
      </div>

      <div class="form-group flex-1">
        <label>Tanggal Masuk</label>
        <input v-model="form.tanggal" type="date" class="input-field" />
      </div>
    </div>  

    <!-- Tombol Tambah Barang -->
    <button type="button" @click="showModal = true">+ Tambah Barang</button>

    <!-- Modal Tambah Barang -->
    <div v-if="showModal" class="modal">
      <div class="modal-content">
        <h3>{{ isEdit ? 'Edit Data' : 'Tambah Barang' }}</h3>

        <div class="form-group">
          <label>Nama Barang</label>
        <select v-model="barangForm.namabarang" class="input-field" @change="setBarangModal">
          <option value="">Pilih Barang</option>
          <option v-for="b in filteredBarangList" :key="b.id" :value="b.namabarang">
            {{ b.namabarang }}
          </option>
        </select>

          <datalist id="barangList">
            <option
              v-for="b in filteredBarangList"
              :key="b.id"
              :value="b.namabarang"
            />
          </datalist>
        </div>

        <div class="form-group">
          <label>Kode Barang</label>
          <input v-model="barangForm.kodebarang" disabled class="input-disabled" />
        </div>

        <div class="form-group">
          <label>Jenis Barang</label>
          <input v-model="barangForm.namajenis" disabled class="input-disabled" />
        </div>

        <div class="form-group">
          <label>Kadaluarsa</label>
          <input v-model="barangForm.kadaluarsa" type="date" />
        </div>

        <!-- Jumlah & Harga Satuan -->
        <div class="form-group-row">
          <div class="form-group flex-1">
            <label>Jumlah</label>
            <input v-model.number="barangForm.jumlah" type="number" />
          </div>

          <div class="form-group flex-1">
            <label>Harga Satuan</label>
            <input v-model.number="barangForm.harga" type="number" />
          </div>
        </div>

        <!-- Diskon & PPN -->
        <div class="form-group-row">
          <div class="form-group flex-1">
            <label>Diskon</label>
            <div style="display: flex; gap: 8px; align-items: center;">
              <input v-model.number="barangForm.diskon" type="number" min="0" style="flex: 1;" />
              <select v-model="barangForm.diskonTipe" style="flex: 0.5;">
                <option value="rupiah">Rp</option>
                <option value="persen">%</option>
              </select>
            </div>
          </div>

          <div class="form-group flex-1">
            <label>PPN (%)</label>
            <input v-model.number="barangForm.ppn" type="number" min="0" max="100" />
          </div>
        </div>

        <!-- Total -->
        <div class="form-group-row">
          <div class="form-group flex-1">
            <label>Total</label>
            <input v-model.number="barangForm.total" type="number" disabled class="input-disabled" />
          </div>
        </div>


        <div class="form-row" style="justify-content: flex-end; gap: 8px;">
                  <button @click="tambahBarangKeList">
                    {{ isEdit ? 'Update' : 'Simpan' }}
                  </button>
                  <button @click="showModal = false" type="button" style="background: #e74c3c;">Tutup</button>
                </div>
              </div>
            </div>
            <button 
          @click="simpanBarangMasuk" 
          :disabled="!listBarang.length"
          :style="!listBarang.length ? 'opacity: 0.5; cursor: not-allowed;' : ''"
        >
          Simpan
        </button>
          </div>

<div v-if="listBarang.length" class="table-container">
  <div class="table-wrapper">
    <h2 class="table-title">Daftar Barang Masuk</h2>
    <table class="custom-table">
      <thead>
        <tr>
          <th>Nama</th>
          <th>Kode</th>
          <th>Jenis</th>
          <th>Kadaluarsa</th>
          <th>Harga</th>
          <th>Jumlah</th>
          <th>Total</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(b, index) in listBarang" :key="index">
          <td>{{ b.namabarang }}</td>
          <td>{{ b.kodebarang }}</td>
          <td>{{ b.namajenis }}</td>
          <td>{{ b.kadaluarsa }}</td>
          <td>{{ formatRupiah(b.harga) }}</td>
          <td>{{ b.jumlah }}</td>
          <td style="font-weight: bold;">{{ formatRupiah(b.total) }}</td>
          <td>
            <button class="btn-edit" @click="editBarang(index)">Edit</button>
            <button class="btn-delete" @click="hapusBarang(index)">Hapus</button>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="6" style="text-align: right;">Total Keseluruhan:</td>
          <td>{{ formatRupiah(hitungTotalSemua()) }}</td>
        </tr>
      </tfoot>
    </table>
  </div>
</div>



</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
// import '../css/Form.css'
import '../../../assets/Form.css'

const route = useRoute()
const router = useRouter()
const showModal = ref(false)
const isEdit = ref(false)
const editIndex = ref(null)
const barangForm = ref({
  idbarang: '',
  namabarang: '',
  kodebarang: '',
  idjenisbarang: '',
  namajenis: '',
  kadaluarsa: '',
  harga: 0,
  diskon: 0,
  diskonTipe: 'persen',
  ppn: 0,
  jumlah: 0,
  total: 0
})

const today = new Date().toISOString().slice(0, 10)
const listBarang = ref([])
const form = ref({
  penerima: '',
  penerima_nama: '',
  distributor: '',
  distributor_nama: '',
  strukbarang: '',
  tanggal: today
})
const barangList = ref([])
const jenisList = ref([])
const karyawanList = ref([])
const distributorList = ref([])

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

const editBarang = (index) => {
  const data = listBarang.value[index]
  barangForm.value = { ...data }
  isEdit.value = true
  editIndex.value = index
  showModal.value = true
}

onMounted(async () => {
  barangList.value = await authFetch('http://localhost:8000/api/barang/masuk').then(res => res.json())
  jenisList.value = await authFetch('http://localhost:8000/api/jenisbarang').then(res => res.json())
  karyawanList.value = await authFetch('http://localhost:8000/api/karyawan').then(res => res.json())
  distributorList.value = await authFetch('http://localhost:8000/api/distributor').then(res => res.json())
})

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR'
  }).format(angka)
}

const setBarangModal = () => {
  const selected = barangList.value.find(b => b.namabarang === barangForm.value.namabarang)
  barangForm.value.idbarang = selected?.id || ''
  barangForm.value.kodebarang = selected?.kodebarang || ''
  barangForm.value.idjenisbarang = selected?.jenisbarang || ''

  const jenis = jenisList.value.find(j => j.id === selected?.jenisbarang)
  barangForm.value.namajenis = jenis?.namajenis || ''
}

const tambahBarangKeList = () => {
  const { idbarang, namabarang, harga, jumlah, total } = barangForm.value

  if (!idbarang || !namabarang || !jumlah || !harga) {
    alert("Mohon lengkapi data barang!")
    return
  }

  if (!isEdit.value) {
    const sudahAda = listBarang.value.some(item => item.idbarang === idbarang)
    if (sudahAda) {
      alert("Barang ini sudah ada di daftar, silakan edit jumlahnya saja.")
      return
    }
  }

  if (isEdit.value && editIndex.value !== null) {
    listBarang.value[editIndex.value] = { ...barangForm.value }
    showModal.value = false
  } else {
    listBarang.value.push({ ...barangForm.value })
    // Reset form modal setelah tambah
    barangForm.value = {
      idbarang: '',
      namabarang: '',
      kodebarang: '',
      idjenisbarang: '',
      namajenis: '',
      kadaluarsa: '',
      harga: 0,
      jumlah: 0,
      diskon: 0,
      diskonTipe: 'persen', // default selalu %
      ppn: 0,
      total: 0
    }
  }

  isEdit.value = false
  editIndex.value = null
}



const hapusBarang = (index) => {
  if (confirm("Yakin ingin menghapus barang ini?")) {
    listBarang.value.splice(index, 1)
  }
}



const setPenerimaId = () => {
  const selected = karyawanList.value.find(k => k.nama === form.value.penerima_nama)
  form.value.penerima = selected?.id || ''
}

const setDistributorId = () => {
  const selected = distributorList.value.find(d => d.nama === form.value.distributor_nama)
  form.value.distributor = selected?.id || ''
}

function formatDateTime(date) {
  const d = new Date(date)
  return d.toISOString().slice(0, 19).replace('T', ' ')
}

const Clear = () => {
  form.value = {
    penerima: '',
    penerima_nama: '',
    distributor: '',
    distributor_nama: '',
    strukbarang: '',
    tanggal: today // tetap default hari ini
  }
  listBarang.value = []
}

const simpanBarangMasuk = async () => {
  if (!listBarang.value.length) {
    alert("Tambahkan minimal satu barang terlebih dahulu!");
    return;
  }

  // Ubah listBarang agar ada field diskon (rupiah) dan persen
  const itemsPayload = listBarang.value.map(item => {
    let diskonNominal = 0;
    let persenValue = 0;

    if (item.diskonTipe === 'persen') {
      // Jika input persen → hitung nominal
      persenValue = item.diskon;
      diskonNominal = item.harga * (persenValue / 100);
    } else if (item.diskonTipe === 'rupiah') {
      // Jika input rupiah → hitung persen
      diskonNominal = item.diskon;
      persenValue = (diskonNominal / item.harga) * 100;
    }

    return {
      ...item,
      diskon: diskonNominal, // disimpan sebagai nominal
      persen: persenValue,   // disimpan sebagai persen
      diskonTipe: undefined  // tidak perlu dikirim kalau backend tidak butuh
    };
  });

  const payload = {
    ...form.value,
    items: itemsPayload,
    created_at: formatDateTime(new Date()),
    updated_at: formatDateTime(new Date())
  };

  const res = await authFetch('http://localhost:8000/api/barang/masuk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    const result = await res.json();
    alert(`Barang masuk berhasil! No Faktur: ${result.faktur}`);
    router.push({ name: 'penerimaanhome' });
    Clear();
  } else {
    const error = await res.text();
    alert('Gagal menyimpan: ' + error);
  }
};



const hitungTotalSemua = () => {
  return listBarang.value.reduce((sum, item) => {
    return sum + (item.total || 0)
  }, 0)
}

const filteredBarangList = computed(() => {
  const existingIds = listBarang.value.map(item => item.idbarang)
  return barangList.value.filter(b => !existingIds.includes(b.id))
})

watch(
  () => [barangForm.value.harga, barangForm.value.diskon, barangForm.value.diskonTipe, barangForm.value.ppn, barangForm.value.jumlah],
  () => {
    let hargaSetelahDiskon = barangForm.value.harga;

    if (barangForm.value.diskonTipe === 'rupiah') {
      // Diskon dalam Rupiah
      hargaSetelahDiskon -= (barangForm.value.diskon || 0);
    } else if (barangForm.value.diskonTipe === 'persen') {
      // Diskon dalam Persen
      hargaSetelahDiskon -= (barangForm.value.harga * ((barangForm.value.diskon || 0) / 100));
    }

    // PPN dihitung dari harga setelah diskon
    const ppnValue = hargaSetelahDiskon * ((barangForm.value.ppn || 0) / 100);

    barangForm.value.total = (hargaSetelahDiskon + ppnValue) * (barangForm.value.jumlah || 0);
  },
  { deep: true }
);


</script>

