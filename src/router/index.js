import { createRouter, createWebHistory } from 'vue-router'
import Registrasi from '../views/Registrasi.vue'
import UserList from '../views/UserList.vue'
import Login from '../views/Login.vue'
import Stock from '../views/Stock/Stock.vue'
import AddBarang from '../views/AddBarang.vue'
import Home from '../views/Home/Home.vue'
import AddBarangIn from '../views/Penerimaan/Form/AddBarangIn.vue'
import Logdata from '../views/Logdata.vue'
import SendBarang from '../views/SendBarang.vue'
import Order from '../views/OrderBarang/Form/Order.vue'
import EditOrder from '../views/OrderBarang/Form/EditOrder.vue'
import KirimOrder from '../views/OrderBarang/Form/KirimOrder.vue'
import Konfirmasi from '../views/OrderBarang/Form/Konfirmasi.vue'
import Sell from '../views/Sell.vue'
import Penjualan from '../views/Penjualan.vue'
import OrderHome from '../views/OrderBarang/OrderHome.vue'
import PenerimaanHome from '../views/Penerimaan/PenerimaanHome.vue'

const routes = [
  { 
    path: '/', 
    redirect: '/login' 
  },
  {
    path: '/register',
    name: 'Register',
    component: Registrasi
  },
  {
    path: '/users',
    name: 'Users',
    component: UserList
  },
  {
    path: '/login',
    name: 'login',
    component: Login
  },
  {
    path: '/stock',
    name: 'stock',
    component: Stock
  },
  {
    path: '/tambahbarang',
    name: 'tambahbarang',
    component: AddBarang
  },
  {
    path: '/home',
    name: 'home',
    component: Home
  },
  {
    path: '/tambahbarangmasuk',
    name: 'tambahbarangmasuk',
    component: AddBarangIn
  },
  {
    path: '/logdt',
    name: 'logdt',
    component: Logdata
  },
  {
    path: '/kirimbarang',
    name: 'kirimbarang',
    component: SendBarang
  },
  {
    path: '/jualbarang',
    name: 'jual',
    component: Sell
  },
  {
    path: '/order',
    name: 'order',
    component: Order
  },
  {
    path: '/orders/edit/:id',
    name: 'EditOrder',
    component: EditOrder,
    props: true 
  },
  {
  path: '/orders/kirim/:id',
  name: 'KirimOrder',
  component: KirimOrder,
  props: true
  },
  {
    path: '/penjualan',
    name: 'penjualan',
    component: Penjualan
  },
  {
    path: '/orderhome',
    name: 'orderhome',
    component: OrderHome
  },
  {
    path: '/penerimaanhome',
    name: 'penerimaanhome',
    component: PenerimaanHome
  },
  {
  path: '/orders/konfirmasi/:id',
  name: 'Konfirmasi',
  component: Konfirmasi,
  props: true
  }



]

const router = createRouter({
  history: createWebHistory(),
  routes
})



export default router
