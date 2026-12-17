<script>
  // Komponen kartu statistik: menerima data lewat props.
  let { label, value, hint = '' } = $props();
</script>

<div class="card stat">
  <div class="value">{value}</div>
  <div class="label">{label}</div>
  {#if hint}<div class="muted" style="font-size:0.82rem">{hint}</div>{/if}
</div>
