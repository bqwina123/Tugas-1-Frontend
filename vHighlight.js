export const vHighlight = {
  // Dipanggil saat elemen pertama kali dipasang ke DOM
  mounted(el, binding) {
    highlight(el, binding.value)
  },
  // Dipanggil saat nilai binding (kata kunci pencarian) berubah
  updated(el, binding) {
    if (binding.value !== binding.oldValue) {
      highlight(el, binding.value)
    }
  }
}

function highlight(el, query) {
  // 1. Simpan teks asli agar tidak rusak saat di-render ulang
  const teksAsli = el.dataset.originalText || el.textContent
  if (!el.dataset.originalText) {
    el.dataset.originalText = teksAsli
  }
  
  // 2. Jika kotak pencarian kosong, kembalikan ke teks asli
  if (!query || query.trim() === '') {
    el.innerHTML = teksAsli
    return
  }
  
  // 3. Escape karakter khusus regex agar tidak error (Misal: mencari simbol ?, ., *)
  // Bagian ini harus ada sebelum baris RegExp agar tidak "ReferenceError: escaped is not defined"
  const escaped = query.replace(/[.*+?^\${}()[\]\\]/g, '\\$&')
  
  // 4. Buat objek Regular Expression dengan flag 'gi' (Global & Case-Insensitive)
  const regex = new RegExp(`(${escaped})`, 'gi')
  .
  // 5. Ganti teks yang cocok dengan tag <mark> untuk memberikan efek highlight
  el.innerHTML = teksAsli.replace(regex, '<mark style="background: #FEF08A; border-radius: 2px; color: black;">$1</mark>')
}
