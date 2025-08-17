<template>
  <div class="container">
    <h1 class="title">List Order</h1>
    <LoadingPage v-if="loading"/>
    <div v-else>
    <!-- Form Filter -->
    <div class="search-container">
      <!-- Baris 1: Input & Select -->
      <div class="search-row">

        <div class="filter-group">
          <label class="label">No Order</label>
          <input
            v-model="searchNoOrder"
            type="text"
            placeholder="Cari No Struk"
            class="input-field"
          />
        </div>

        <div class="filter-group">
          <label class="label">Ruangan Kirim</label>
          <select v-model="searchRuangKirim" class="input-field">
            <option value="">Semua Ruangan</option>
            <option
              v-for="ruang in ruanganList"
              :key="ruang.id"
              :value="ruang.ruangan"
            >
              {{ ruang.ruangan }}
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label class="label">Ruangan Terima</label>
          <select v-model="searchRuangTerima" class="input-field">
            <option value="">Semua Ruangan</option>
            <option
              v-for="ruang in ruanganList"
              :key="ruang.id"
              :value="ruang.ruangan"
            >
              {{ ruang.ruangan }}
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label class="label">Status</label>
          <select v-model="searchStatus" class="input-field">
            <option value="">Semua Status</option>
            <option
              v-for="status in statusList"
              :key="status.value"
              :value="status.value"
            >
              {{ status.text }}
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label class="label">Tanggal</label>
          <input v-model="searchTanggal" type="date" class="input-field" />
        </div>
      </div>

      <!-- Baris 2: Tombol -->
      <div class="search-row">
        <button class="button button-reset" @click="resetSearch">Reset</button>
        <button class="button button-search" @click="fetchOrders">Search</button>
          <button class="button button-add" @click="router.push('/order')">
            Order Barang
          </button>
      </div>
    </div>

    <!-- Tabel -->
    <div>
      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>No Order</th>
            <th>Tanggal</th>
            <th>Ruang Kirim</th>
            <th>Ruang Terima</th>
            <th>Pengorder</th>
            <th>Catatan</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in paginatedOrderList"
            :key="item.id"
            style="cursor: pointer"
          >
            <td @click="openDetailModal(item.id)">
              {{ (currentPage - 1) * itemsPerPage + index + 1 }}
            </td>
            <td @click="openDetailModal(item.id)">{{ item.noorder }}</td>
            <td @click="openDetailModal(item.id)">
              {{ formatTanggal(item.tanggal) }}
            </td>
            <td @click="openDetailModal(item.id)">{{ item.ruangkirim }}</td>
            <td @click="openDetailModal(item.id)">{{ item.ruangterima }}</td>
            <td @click="openDetailModal(item.id)">{{ item.pengorder }}</td>
            <td @click="openDetailModal(item.id)">{{ item.catatan }}</td>
            <td @click="openDetailModal(item.id)">{{ item.status_text }}</td>
            <td>
              <div v-if="item.status !== 4" class="dropdown">
                <button
                  class="dropdown-btn"
                  @click.stop="showDropdown($event, item.id)"
                >
                  ⋮
                </button>
              </div>

              <teleport to="body">
                <div
                  v-if="activeDropdown === item.id"
                  class="dropdown-content"
                  :style="{
                    top: dropdownPos.top + 'px',
                    left: dropdownPos.left + 'px'
                  }"
                >
                  <template v-if="item.status === 1">
                    <a @click.prevent="editData(item.id)">Edit</a>
                  </template>
                  <template v-else-if="item.status === 2">
                    <a @click.prevent="konfirmasiData(item.id)">Konfirmasi</a>
                  </template>
                </div>
              </teleport>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div style="margin-top: 20px; text-align: center">
      <button
        class="button"
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        Sebelumnya
      </button>
      <span style="margin: 0 10px">
        Halaman {{ currentPage }} dari {{ totalPages }}
      </span>
      <button
        class="button"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        Berikutnya
      </button>
    </div>

    <p
      style="font-style: italic; margin-top: 25px; color: #faff08; font-size: 14px"
    >
      Note: Klik data untuk melihat detail
    </p>

    <!-- Modal Detail -->
    <div v-if="showDetailModal" class="modal">
      <div class="modal-content" style="width: 90%; max-width: 800px">
        <h2>Detail Barang</h2>
        <table style="margin-top: 1rem">
          <thead>
            <tr>
              <th>No</th>
              <th>Barang</th>
              <th>Satuan</th>
              <th>Stok</th>
              <th>Jumlah</th>
              <th>Kadaluarsa</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(detail, index) in detailList" :key="detail.id">
              <td>{{ index + 1 }}</td>
              <td>{{ detail.barang }}</td>
              <td>{{ detail.satuan }}</td>
              <td>{{ detail.stock }}</td>
              <td>{{ detail.jumlah }}</td>
              <td>{{ formatKadaluarsa(detail.kadaluarsa) }}</td>
            </tr>
          </tbody>
        </table>
        <div class="modal-actions" style="margin-top: 20px">
          <button class="button-close" @click="showDetailModal = false">
            Tutup
          </button>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import "../../../assets/Tabel.css";
