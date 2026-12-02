
document.addEventListener('DOMContentLoaded',()=>{const t=document.querySelector('.mobile-toggle');const n=document.querySelector('.nav');if(t&&n)t.addEventListener('click',()=>n.classList.toggle('open'));document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());});


// Remove Netlify badge frame if injected
const removeNetlifyBadge = () => {
  const badge = document.getElementById('nl-badge-frame') || document.querySelector('iframe[title*="Netlify"]');
  if (badge) badge.remove();
};
removeNetlifyBadge();
if (window.MutationObserver) {
  new MutationObserver(removeNetlifyBadge).observe(document.documentElement, { childList: true, subtree: true });
}

// Contact form submission -> info@nygenx.com
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (!form || !statusEl) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const origText = btn ? btn.textContent : 'Submit';
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Sending...';
    }
    statusEl.className = 'form-status';
    statusEl.textContent = '';

    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch('https://formsubmit.co/ajax/info@nygenx.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && (json.success === 'true' || json.success === true)) {
        statusEl.className = 'form-status success';
        statusEl.textContent = 'Thank you! Your message has been sent to info@nygenx.com. Our team will contact you within 24 hours.';
        form.reset();
        setTimeout(() => {
          statusEl.className = 'form-status';
          statusEl.textContent = '';
        }, 6000);
      } else {
        throw new Error(json.message || 'Submission failed');
      }
    } catch (err) {
      statusEl.className = 'form-status error';
      statusEl.innerHTML = 'Could not send automatically right now. Please email us directly at <a href="mailto:info@nygenx.com" style="color:inherit;text-decoration:underline;font-weight:700">info@nygenx.com</a>.';
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origText;
      }
    }
  });
});
