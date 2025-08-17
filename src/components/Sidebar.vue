<template>
  <div :class="['sidebar', { 'collapsed': !isOpen }]">
    <!-- Tombol toggle -->
    <button @click="$emit('toggle')" class="toggle-btn">
      <Menu :size="28" />
    </button>

    <!-- Menu navigasi -->
    <nav>
      <RouterLink to="/home" :class="{ active: route.path === '/home' }">
        <Home class="icon" :size="20" />
        <span v-if="isOpen" class="text">Home</span>
      </RouterLink>

      <RouterLink to="/tambahbarang" :class="{ active: route.path === '/tambahbarang' }">
        <PlusCircle class="icon" :size="20" />
        <span v-if="isOpen" class="text">Tambah Data</span>
      </RouterLink>

      <!-- Dropdown Data -->
      <div class="dropdown-container">
        <button class="dropdown-toggle" @click="toggleDropdown('data')">
          <Database class="icon" :size="20" />
          <span v-if="isOpen" class="text">Data</span>
          <span v-if="isOpen" class="dropdown-arrow" :class="{ open: openDropdown === 'data' }">⌵</span>
        </button>
        <transition name="dropdown">
          <div v-show="openDropdown === 'data'" class="dropdown-menu">
            <RouterLink to="/penjualan" class="dropdown-item" :class="{ active: route.path === '/penjualan' }">
              <span v-if="isOpen" class="text">Penjualan Barang</span>
            </RouterLink>
            <RouterLink to="/stock" class="dropdown-item" :class="{ active: route.path === '/barang' }">
              <span v-if="isOpen" class="text">Stock Barang</span>
            </RouterLink>
            <RouterLink to="/logdt" class="dropdown-item" :class="{ active: route.path === '/logdt' }">
              <span v-if="isOpen" class="text">Log Data</span>
            </RouterLink>
          </div>
        </transition>
      </div>

      <!-- Dropdown Transaksi -->
      <div class="dropdown-container">
        <button class="dropdown-toggle" @click="toggleDropdown('transaksi')">
          <ArrowRightLeft class="icon" :size="20" />
          <span v-if="isOpen" class="text">Transaksi</span>
          <span v-if="isOpen" class="dropdown-arrow" :class="{ open: openDropdown === 'transaksi' }">⌵</span>
        </button>
        <transition name="dropdown">
          <div v-show="openDropdown === 'transaksi'" class="dropdown-menu">
            <RouterLink to="/kirimbarang" class="dropdown-item" :class="{ active: route.path === '/kirimbarang' }">
              <span v-if="isOpen" class="text">Kirim Barang</span>
            </RouterLink>
            <RouterLink to="/penerimaanhome" class="dropdown-item" :class="{ active: route.path === '/penerimaanhome' }">
              <span v-if="isOpen" class="text">Penerimaan Barang</span>
            </RouterLink>
            <RouterLink to="/jualbarang" class="dropdown-item" :class="{ active: route.path === '/jualbarang' }">
              <span v-if="isOpen" class="text">Jual Barang</span>
            </RouterLink>
            <RouterLink to="/orderhome" class="dropdown-item" :class="{ active: route.path === '/orderhome' }">
              <span v-if="isOpen" class="text">Order Barang</span>
            </RouterLink>
          </div>
        </transition>
      </div>

      <!-- Menu lain -->
      <RouterLink to="/register" :class="{ active: route.path === '/register' }">
        <UserPlus class="icon" :size="20" />
        <span v-if="isOpen" class="text">Registrasi</span>
      </RouterLink>

      <button @click="logout">
        <LogOut class="icon" :size="20" />
        <span v-if="isOpen" class="text">Logout</span>
      </button>
    </nav>

    <!-- Logo di bawah -->
    <div class="logo-container">
      <img :src="Logo" alt="Logo" class="logo-img" :class="{ collapsed: !isOpen }" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Home, LogOut, Menu, PlusCircle, Database, ArrowRightLeft, UserPlus } from 'lucide-vue-next'
import Logo from '../assets/logo.png'

defineProps({ isOpen: Boolean })

const route = useRoute()
const router = useRouter()
const openDropdown = ref(null)

const toggleDropdown = (name) => {
  openDropdown.value = openDropdown.value === name ? null : name
}

const logout = async () => {
  try {
    await fetch('http://localhost:8000/api/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
  } catch (err) {
    console.warn('Gagal logout di server:', err);
  } finally {
    localStorage.removeItem('token');
    router.push('/login');
  }
};

</script>

<style scoped>
.sidebar {
  width: 220px;
  height: 100vh;
  padding: 20px 10px;
  transition: width 0.3s ease;
  position: fixed;
  left: 0;
  top: 0;
  font-family: 'Poppins', sans-serif;
  background: #003b4d;
  box-shadow: 4px 4px 3px 0 #1f26875e;
  color: white;
  overflow-x: hidden;

  /* Flex column untuk dorong logo ke bawah */
  display: flex;
  flex-direction: column;
}

.sidebar.collapsed {
  width: 60px;
}

.toggle-btn {
  background: none;
  border: none;
  color: #ffffff;
  margin-bottom: 20px;
  cursor: pointer;
}

nav {
  display: flex;
  flex-direction: column;
  flex-grow: 1; /* Isi ruang atas, dorong logo ke bawah */
}

nav a,
nav button {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
  color: #ffffff;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  font-size: 16px;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background 0.2s ease;
}

nav a:hover,
nav button:hover {
  background-color: #025f6d;
}

nav a.active {
  background-color: #0594a7;
  font-weight: bold;
}

.icon {
  font-size: 20px;
}

.text {
  white-space: nowrap;
}

.toggle-btn {
  font-size: 28px;
  padding: 10px;
  background: none;
  border: none;
  cursor: pointer;
  color: white;
  transition: transform 0.2s;
}

.toggle-btn:hover {
  transform: scale(1.1);
}

.dropdown-container {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dropdown-toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.dropdown-toggle:hover {
  background-color: #025f6d;
}

.dropdown-arrow {
  margin-left: auto;
  transition: transform 0.3s ease;
}

.dropdown-arrow.open {
  transform: rotate(180deg);
}

.dropdown-menu {
  padding-left: 32px;
  overflow: hidden;
}

.dropdown-item {
  display: block;
  padding: 6px 12px;
  margin: 4px 0;
  color: white;
  text-decoration: none;
  font-size: 14px;
  border-radius: 6px;
  transition: background 0.2s ease;
}

.dropdown-item:hover {
  background-color: #0594a7;
}

.dropdown-item.active {
  background-color: #0594a7;
  font-weight: bold;
}

/* Transition animasi dropdown */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.3s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  max-height: 0;
}
.dropdown-enter-to,
.dropdown-leave-from {
  opacity: 1;
  max-height: 100px;
}

/* Logo di bawah */
.logo-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: auto; /* tetap dorong ke bawah */
  padding-top: 10px;
  padding-bottom: 35px; /* kasih jarak dari bawah */
}

.logo-img {
  max-width: 100px;
  height: auto;
  transition: max-width 0.3s ease;
}

.logo-img.collapsed {
  max-width: 40px;
}
</style>
