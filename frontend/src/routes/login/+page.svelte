<script>
  import { goto } from '$app/navigation';
  import { api } from '$lib/api.js';
  import { saveAuth } from '$lib/auth.svelte.js';

  // Form terisi akun demo admin agar mudah dicoba/didokumentasikan
  let email = $state('admin@game.id');
  let password = $state('admin123');
  let error = $state('');
  let loading = $state(false);

  async function handleLogin(event) {
    event.preventDefault();
    error = '';
    if (!email.includes('@')) { error = 'Format email tidak valid.'; return; }
    if (password.length < 6) { error = 'Password minimal 6 karakter.'; return; }
    loading = true;
    try {
      const res = await api.login(email, password);
      saveAuth(res.token, res.data); // simpan JWT ke localStorage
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
    <h1>🎮 GameManager</h1>
    <p class="muted">Sistem Manajemen Game PC/Mobile — silakan login.</p>
    {#if error}<div class="error">⚠️ {error}</div>{/if}
    <form onsubmit={handleLogin}>
      <label>Email
        <input type="email" bind:value={email} required placeholder="admin@game.id" />
      </label>
      <label>Password
        <input type="password" bind:value={password} required placeholder="••••••••" />
      </label>
      <button class="btn" type="submit" disabled={loading}>
        {loading ? 'Memproses…' : 'Login'}
      </button>
    </form>
    <p class="muted" style="margin-top:1rem;font-size:0.88rem">
      Belum punya akun? <a href="/register">Daftar di sini</a>
    </p>
  </div>
</div>
