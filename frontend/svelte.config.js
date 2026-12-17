import adapter from '@sveltejs/adapter-static';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  kit: {
    // adapter-static menghasilkan folder build/ berisi HTML/JS/CSS murni,
    // yang kemudian dibungkus Capacitor menjadi aplikasi Android (Tugas 5).
    adapter: adapter({ pages: 'build', assets: 'build', fallback: 'index.html' }),
  },
};

export default config;
