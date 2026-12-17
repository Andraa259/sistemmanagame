<script>
  // Komponen kartu game: props untuk data, event callback untuk aksi edit/hapus.
  import { formatRupiah } from '$lib/api.js';

  let { game, onEdit, onDelete } = $props();

  const badgeClass = $derived(
    game.platform === 'PC' ? 'pc' : game.platform === 'Mobile' ? 'mobile' : 'both'
  );
</script>

<div class="card">
  <div style="display:flex;justify-content:space-between;align-items:start;gap:0.5rem">
    <strong style="font-size:1.05rem">{game.title}</strong>
    <span class="badge {badgeClass}">{game.platform}</span>
  </div>
  <p class="muted" style="margin:0.35rem 0">
    {game.genre} • {game.developer} ({game.releaseYear})
  </p>
  <p style="margin:0.35rem 0">
    ⭐ {Number(game.rating).toFixed(1)} &nbsp;•&nbsp; {game.sizeGB} GB &nbsp;•&nbsp; Stok lisensi: <strong>{game.stock}</strong>
  </p>
  <p style="margin:0.35rem 0;font-weight:800;color:var(--accent2);font-size:1.1rem">{formatRupiah(game.price)}</p>
  {#if game.description}<p class="muted" style="font-size:0.88rem">{game.description}</p>{/if}
  <div style="display:flex;gap:0.5rem;margin-top:0.6rem">
    <button class="btn small secondary" onclick={() => onEdit(game)}>Edit</button>
    <button class="btn small danger" onclick={() => onDelete(game)}>Hapus</button>
  </div>
</div>
