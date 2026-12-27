/* Penyimpanan Datain versi laptop: database JSON di localStorage browser ini.
   Bentuknya {fields:{id:{...}}, responses:{id:{...}}}. */
if (!window.claude) {
  const KEY = 'datain-db', subs = [];
  const AWAL = {
    fields: {
      nama: { label: 'Nama lengkap', type: 'teks', opts: [], req: true, pos: 1 },
      gender: { label: 'Jenis kelamin', type: 'pilihan', opts: ['Laki-laki', 'Perempuan'], req: false, pos: 2 },
      usia: { label: 'Usia', type: 'angka', opts: [], req: false, pos: 3 }
    },
    responses: {}
  };
  const baca = () => { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : structuredClone(AWAL); };
  const kabari = c => subs.filter(s => s.c === c).forEach(s => s.fn(foto(c)));
  const foto = c => {
    const isi = baca()[c] || {};
    return { docs: Object.keys(isi).sort().map(id => ({ id, exists: true, data: () => isi[id] })), metadata: { fromCache: false } };
  };
  const ubah = async (c, fn) => {
    const db = baca(); db[c] = db[c] || {}; fn(db[c]);
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { throw { code: 'quota_exceeded' }; }
    kabari(c);
  };
  const doc = path => {
    const [c, id] = path.split('/');
    return {
      id,
      set: d => ubah(c, x => { x[id] = d; }),
      update: d => ubah(c, x => { x[id] = { ...x[id], ...d }; }),
      delete: () => ubah(c, x => { delete x[id]; })
    };
  };
  const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const db = { doc, collection: c => ({ doc: () => doc(c + '/' + idBaru()), onSnapshot: fn => { subs.push({ c, fn }); setTimeout(() => fn(foto(c))); } }) };
  addEventListener('storage', e => { if (e.key === KEY) { kabari('fields'); kabari('responses'); } });
  const downloads = { save: async ({ filename, data }) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000); return { status: 'saved' };
  } };
  window.claude = { use: async n => ({ db, downloads })[n] || null };
}
