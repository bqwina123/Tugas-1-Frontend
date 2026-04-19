<template>
  <div class="app-container">
    <div v-if="view === 'landing'" class="landing-page">
      <div class="hero-section">
        <div class="logo-wrapper">
          <img src="https://cdn-icons-png.flaticon.com/512/3389/3389081.png" alt="Logo" class="main-logo">
          <h1 class="brand-title">SiPerpus</h1>
        </div>
        <h2 class="sub-title">Sistem Informasi Perpustakaan Digital</h2>
        <p class="description">
          Kelola koleksi buku, anggota, dan peminjaman dalam satu platform modern berbasis Vue.js 3.
        </p>

        <div class="cta-buttons-container">
          <button @click="view = 'katalog'" class="btn-primary">Jelajahi Katalog</button>
          
          <div v-if="userAktif" class="active-user-group">
            <button class="btn-secondary active-acc">
              <span class="user-icon">👤</span> {{ userAktif.nama }}
            </button>
            <button @click="logout" class="btn-logout">Logout</button>
          </div>
          <button v-else @click="openAuthModal" class="btn-secondary">Masuk / Daftar</button>
        </div>

        <div v-if="daftarAkun.length > 0" class="profile-history-section">
          <p class="history-label">Riwayat Akun Tersimpan</p>
          <div class="profile-scroll">
            <div v-for="user in daftarAkun" :key="user.id" class="profile-card-wrapper">
              <div class="profile-card-mini" @click="pilihAkun(user)">
                <div class="avatar-mini">👤</div>
                <div class="info-mini">
                  <span class="name-mini">{{ user.nama }}</span>
                  <span class="email-mini">{{ user.email }}</span>
                </div>
              </div>
              <button @click="hapusAkun(user.id)" class="btn-delete-account" title="Hapus Akun">×</button>
            </div>
          </div>
        </div>

        <div class="stats-container">
          <div class="stats-grid">
            <div class="stat-card blue" @click="goKatalog('all')">
              <img src="https://cdn-icons-png.flaticon.com/512/2232/2232688.png" width="40">
              <span class="stat-value">{{ simData.totalBuku }}</span>
              <span class="stat-label">Total Buku</span>
            </div>
            <div class="stat-card green" @click="goKatalog('all')">
              <img src="https://cdn-icons-png.flaticon.com/512/1534/1534938.png" width="40">
              <span class="stat-value">{{ daftarAkun.length }}</span>
              <span class="stat-label">Anggota Terdaftar</span>
            </div>
            <div class="stat-card orange" @click="goKatalog('dipinjam')">
              <div class="accent-top"></div>
              <span class="stat-value huge">{{ simData.sedangDipinjam }}</span>
              <span class="stat-label">Buku Sedang Dipinjam</span>
            </div>
            <div class="stat-card purple" @click="goKatalog('tersedia')">
              <div class="auto-calc-badge">AUTO-CALC</div>
              <span class="stat-value huge">{{ simData.totalBuku - simData.sedangDipinjam }}</span>
              <span class="stat-label">Buku Siap Pinjam</span>
            </div>
          </div>

          <div class="simulation-panel">
            <div class="panel-card">
              <h3 class="panel-title">Panel Simulasi Data</h3>
              <p class="panel-subtitle">UBAH ANGKA & LIHAT PERUBAHANNYA</p>

              <div class="control-group">
                <label>UPDATE TOTAL KOLEKSI</label>
                <div class="counter-box">
                  <button @click="simData.totalBuku--" class="count-btn">-</button>
                  <div class="count-display">{{ simData.totalBuku }}</div>
                  <button @click="simData.totalBuku++" class="count-btn">+</button>
                </div>
              </div>

              <div class="control-group">
                <label>ATUR PEMINJAMAN</label>
                <input type="range" v-model.number="simData.sedangDipinjam" min="0" :max="simData.totalBuku" class="styled-range">
                <p class="range-info">{{ simData.sedangDipinjam }} Buku Terpinjam</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="katalog-page">
      <div class="katalog-header">
        <button @click="resetKatalog" class="btn-back">
          <span class="arrow">←</span> Kembali ke Beranda
        </button>
        <div class="header-main-flex">
          <div class="title-section">
            <h1>Katalog Buku Digital</h1>
            <p>Daftar koleksi buku terbaru yang tersedia untuk Anda.</p>
          </div>
          <div class="search-crud-group">
            <input v-model="searchQuery" type="text" placeholder="Cari buku..." class="search-input-modern">
            <button @click="openBukuModal()" class="btn-add-modern">+ Tambah Koleksi</button>
          </div>
        </div>
      </div>

      <div class="table-wrapper">
        <table class="professional-table">
          <thead>
            <tr>
              <th>Info Buku</th>
              <th>Kategori</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="buku in filteredBuku" :key="buku.id">
              <td>
                <div class="buku-info">
                  <div class="buku-cover">📖</div>
                  <div>
                    <div class="judul-buku">{{ buku.judul }}</div>
                    <div class="penulis-buku">{{ buku.penulis }}</div>
                  </div>
                </div>
              </td>
              <td><span class="kategori-badge">{{ buku.kategori }}</span></td>
              <td>
                <div :class="['status-chip', buku.tersedia ? 'ready' : 'borrowed']">
                  {{ buku.tersedia ? 'Tersedia' : 'Dipinjam' }}
                </div>
              </td>
              <td>
                <div class="action-buttons">
                  <button @click="pinjamBuku(buku)" class="btn-pinjam" :disabled="!buku.tersedia">Pinjam</button>
                  <button @click="bacaBuku(buku.link)" class="btn-baca">Baca</button>
                  <button @click="openBukuModal(buku)" class="btn-tool-edit">✏️</button>
                  <button @click="hapusBuku(buku.id)" class="btn-tool-delete">🗑️</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay">
      <div class="modal-card">
        <div class="modal-header">
          <h2>Buat Akun Anggota</h2>
          <button @click="showModal = false" class="close-btn">×</button>
        </div>
        <form @submit.prevent="handleRegister" class="auth-form">
          <div class="input-item">
            <label>Nama Lengkap</label>
            <input v-model="form.nama" type="text" placeholder="Nama..." required>
          </div>
          <div class="input-item">
            <label>Email</label>
            <input v-model="form.email" type="email" placeholder="Email" required>
          </div>
          <div class="input-item">
            <label>Password</label>
            <input v-model="form.password" type="password" placeholder="Password" required>
          </div>
          <button type="submit" class="btn-submit">Daftar & Masuk</button>
        </form>
      </div>
    </div>

    <div v-if="showBukuModal" class="modal-overlay">
      <div class="modal-card crud-card">
        <div class="modal-header">
          <h2>{{ editMode ? 'Edit Buku' : 'Tambah Buku' }}</h2>
          <button @click="showBukuModal = false" class="close-btn">×</button>
        </div>
        <form @submit.prevent="simpanBuku" class="auth-form">
          <div class="input-item">
            <label>Judul Buku</label>
            <input v-model="bukuForm.judul" type="text" placeholder="Judul..." required>
          </div>
          <div class="input-item">
            <label>Penulis</label>
            <input v-model="bukuForm.penulis" type="text" placeholder="Penulis..." required>
          </div>
          <div class="input-item">
            <label>Kategori</label>
            <select v-model="bukuForm.kategori" class="select-modern">
              <option value="Teknologi">Teknologi</option>
              <option value="Fiksi">Fiksi</option>
              <option value="Self-Help">Self-Help</option>
            </select>
          </div>
          <div class="input-item">
            <label>Link Google Books</label>
            <input v-model="bukuForm.link" type="url" placeholder="https://..." required>
          </div>
          <button type="submit" class="btn-submit">Simpan Data</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'

