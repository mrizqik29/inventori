<template>
  <div class="background">
    <!-- Logo -->
    <img ref="logo" :src="Logo" alt="Logo" class="logo-bg" />

    <!-- Login Container -->
    <div class="login-container" ref="loginContainer">
      <h1 ref="title">Ryizanova Inventory</h1>
      <h2 ref="subtitle">Login</h2>
      <form @submit.prevent="handleLogin">
        <div class="input-group">
          <label for="username">Username</label>
          <input
            type="text"
            id="username"
            v-model="form.username"
            placeholder="Enter your username"
          />
        </div>

        <div class="input-group">
          <label for="password">Password</label>
          <input
            type="password"
            id="password"
            v-model="form.password"
            placeholder="Enter your password"
          />
        </div>

        <div class="remember-me">
          <input type="checkbox" id="remember" v-model="rememberMe" />
          <label for="remember">Remember me</label>
        </div>

        <button type="submit">Login</button>

        <p v-if="error" style="color: red;">{{ error }}</p>

        <button type="button" @click="goToRegister">Registrasi</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import '../assets/Login.css'
import Logo from '../assets/logo.png'
import { playLoginAnimation } from '../assets/Animation/Login.js'

const router = useRouter()

// Form data
const form = reactive({ username: '', password: '' })
const rememberMe = ref(false)
const error = ref(null)

// Refs untuk animasi
const logo = ref(null)
const loginContainer = ref(null)
const title = ref(null)
const subtitle = ref(null)

// Ambil username yang disimpan (jika ada)
onMounted(() => {
  const savedUsername = localStorage.getItem('rememberedUsername')
  if (savedUsername) {
    form.username = savedUsername
    rememberMe.value = true
  }

  document.body.classList.add('login-page')

  // Panggil animasi ringan & smooth
  playLoginAnimation({ logo, title, subtitle, container: loginContainer })
})

onBeforeUnmount(() => document.body.classList.remove('login-page'))

// Login function
const handleLogin = async () => {
  error.value = null
  try {
    const response = await fetch('http://localhost:8000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(form)
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'Login gagal')

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))

    if (rememberMe.value) {
      localStorage.setItem('rememberedUsername', form.username)
    } else {
      localStorage.removeItem('rememberedUsername')
    }

    router.push('/home')
  } catch (err) {
    error.value = err.message
  }
}

const goToRegister = () => router.push('/register')
</script>
