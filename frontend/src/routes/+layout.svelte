<script>
  import '../app.css';
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { auth, loadAuth, logout } from '$lib/auth.svelte.js';

  let { children } = $props();

  const publicRoutes = ['/login', '/register'];

  onMount(() => {
    loadAuth();
    // Route guard: halaman selain login/register wajib sudah login.
    if (!auth.token && !publicRoutes.includes(page.url.pathname)) {
      goto('/login');
    }
  });

  $effect(() => {
    if (auth.ready && !auth.token && !publicRoutes.includes(page.url.pathname)) {
      goto('/login');
    }
  });

  function handleLogout() {
    logout();
    goto('/login');
  }

  const menus = [
    { href: '/', label: '🏠 Dashboard' },
    { href: '/games', label: '🎮 Game' },
    { href: '/players', label: '🧑‍🤝‍🧑 Pemain' },
    { href: '/purchases', label: '🛒 Pembelian' },
    { href: '/native', label: '📱 Kamera & Lokasi' },
  ];
</script>

{#if publicRoutes.includes(page.url.pathname)}
  {@render children()}
{:else if auth.ready && auth.token}
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">🎮 Game<span>Manager</span></div>
      <div class="muted" style="font-size:0.85rem">Sistem Manajemen Game PC/Mobile</div>
      <nav>
        {#each menus as menu}
          <a href={menu.href} class:active={page.url.pathname === menu.href}>{menu.label}</a>
        {/each}
      </nav>
      <div class="spacer"></div>
      <div class="userbox">
        Login sebagai<br /><strong style="color:var(--text)">{auth.user?.name}</strong><br />
        {auth.user?.email} • role: {auth.user?.role}
      </div>
      <button class="btn secondary" onclick={handleLogout}>Keluar (Logout)</button>
    </aside>
    <main class="main">
      {@render children()}
    </main>
  </div>
{:else}
  <p class="loading" style="padding:2rem">Memeriksa sesi login…</p>
{/if}
