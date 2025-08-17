<template>
  <div>
    <h2>Daftar User</h2>
    <ul>
      <li v-for="user in users" :key="user.id">
        {{ user.username }} - Status: {{ user.status ? 'Aktif' : 'Nonaktif' }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
// import '../css/UserList.css'
import '../assets/UserList.css'


const users = ref([])

onMounted(async () => {
  try {
    const res = await authFetch('http://localhost:8000/api/user-m')
    if (!res.ok) throw new Error('Gagal mengambil data dari API')
    const data = await res.json()
    users.value = data
  } catch (error) {
    console.error('authFetch error:', error)
  }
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
</script>
