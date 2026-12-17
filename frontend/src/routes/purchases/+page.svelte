<script>
  import { onMount } from 'svelte';
  import { api, formatRupiah } from '$lib/api.js';

  let purchases = $state([]);
  let players = $state([]);
  let games = $state([]);
  let loading = $state(true);
  let error = $state('');
  let success = $state('');
  let statusFilter = $state('');
  let showForm = $state(false);
  let editingId = $state(null);

  const today = () => new Date().toISOString().slice(0, 10);
  const emptyForm = () => ({
    playerId: '', gameId: '', purchaseDate: today(),
    paymentMethod: 'QRIS', status: 'completed', quantity: 1,
  });
  let form = $state(emptyForm());

  // $derived: game terpilih, estimasi total bayar, dan ringkasan daftar
  const selectedGame = $derived(games.find((g) => g.id === Number(form.gameId)) ?? null);
  const estimatedTotal = $derived(selectedGame ? selectedGame.price * Number(form.quantity || 0) : 0);
  const totalCompleted = $derived(
    purchases.filter((p) => p.status === 'completed').reduce((s, p) => s + p.pricePaid, 0)
  );

  async function load() {
    loading = true;
    error = '';
    try {
      const [pur, pla, gam] = await Promise.all([
        api.getPurchases(statusFilter), api.getPlayers(), api.getGames(),
      ]);
      purchases = pur.data;
      players = pla.data;
      games = gam.data;
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }
  onMount(load);

  function openAdd() { editingId = null; form = emptyForm(); showForm = true; }
  function openEdit(purchase) {
    editingId = purchase.id;
    form = {
      playerId: purchase.player.id, gameId: purchase.game.id,
      purchaseDate: purchase.purchaseDate, paymentMethod: purchase.paymentMethod,
      status: purchase.status, quantity: purchase.quantity,
    };
    showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function validate() {
    if (!form.playerId) return 'Pilih pemain terlebih dahulu.';
    if (!form.gameId) return 'Pilih game terlebih dahulu.';
    if (!form.purchaseDate) return 'Tanggal pembelian wajib diisi.';
    if (form.quantity < 1) return 'Quantity minimal 1.';
    if (selectedGame && form.status !== 'refunded' && !editingId && form.quantity > selectedGame.stock) {
      return `Stok lisensi tidak cukup (tersedia ${selectedGame.stock}).`;
    }
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    error = validate();
    if (error) return;
    const payload = {
      playerId: Number(form.playerId), gameId: Number(form.gameId),
      purchaseDate: form.purchaseDate, paymentMethod: form.paymentMethod,
      status: form.status, quantity: Number(form.quantity),
      // pricePaid tidak dikirim: backend menghitung dari harga game x quantity
    };
    try {
      if (editingId) {
        await api.updatePurchase(editingId, payload);
        success = 'Pembelian berhasil diperbarui.';
      } else {
        await api.createPurchase(payload);
        success = 'Pembelian berhasil dicatat, stok lisensi berkurang.';
      }
      showForm = false;
      await load();
    } catch (e) {
      error = e.message;
    }
  }

  async function handleRefund(purchase) {
    if (!confirm(`Refund pembelian "${purchase.game.title}" oleh ${purchase.player.name}? Stok lisensi akan dikembalikan.`)) return;
    try {
      await api.refundPurchase(purchase.id);
      success = 'Pembelian berhasil di-refund, stok lisensi dikembalikan.';
      await load();
    } catch (e) {
      error = e.message;
    }
  }

  async function handleDelete(purchase) {
    if (!confirm(`Hapus catatan pembelian "${purchase.game.title}" oleh ${purchase.player.name}?`)) return;
    try {
      await api.deletePurchase(purchase.id);
      success = 'Pembelian berhasil dihapus.';
      await load();
    } catch (e) {
      error = e.message;
    }
  }
</script>

<h1>🛒 Daftar Pembelian</h1>
<p class="muted">
  Koleksi lisensi game yang dibeli pemain. Menampilkan {purchases.length} pembelian •
  total completed {formatRupiah(totalCompleted)}.
</p>

<div class="toolbar">
  <select bind:value={statusFilter} onchange={load}>
    <option value="">Semua Status</option>
    <option value="pending">Pending</option>
    <option value="completed">Completed</option>
    <option value="refunded">Refunded</option>
  </select>
  <button class="btn" onclick={openAdd}>+ Tambah Pembelian</button>
</div>

{#if error}<div class="error">⚠️ {error}</div>{/if}
{#if success}<div class="success">✅ {success}</div>{/if}

{#if showForm}
  <form class="card" onsubmit={handleSubmit}>
    <h2 class="full" style="margin:0">{editingId ? 'Edit Pembelian' : 'Tambah Pembelian Baru'}</h2>
    <label>Pemain
      <select bind:value={form.playerId} required>
        <option value="" disabled>-- Pilih pemain --</option>
        {#each players as player (player.id)}
          <option value={player.id}>{player.name} (@{player.username})</option>
        {/each}
      </select>
    </label>
    <label>Game
      <select bind:value={form.gameId} required>
        <option value="" disabled>-- Pilih game --</option>
        {#each games as game (game.id)}
          <option value={game.id}>{game.title} ({game.platform}) — {formatRupiah(game.price)}, stok {game.stock}</option>
        {/each}
      </select>
    </label>
    <label>Tanggal Pembelian <input type="date" bind:value={form.purchaseDate} required /></label>
    <label>Metode Pembayaran
      <select bind:value={form.paymentMethod}>
        <option>Transfer Bank</option><option>E-Wallet</option><option>Kartu Kredit</option>
        <option>QRIS</option><option>Pulsa</option>
      </select>
    </label>
    <label>Status
      <select bind:value={form.status}>
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
        <option value="refunded">Refunded</option>
      </select>
    </label>
    <label>Quantity (lisensi) <input type="number" min="1" bind:value={form.quantity} required /></label>
    <div class="full muted">
      Estimasi total bayar: <strong style="color:var(--accent2)">{formatRupiah(estimatedTotal)}</strong>
      {#if selectedGame}(harga {formatRupiah(selectedGame.price)} × {form.quantity}, stok tersedia {selectedGame.stock}){/if}
    </div>
    <div class="full" style="display:flex;gap:0.6rem">
      <button class="btn" type="submit">{editingId ? 'Simpan Perubahan' : 'Catat Pembelian'}</button>
      <button class="btn secondary" type="button" onclick={() => (showForm = false)}>Batal</button>
    </div>
  </form>
{/if}

{#if loading}
  <p class="loading">Memuat daftar pembelian…</p>
{:else if purchases.length === 0}
  <p class="loading">Belum ada pembelian dengan status tersebut.</p>
{:else}
  <table>
    <thead>
      <tr><th>Tanggal</th><th>Pemain</th><th>Game</th><th>Qty</th><th>Total Bayar</th><th>Metode</th><th>Status</th><th>Aksi</th></tr>
    </thead>
    <tbody>
      {#each purchases as purchase (purchase.id)}
        <tr>
          <td>{purchase.purchaseDate}</td>
          <td>{purchase.player.name}<br /><span class="muted">@{purchase.player.username}</span></td>
          <td><strong>{purchase.game.title}</strong><br /><span class="muted">{purchase.game.platform}</span></td>
          <td>{purchase.quantity}</td>
          <td>{formatRupiah(purchase.pricePaid)}</td>
          <td>{purchase.paymentMethod}</td>
          <td><span class="badge {purchase.status}">{purchase.status}</span></td>
          <td style="white-space:nowrap">
            <button class="btn small secondary" onclick={() => openEdit(purchase)}>Edit</button>
            {#if purchase.status !== 'refunded'}
              <button class="btn small" onclick={() => handleRefund(purchase)}>Refund</button>
            {/if}
            <button class="btn small danger" onclick={() => handleDelete(purchase)}>Hapus</button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}