const view = ref('landing')
const showModal = ref(false)
const showBukuModal = ref(false)
const editMode = ref(false)
const searchQuery = ref('')
const filterMode = ref('all')

const userAktif = ref(null)
const daftarAkun = ref([])
const form = ref({ nama: '', email: '', password: '' })
const bukuForm = ref({ id: null, judul: '', penulis: '', kategori: 'Teknologi', link: '', tersedia: true })
const simData = ref({ totalBuku: 1247, sedangDipinjam: 89 })

const daftarBuku = ref([
  { id: 1, judul: 'Clean Code', penulis: 'Robert C. Martin', kategori: 'Teknologi', tersedia: true, link: 'https://books.google.com' },
  { id: 2, judul: 'Vue.js 3 Guide', penulis: 'Evan You', kategori: 'Teknologi', tersedia: false, link: 'https://vuejs.org' },
  { id: 3, judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', kategori: 'Fiksi', tersedia: true, link: 'https://books.google.com' },
])

onMounted(() => {
  const users = localStorage.getItem('siperpus_users')
  if (users) daftarAkun.value = JSON.parse(users)
  const session = localStorage.getItem('siperpus_session')
  if (session) userAktif.value = JSON.parse(session)
})

watch(daftarAkun, (newVal) => {
  localStorage.setItem('siperpus_users', JSON.stringify(newVal))
}, { deep: true })

const filteredBuku = computed(() => {
  let res = daftarBuku.value.filter(b => 
    b.judul.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
    b.penulis.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
  if (filterMode.value === 'dipinjam') return res.filter(b => !b.tersedia)
  if (filterMode.value === 'tersedia') return res.filter(b => b.tersedia)
  return res
})

const openAuthModal = () => { showModal.value = true }

const handleRegister = () => {
  const newUser = { ...form.value, id: Date.now() }
  daftarAkun.value.push(newUser)
  userAktif.value = newUser
  localStorage.setItem('siperpus_session', JSON.stringify(newUser))
  showModal.value = false
  form.value = { nama: '', email: '', password: '' }
}

const logout = () => {
  userAktif.value = null
  localStorage.removeItem('siperpus_session')
}

const hapusAkun = (id) => {
  if (confirm("Hapus riwayat akun ini?")) {
    daftarAkun.value = daftarAkun.value.filter(u => u.id !== id)
    if (userAktif.value?.id === id) logout()
  }
}

const pilihAkun = (user) => {
  userAktif.value = user
  localStorage.setItem('siperpus_session', JSON.stringify(user))
}

const goKatalog = (mode) => {
  filterMode.value = mode
  view.value = 'katalog'
}

const resetKatalog = () => {
  view.value = 'landing'
  filterMode.value = 'all'
  searchQuery.value = ''
}

const openBukuModal = (buku = null) => {
  if (buku) {
    editMode.value = true
    bukuForm.value = { ...buku }
  } else {
    editMode.value = false
    bukuForm.value = { id: null, judul: '', penulis: '', kategori: 'Teknologi', link: '', tersedia: true }
  }
  showBukuModal.value = true
}

const simpanBuku = () => {
  if (editMode.value) {
    const idx = daftarBuku.value.findIndex(b => b.id === bukuForm.value.id)
    daftarBuku.value[idx] = { ...bukuForm.value }
  } else {
    daftarBuku.value.push({ ...bukuForm.value, id: Date.now() })
  }
  showBukuModal.value = false
}

const hapusBuku = (id) => {
  if (confirm("Hapus buku ini?")) {
    daftarBuku.value = daftarBuku.value.filter(b => b.id !== id)
  }
}

const pinjamBuku = (buku) => {
  if (!userAktif.value) return openAuthModal()
  buku.tersedia = false
  simData.value.sedangDipinjam++
  alert(`Berhasil Pinjam: ${buku.judul}\nPeminjam: ${userAktif.value.nama}`)
}

const bacaBuku = (link) => { window.open(link, '_blank') }
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Inter', sans-serif; }
body { background: #f1f5f9; }

/* LANDING PAGE */
.landing-page { text-align: center; padding: 60px 20px; }
.logo-wrapper { display: flex; align-items: center; justify-content: center; gap: 15px; margin-bottom: 20px; }
.main-logo { width: 60px; height: 60px; }
.brand-title { font-size: 3.5rem; color: #0f172a; font-weight: 900; }
.sub-title { color: #2563eb; font-size: 1.5rem; font-weight: 600; margin-bottom: 15px; }
.description { max-width: 650px; margin: 0 auto 50px; color: #64748b; }

/* RIWAYAT AKUN */
.profile-history-section { max-width: 600px; margin: 0 auto 50px; text-align: left; }
.history-label { font-size: 0.8rem; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 15px; }
.profile-scroll { display: flex; gap: 12px; overflow-x: auto; padding-bottom: 10px; }
.profile-card-wrapper { position: relative; }
.profile-card-mini { background: white; padding: 12px 20px; border-radius: 15px; display: flex; align-items: center; gap: 12px; min-width: 220px; border: 1px solid #e2e8f0; cursor: pointer; }
.avatar-mini { width: 35px; height: 35px; background: #eff6ff; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.name-mini { display: block; font-weight: 700; font-size: 0.9rem; }
.email-mini { display: block; font-size: 0.7rem; color: #64748b; }
.btn-delete-account { position: absolute; top: -5px; right: -5px; background: #ef4444; color: white; border: none; width: 22px; height: 22px; border-radius: 50%; cursor: pointer; font-size: 14px; display: flex; align-items: center; justify-content: center; }

/* CTA & STATS */
.cta-buttons-container { display: flex; justify-content: center; align-items: center; gap: 15px; margin-bottom: 40px; }
.btn-primary { background: #2563eb; color: white; border: none; padding: 15px 35px; border-radius: 12px; font-weight: 700; cursor: pointer; }
.btn-secondary { background: white; color: #2563eb; border: 2px solid #e2e8f0; padding: 15px 35px; border-radius: 12px; font-weight: 700; cursor: pointer; }
.btn-logout { background: #fee2e2; color: #ef4444; border: none; padding: 15px 25px; border-radius: 12px; font-weight: 700; cursor: pointer; }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 25px; max-width: 1100px; margin: 0 auto 50px; }
.stat-card { background: white; padding: 35px 25px; border-radius: 24px; display: flex; flex-direction: column; align-items: center; cursor: pointer; transition: 0.3s; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
.stat-card:hover { transform: translateY(-5px); }
.stat-card.blue { border-top: 6px solid #3b82f6; }
.stat-card.green { border-top: 6px solid #10b981; }
.stat-card.orange { border-top: 6px solid #f97316; }
.stat-card.purple { background: #6366f1; color: white; border: none; position: relative; }
.stat-value { font-size: 2.2rem; font-weight: 900; margin-top: 15px; }
.stat-label { font-size: 0.9rem; color: #64748b; font-weight: 600; }
.stat-card.purple .stat-label { color: #e0e7ff; }

/* SIMULATION */
.panel-card { background: white; border: 2px dashed #cbd5e1; border-radius: 28px; padding: 40px; text-align: left; max-width: 550px; margin: 0 auto; }
.counter-box { display: flex; align-items: center; margin-top: 10px; }
.count-btn { width: 35px; height: 35px; border-radius: 8px; border: none; background: #f1f5f9; cursor: pointer; font-weight: bold; }
.count-display { padding: 0 15px; font-weight: 800; font-size: 1.1rem; }
.styled-range { width: 100%; margin-top: 15px; accent-color: #2563eb; }

/* KATALOG PAGE */
.katalog-page { padding: 50px 40px; max-width: 1300px; margin: 0 auto; }
.btn-back { background: white; border: 1px solid #e2e8f0; padding: 10px 20px; border-radius: 10px; font-weight: 700; cursor: pointer; color: #64748b; margin-bottom: 25px; }
.header-main-flex { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 35px; }
.search-input-modern { padding: 12px 20px; border-radius: 12px; border: 2px solid #e2e8f0; width: 300px; }
.btn-add-modern { background: #0f172a; color: white; border: none; padding: 12px 25px; border-radius: 12px; font-weight: 700; cursor: pointer; margin-left: 10px; }

/* TABLE */
.table-wrapper { background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
.professional-table { width: 100%; border-collapse: collapse; text-align: left; }
.professional-table th { background: #f8fafc; padding: 20px; font-size: 0.8rem; color: #64748b; text-transform: uppercase; }
.professional-table td { padding: 20px; border-bottom: 1px solid #f1f5f9; }
.buku-info { display: flex; align-items: center; gap: 15px; }
.buku-cover { background: #eff6ff; width: 45px; height: 45px; display: flex; align-items: center; justify-content: center; border-radius: 10px; font-size: 1.5rem; }
.judul-buku { font-weight: 800; color: #1e293b; }
.status-chip { padding: 5px 12px; border-radius: 8px; font-size: 0.75rem; font-weight: 800; }
.status-chip.ready { background: #dcfce7; color: #15803d; }
.status-chip.borrowed { background: #fee2e2; color: #b91c1c; }

.action-buttons { display: flex; gap: 8px; }
.btn-pinjam { background: #2563eb; color: white; border: none; padding: 8px 15px; border-radius: 8px; font-weight: 700; cursor: pointer; }
.btn-baca { border: 2px solid #2563eb; color: #2563eb; background: transparent; padding: 8px 15px; border-radius: 8px; font-weight: 700; cursor: pointer; }
.btn-tool-edit { background: #fef3c7; border: none; padding: 8px; border-radius: 8px; cursor: pointer; }
.btn-tool-delete { background: #fee2e2; border: none; padding: 8px; border-radius: 8px; cursor: pointer; }

/* MODALS */
.modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
.modal-card { background: white; padding: 40px; border-radius: 30px; width: 100%; max-width: 450px; }
.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
.close-btn { background: #f1f5f9; border: none; width: 35px; height: 35px; border-radius: 50%; cursor: pointer; }
.input-item { margin-bottom: 15px; text-align: left; }
.input-item label { display: block; font-weight: 700; font-size: 0.85rem; margin-bottom: 8px; color: #475569; }
.input-item input, .select-modern { width: 100%; padding: 14px; border: 2px solid #f1f5f9; border-radius: 12px; }
.btn-submit { width: 100%; background: #2563eb; color: white; border: none; padding: 16px; border-radius: 14px; font-weight: 800; cursor: pointer; margin-top: 15px; }
</style>s
