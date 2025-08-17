<template>
  <div class="register-page">
    <form class="register-form" @submit.prevent="registerUser">
      <h2>Registrasi Akun</h2>

      <input v-model="form.username" placeholder="Username" />
      
      <input v-model="form.password" type="password" placeholder="Password" />
      <small
        v-if="form.password && form.password.length < 6"
        class="error"
      >Password harus 6 huruf</small>
      <small
        v-else-if="form.password"
        class="success"
      >Password aman</small>

      <input v-model="form.nama" placeholder="Nama Lengkap" />
      <input v-model="form.ttl" type="date" />
      <input v-model="form.alamat" placeholder="Alamat" />
      <input v-model="form.nohp" placeholder="No HP" />
      <input v-model="form.email" type="email" placeholder="Email" />

      <button type="submit">Konfirmasi</button>

      <p v-if="error" class="error-msg">{{ error }}</p>
      <p v-if="success" class="success-msg">{{ success }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const form = ref({
  username: '',
  password: '',
  nama: '',
  ttl: '',
  alamat: '',
  nohp: '',
  email: '',
})

const error = ref('')
const success = ref('')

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

const registerUser = async () => {
  error.value = ''
  success.value = ''

  try {
    const res = await authFetch('http://localhost:8000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value),
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'Gagal registrasi')
    }

    success.value = data.message
    form.value = {
      username: '',
      password: '',
      nama: '',
      ttl: '',
      alamat: '',
      nohp: '',
      email: '',
    }
  } catch (err) {
    error.value = err.message
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;500;600&display=swap');

.register-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  /* background: linear-gradient(to bottom right, #FFEDF3, #0ABAB5, #FFEDF3); */
  font-family: 'Poppins', sans-serif;
  padding: 20px;
}

.register-form {
  background: #fff;
  padding: 30px 25px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.register-form h2 {
  text-align: center;
  margin-bottom: 25px;
  color: #00E0FF;
}

.register-form input {
  width: 92.5%;
  padding: 12px 15px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 10px;
  font-size: 14px;
}

.register-form button {
  width: 100%;
  padding: 12px;
  background: #0ABAB5;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  cursor: pointer;
  transition: 0.3s ease;
}

.register-form button:hover {
  background: #089a96;
}

small {
  display: block;
  margin-top: -10px;
  margin-bottom: 10px;
  font-size: 12px;
}

.error {
  color: red;
}

.success {
  color: green;
}

.error-msg {
  color: red;
  text-align: center;
  margin-top: 10px;
}

.success-msg {
  color: green;
  text-align: center;
  margin-top: 10px;
}
</style>
