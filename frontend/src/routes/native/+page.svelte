<script>
  // Fitur native Tugas 5 (Capacitor): kamera & geolokasi.
  // Di aplikasi Android memakai plugin @capacitor/camera dan
  // @capacitor/geolocation; di browser web memakai fallback
  // input file / navigator.geolocation agar tetap bisa didemokan.
  import { Capacitor } from '@capacitor/core';
  import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
  import { Geolocation } from '@capacitor/geolocation';

  let photo = $state('');
  let photoInfo = $state('');
  let location = $state(null);
  let error = $state('');
  let loadingPhoto = $state(false);
  let loadingLoc = $state(false);

  const isNative = Capacitor.isNativePlatform();

  async function takePhoto() {
    error = '';
    loadingPhoto = true;
    try {
      if (isNative) {
        // Kamera native Android (juga bisa memilih dari galeri)
        const image = await Camera.getPhoto({
          quality: 80,
          allowEditing: false,
          resultType: CameraResultType.DataUrl,
          source: CameraSource.Prompt,
          promptLabelHeader: 'Foto Cover Game / Profil Pemain',
          promptLabelPhoto: 'Pilih dari Galeri',
          promptLabelPicture: 'Ambil Foto',
        });
        photo = image.dataUrl;
        photoInfo = `Foto diambil via kamera native (${image.format}).`;
      } else {
        // Fallback web: buka pemilih file / kamera browser
        document.getElementById('file-input').click();
      }
    } catch (e) {
      if (!/cancel/i.test(e.message || '')) error = 'Gagal mengambil foto: ' + e.message;
    } finally {
      loadingPhoto = false;
    }
  }

  function onFileChosen(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      photo = reader.result;
      photoInfo = `Foto dipilih dari perangkat (fallback web): ${file.name}`;
    };
    reader.readAsDataURL(file);
  }

  async function getLocation() {
    error = '';
    loadingLoc = true;
    try {
      if (isNative) {
        const perm = await Geolocation.requestPermissions();
        if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
          throw new Error('Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan aplikasi.');
        }
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
      location = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
    } catch (e) {
      error = 'Gagal mengambil lokasi: ' + e.message;
    } finally {
      loadingLoc = false;
    }
  }
</script>

<h1>📱 Fitur Native: Kamera & Geolokasi</h1>
<p class="muted">
  Platform saat ini: <strong>{isNative ? 'Aplikasi Android (Capacitor)' : 'Browser web (fallback)'}</strong>.
  Di APK Android, tombol di bawah membuka kamera dan GPS perangkat secara native.
</p>

{#if error}<div class="error">⚠️ {error}</div>{/if}

<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
  <div class="card">
    <h2>📸 Kamera — Foto Cover / Profil</h2>
    <p class="muted">Ambil foto untuk cover game atau foto profil pemain.</p>
    <button class="btn" onclick={takePhoto} disabled={loadingPhoto}>
      {loadingPhoto ? 'Membuka kamera…' : 'Ambil / Pilih Foto'}
    </button>
    <input id="file-input" type="file" accept="image/*" capture="environment" hidden onchange={onFileChosen} />
    {#if photo}
      <div style="margin-top:1rem">
        <img src={photo} alt="Hasil foto kamera" style="max-width:100%;border-radius:12px;border:1px solid var(--border)" />
        <p class="muted" style="font-size:0.88rem">{photoInfo}</p>
      </div>
    {:else}
      <p class="loading">Belum ada foto. Tekan tombol di atas untuk mencoba.</p>
    {/if}
  </div>

  <div class="card">
    <h2>📍 Geolokasi — Lokasi Pemain</h2>
    <p class="muted">Ambil koordinat GPS saat ini, mis. untuk mencatat lokasi toko/event game terdekat.</p>
    <button class="btn" onclick={getLocation} disabled={loadingLoc}>
      {loadingLoc ? 'Mencari lokasi…' : 'Ambil Lokasi Saya'}
    </button>
    {#if location}
      <table>
        <tbody>
          <tr><th>Latitude</th><td>{location.latitude.toFixed(6)}</td></tr>
          <tr><th>Longitude</th><td>{location.longitude.toFixed(6)}</td></tr>
          <tr><th>Akurasi</th><td>±{Math.round(location.accuracy)} meter</td></tr>
        </tbody>
      </table>
      <p style="margin-top:0.7rem">
        <a href="https://www.google.com/maps?q={location.latitude},{location.longitude}" target="_blank" rel="noreferrer">
          Buka di Google Maps ↗
        </a>
      </p>
    {:else}
      <p class="loading">Belum ada data lokasi. Tekan tombol di atas untuk mencoba (browser akan meminta izin).</p>
    {/if}
  </div>
</div>
