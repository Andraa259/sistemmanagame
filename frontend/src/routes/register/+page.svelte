<script>
  import { goto } from '$app/navigation';
  import { api } from '$lib/api.js';
  import { saveAuth } from '$lib/auth.svelte.js';

  let name = $state('');
  let email = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function handleRegister(event) {
    event.preventDefault();
    error = '';
    if (name.trim().length < 2) { error = 'Nama minimal 2 karakter.'; return; }
    if (!email.includes('@')) { error = 'Format email tidak valid.'; return; }
    if (password.length < 6) { error = 'Password minimal 6 karakter.'; return; }
    loading = true;
    try {
      const res = await api.register(name, email, password);
      saveAuth(res.token, res.data);
      goto('/');
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }
</script>

<div class="auth-wrap">
  <div class="card auth-card">
    <h1>🎮 Daftar Akun</h1>
    <p class="muted">Buat akun pengguna Sistem Manajemen Game PC/Mobile.</p>
    {#if error}<div class="error">⚠️ {error}</div>{/if}
    <form onsubmit={handleRegister}>
      <label>Nama
        <input bind:value={name} required placeholder="Nama lengkap" />
      </label>
      <label>Email
        <input type="email" bind:value={email} required placeholder="nama@email.id" />
      </label>
      <label>Password
        <input type="password" bind:value={password} required placeholder="Minimal 6 karakter" />
      </label>
      <button class="btn" type="submit" disabled={loading}>
        {loading ? 'Memproses…' : 'Daftar'}
      </button>
    </form>
    <p class="muted" style="margin-top:1rem;font-size:0.88rem">
      Sudah punya akun? <a href="/login">Login di sini</a><br />
      Catatan: akun baru berperan <em>user</em> (hanya bisa melihat data);
      tambah/edit/hapus khusus admin.
    </p>
  </div>
</div>
