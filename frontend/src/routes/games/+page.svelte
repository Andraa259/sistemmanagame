<script>
  import { onMount } from 'svelte';
  import { api } from '$lib/api.js';
  import GameCard from '$lib/components/GameCard.svelte';

  let games = $state([]);
  let loading = $state(true);
  let error = $state('');
  let success = $state('');
  let search = $state('');
  let platform = $state('');
  let showForm = $state(false);
  let editingId = $state(null);

  const emptyForm = () => ({
    title: '', genre: '', platform: 'PC', developer: '', publisher: '',
    releaseYear: 2024, price: 0, rating: 0, sizeGB: 0, stock: 0, description: '',
  });
  let form = $state(emptyForm());

  // $derived: ringkasan hasil filter yang tampil
  const totalStock = $derived(games.reduce((s, g) => s + g.stock, 0));

  async function load() {
    loading = true;
    error = '';
    try {
      const res = await api.getGames(search, platform);
      games = res.data;
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }
  onMount(load);

  function openAdd() {
    editingId = null;
    form = emptyForm();
    showForm = true;
  }

  function openEdit(game) {
    editingId = game.id;
    form = { ...game, description: game.description ?? '' };
    showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validate() {
    if (!form.title.trim()) return 'Judul game wajib diisi.';
    if (!form.genre.trim()) return 'Genre wajib diisi.';
    if (!form.developer.trim() || !form.publisher.trim()) return 'Developer dan publisher wajib diisi.';
    if (form.releaseYear < 1970 || form.releaseYear > 2100) return 'Tahun rilis tidak valid.';
    if (form.price < 0 || form.stock < 0 || form.sizeGB < 0) return 'Harga, stok, dan ukuran tidak boleh negatif.';
    if (form.rating < 0 || form.rating > 5) return 'Rating harus antara 0 sampai 5.';
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    error = validate();
    if (error) return;
    const payload = {
      ...form,
      releaseYear: Number(form.releaseYear), price: Number(form.price),
      rating: Number(form.rating), sizeGB: Number(form.sizeGB), stock: Number(form.stock),
    };
    try {
      if (editingId) {
        await api.updateGame(editingId, payload);
        success = `Game "${payload.title}" berhasil diperbarui.`;
      } else {
        await api.createGame(payload);
        success = `Game "${payload.title}" berhasil ditambahkan.`;
      }
      showForm = false;
      await load();
    } catch (e) {
      error = e.message;
    }
  }

  async function handleDelete(game) {
    if (!confirm(`Hapus game "${game.title}"? Pembelian terkait ikut terhapus.`)) return;
    try {
      await api.deleteGame(game.id);
      success = `Game "${game.title}" berhasil dihapus.`;
      await load();
    } catch (e) {
      error = e.message;
    }
  }
</script>

<h1>🎮 Daftar Game</h1>
<p class="muted">Katalog game PC & Mobile. Menampilkan {games.length} game, total stok lisensi {totalStock}.</p>

<div class="toolbar">
  <input placeholder="🔍 Cari judul / developer / publisher…" bind:value={search} oninput={load} />
  <select bind:value={platform} onchange={load}>
    <option value="">Semua Platform</option>
    <option>PC</option>
    <option>Mobile</option>
    <option>PC & Mobile</option>
  </select>
  <button class="btn" onclick={openAdd}>+ Tambah Game</button>
</div>

{#if error}<div class="error">⚠️ {error}</div>{/if}
{#if success}<div class="success">✅ {success}</div>{/if}

{#if showForm}
  <form class="card" onsubmit={handleSubmit}>
    <h2 class="full" style="margin:0">{editingId ? 'Edit Game' : 'Tambah Game Baru'}</h2>
    <label>Judul Game <input bind:value={form.title} required placeholder="mis. Elden Ring" /></label>
    <label>Genre <input bind:value={form.genre} required placeholder="mis. Action RPG" /></label>
    <label>Platform
      <select bind:value={form.platform}>
        <option>PC</option><option>Mobile</option><option>PC & Mobile</option>
      </select>
    </label>
    <label>Developer <input bind:value={form.developer} required /></label>
    <label>Publisher <input bind:value={form.publisher} required /></label>
    <label>Tahun Rilis <input type="number" bind:value={form.releaseYear} required /></label>
    <label>Harga (Rupiah, 0 = gratis) <input type="number" min="0" bind:value={form.price} required /></label>
    <label>Rating (0-5) <input type="number" step="0.1" min="0" max="5" bind:value={form.rating} /></label>
    <label>Ukuran (GB) <input type="number" step="0.1" min="0" bind:value={form.sizeGB} /></label>
    <label>Stok Lisensi <input type="number" min="0" bind:value={form.stock} required /></label>
    <label class="full">Deskripsi <textarea rows="2" bind:value={form.description}></textarea></label>
    <div class="full" style="display:flex;gap:0.6rem">
      <button class="btn" type="submit">{editingId ? 'Simpan Perubahan' : 'Tambah Game'}</button>
      <button class="btn secondary" type="button" onclick={() => (showForm = false)}>Batal</button>
    </div>
  </form>
{/if}

{#if loading}
  <p class="loading">Memuat daftar game…</p>
{:else if games.length === 0}
  <p class="loading">Tidak ada game yang cocok dengan pencarian/filter.</p>
{:else}
  <div class="grid">
    {#each games as game (game.id)}
      <GameCard {game} onEdit={openEdit} onDelete={handleDelete} />
    {/each}
  </div>
{/if}
