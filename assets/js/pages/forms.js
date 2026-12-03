/* Styling-call and contact forms. Requests are stored in this browser only
 * (keys: vw-styling-requests, vw-contact-messages) until a backend / email service is connected. */
(function () {
  'use strict';
  const VW = window.VW;
  const { $, $$ } = VW;

  function wire(formId, storeKey, successId, onValid) {
    const form = $(formId);
    if (!form) return;
    form.addEventListener('input', e => { const f = e.target.closest('.field'); if (f) f.classList.remove('invalid'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let firstBad = null;
      $$('input, textarea, select', form).forEach(f => {
        f.value = f.value.trim();
        const ok = f.checkValidity();
        f.closest('.field').classList.toggle('invalid', !ok);
        if (!ok && !firstBad) firstBad = f;
      });
      if (firstBad) { firstBad.focus(); VW.toast('Please check the highlighted fields.'); return; }
      const list = VW.store.get(storeKey, []);
      list.push({ id: Date.now().toString(36), status: 'new', ...Object.fromEntries(new FormData(form)), at: new Date().toISOString() });
      VW.store.set(storeKey, list);
      form.classList.add('hidden');
      $(successId).classList.remove('hidden');
      $(successId).classList.add('flex');
      if (onValid) onValid();
    });
  }
  wire('#styling-form', 'vw-styling-requests', '#styling-success');
  wire('#contact-form', 'vw-contact-messages', '#contact-success');

  // Pre-select a saree when arriving from a product page (?saree=vw-01)
  const pre = new URLSearchParams(location.search).get('saree');
  const sel = $('#styling-saree');
  if (sel) {
    sel.innerHTML = '<option value="">Not sure yet</option>' + VW.SAREES.map(s => `<option value="${s.id}">${VW.esc(s.name)}</option>`).join('');
    if (pre && VW.byId(pre)) sel.value = pre;
  }
  // Min date for call booking = today
  const date = $('#styling-date');
  if (date) date.min = new Date().toISOString().slice(0, 10);
})();
