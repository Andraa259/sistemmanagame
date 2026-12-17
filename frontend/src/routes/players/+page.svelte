<script>
  import { onMount } from 'svelte';
  import { api } from '$lib/api.js';

  let players = $state([]);
  let loading = $state(true);
  let error = $state('');
  let success = $state('');
  let search = $state('');
  let showForm = $state(false);
  let editingId = $state(null);

  const emptyForm = () => ({
    name: '', username: '', email: '', platformPreference: 'PC',
    level: 1, country: '', phone: '',
  });
  let form = $state(emptyForm());

  // $derived: level tertinggi & rata-rata dari pemain yang tampil
  const maxLevel = $derived(players.length ? Math.max(...players.map((p) => p.level)) : 0);
  const avgLevel = $derived(
    players.length ? (players.reduce((s, p) => s + p.level, 0) / players.length).toFixed(1) : '0'
  );

  async function load() {
    loading = true;
    error = '';
    try {
      players = (await api.getPlayers(search)).data;
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }
  onMount(load);

  function openAdd() { editingId = null; form = emptyForm(); showForm = true; }
  function openEdit(player) {
    editingId = player.id;
    form = { ...player, country: player.country ?? '', phone: player.phone ?? '' };
    showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validate() {
    if (form.name.trim().length < 2) return 'Nama pemain minimal 2 karakter.';
    if (!/^[a-zA-Z0-9_]{3,}$/.test(form.username)) return 'Username minimal 3 karakter (huruf, angka, underscore).';
    if (!form.email.includes('@')) return 'Format email tidak valid.';
    if (form.level < 1) return 'Level minimal 1.';
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    error = validate();
    if (error) return;
    const payload = { ...form, level: Number(form.level), country: form.country || null, phone: form.phone || null };
    try {
      if (editingId) {
        await api.updatePlayer(editingId, payload);
        success = `Pemain "${payload.name}" berhasil diperbarui.`;
      } else {
        await api.createPlayer(payload);
        success = `Pemain "${payload.name}" berhasil ditambahkan.`;
      }
      showForm = false;
      await load();
    } catch (e) {
      error = e.message;
    }
  }

  async function handleDelete(player) {
    if (!confirm(`Hapus pemain "${player.name}" (@${player.username})? Pembelian terkait ikut terhapus.`)) return;
    try {
      await api.deletePlayer(player.id);
      success = `Pemain "${player.name}" berhasil dihapus.`;
      await load();
    } catch (e) {
      error = e.message;
    }
  }
</script>

<h1>🧑‍🤝‍🧑 Daftar Pemain</h1>
<p class="muted">Menampilkan {players.length} pemain • level tertinggi {maxLevel} • rata-rata level {avgLevel}.</p>

<div class="toolbar">
  <input placeholder="🔍 Cari nama / username / email…" bind:value={search} oninput={load} />
  <button class="btn" onclick={openAdd}>+ Tambah Pemain</button>
</div>

{#if error}<div class="error">⚠️ {error}</div>{/if}
{#if success}<div class="success">✅ {success}</div>{/if}

{#if showForm}
  <form class="card" onsubmit={handleSubmit}>
    <h2 class="full" style="margin:0">{editingId ? 'Edit Pemain' : 'Tambah Pemain Baru'}</h2>
    <label>Nama <input bind:value={form.name} required placeholder="Nama lengkap" /></label>
    <label>Username <input bind:value={form.username} required placeholder="mis. budi_pro" /></label>
    <label>Email <input type="email" bind:value={form.email} required /></label>
    <label>Preferensi Platform
      <select bind:value={form.platformPreference}>
        <option>PC</option><option>Mobile</option><option>PC & Mobile</option>
      </select>
    </label>
    <label>Level <input type="number" min="1" bind:value={form.level} required /></label>
    <label>Negara/Kota <input bind:value={form.country} placeholder="mis. Indonesia (Jakarta)" /></label>
    <label>Telepon (opsional) <input bind:value={form.phone} placeholder="08…" /></label>
    <div class="full" style="display:flex;gap:0.6rem">
      <button class="btn" type="submit">{editingId ? 'Simpan Perubahan' : 'Tambah Pemain'}</button>
      <button class="btn secondary" type="button" onclick={() => (showForm = false)}>Batal</button>
    </div>
  </form>
{/if}

{#if loading}
  <p class="loading">Memuat daftar pemain…</p>
{:else if players.length === 0}
  <p class="loading">Tidak ada pemain yang cocok dengan pencarian.</p>
{:else}
  <table>
    <thead>
      <tr><th>Nama</th><th>Username</th><th>Email</th><th>Platform</th><th>Level</th><th>Negara/Kota</th><th>Aksi</th></tr>
    </thead>
    <tbody>
      {#each players as player (player.id)}
        <tr>
          <td><strong>{player.name}</strong></td>
          <td>@{player.username}</td>
          <td>{player.email}</td>
          <td><span class="badge {player.platformPreference === 'PC' ? 'pc' : player.platformPreference === 'Mobile' ? 'mobile' : 'both'}">{player.platformPreference}</span></td>
          <td>{player.level}</td>
          <td>{player.country ?? '-'}</td>
          <td style="white-space:nowrap">
            <button class="btn small secondary" onclick={() => openEdit(player)}>Edit</button>
            <button class="btn small danger" onclick={() => handleDelete(player)}>Hapus</button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}