import LoadingPage from "../../../assets/Loading/LoadingPage.vue";

const loading = ref(false)
const router = useRouter();
const orderList = ref([]);
const ruanganList = ref([]);
const showDetailModal = ref(false);
const detailList = ref([]);
const currentPage = ref(1);
const itemsPerPage = 5;

// Dropdown control
const activeDropdown = ref(null);
const dropdownPos = ref({ top: 0, left: 0 });

const showDropdown = (event, id) => {
  const rect = event.currentTarget.getBoundingClientRect();
  dropdownPos.value = {
    top: rect.bottom + window.scrollY,
    left: rect.left + window.scrollX,
  };
  activeDropdown.value = activeDropdown.value === id ? null : id;
};

const handleClickOutside = () => {
  activeDropdown.value = null;
};

document.addEventListener("click", handleClickOutside);
onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
});

// Filter state
const searchRuangKirim = ref("");
const searchRuangTerima = ref("");
const today = new Date();
const searchTanggal = ref(today.toISOString().substr(0, 10));
const searchStatus = ref("");
const searchNoOrder = ref("");

// Status list
const statusList = ref([
  { value: 1, text: "Pending" },
  { value: 2, text: "Dikirim" },
  { value: 4, text: "Selesai" },
]);

// Reset filter
const resetSearch = () => {
  searchNoOrder.value = "";
  searchRuangKirim.value = "";
  searchRuangTerima.value = "";
  searchTanggal.value = today.toISOString().substr(0, 10);
  searchStatus.value = "";
  currentPage.value = 1;
};

// Filtered & paginated data
const filteredOrderList = computed(() => {
  return orderList.value.filter((o) => {
    const matchKirim = searchRuangKirim.value
      ? o.ruangkirim === searchRuangKirim.value
      : true;
    const matchTerima = searchRuangTerima.value
      ? o.ruangterima === searchRuangTerima.value
      : true;
    const matchTanggal = searchTanggal.value
      ? o.tanggal.startsWith(searchTanggal.value)
      : true;
    const matchStatus = searchStatus.value
      ? o.status == searchStatus.value
      : true;
    const matchNoOrder = searchNoOrder.value
      ? o.noorder.toLowerCase().includes(searchNoOrder.value.toLowerCase())
      : true;

    return matchKirim && matchTerima && matchTanggal && matchStatus && matchNoOrder;
  });
});

const paginatedOrderList = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return filteredOrderList.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => {
  return Math.ceil(filteredOrderList.value.length / itemsPerPage) || 1;
});

// Helper function fetch dengan token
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

// Fetch data order
const fetchOrders = async () => {
  loading.value = true
  try {
    const res = await authFetch("http://localhost:8000/api/order");
    if (!res.ok) throw new Error("Gagal mengambil data order");
    orderList.value = await res.json();
  } catch (err) {
    console.error(err);
  }finally {
    loading.value = false
  }
};

// Fetch data ruangan
const fetchRuangan = async () => {
  try {
    const res = await authFetch("http://localhost:8000/api/ruangan");
    if (!res.ok) throw new Error("Gagal mengambil data ruangan");
    ruanganList.value = await res.json();
  } catch (err) {
    console.error(err);
  }
};

// Modal detail order
const openDetailModal = async (orderId) => {
  try {
    const res = await authFetch(`http://localhost:8000/api/order/${orderId}/detail`);
    if (!res.ok) throw new Error("Gagal ambil detail");
    detailList.value = await res.json();
    showDetailModal.value = true;
  } catch (err) {
    console.error(err);
  }
};

// Navigation actions
const editData = (id) => {
  router.push({ name: "EditOrder", params: { id } });
};
const konfirmasiData = (id) => {
  router.push({ name: "Konfirmasi", params: { id } });
};

// Format tanggal
function formatTanggal(tanggalStr) {
  const tanggal = new Date(tanggalStr);
  return tanggal.toLocaleDateString("id-ID");
}
function formatKadaluarsa(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// Lifecycle
onMounted(() => {
  fetchOrders();
  fetchRuangan();
});
</script>

