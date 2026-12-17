<script>
  import { onMount } from 'svelte';
  import { api, formatRupiah } from '$lib/api.js';
  import StatCard from '$lib/components/StatCard.svelte';

  let stats = $state(null);
  let games = $state([]);
  let loading = $state(true);
  let error = $state('');

  // $derived: nilai turunan yang otomatis dihitung ulang saat data berubah
  const topRated = $derived([...games].sort((a, b) => b.rating - a.rating).slice(0, 5));
  const freeGames = $derived(games.filter((g) => g.price === 0).length);
  const avgRating = $derived(
    games.length ? (games.reduce((s, g) => s + Number(g.rating), 0) / games.length).toFixed(2) : '0'
  );

  onMount(async () => {
    try {
      const [s, g] = await Promise.all([api.stats(), api.getGames()]);
      stats = s.data;
      games = g.data;
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  });
</script>

<h1>Dashboard</h1>
<p class="muted">Ringkasan katalog game PC & Mobile, pemain, dan pembelian lisensi.</p>

{#if loading}
  <p class="loading">Memuat data dashboard…</p>
{:else if error}
  <div class="error">⚠️ {error}</div>
{:else}
  <div class="grid">
    <StatCard label="Total Game" value={stats.totalGames} hint="{stats.pcGames} PC • {stats.mobileGames} Mobile" />
    <StatCard label="Total Pemain" value={stats.totalPlayers} />
    <StatCard label="Total Pembelian" value={stats.totalPurchases} hint="{stats.pendingPurchases} pending • {stats.refundedPurchases} refunded" />
    <StatCard label="Pendapatan (completed)" value={formatRupiah(stats.totalRevenue)} />
    <StatCard label="Game Gratis" value={freeGames} hint="dari {games.length} game di katalog" />
    <StatCard label="Rating Rata-rata" value={avgRating} hint="skala 0 - 5" />
  </div>

  <h2 style="margin-top:2rem">⭐ Game Rating Tertinggi</h2>
  <table>
    <thead><tr><th>Judul</th><th>Genre</th><th>Platform</th><th>Rating</th><th>Harga</th><th>Stok</th></tr></thead>
    <tbody>
      {#each topRated as game (game.id)}
        <tr>
          <td><strong>{game.title}</strong></td>
          <td>{game.genre}</td>
          <td><span class="badge {game.platform === 'PC' ? 'pc' : game.platform === 'Mobile' ? 'mobile' : 'both'}">{game.platform}</span></td>
          <td>⭐ {Number(game.rating).toFixed(1)}</td>
          <td>{formatRupiah(game.price)}</td>
          <td>{game.stock}</td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}
