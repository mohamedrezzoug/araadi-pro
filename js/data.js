const DB = {
  get(k, d) { try { const v = localStorage.getItem('arpro_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('arpro_' + k, JSON.stringify(v)); } catch (e) { toast('تعذر الحفظ'); } }
};
