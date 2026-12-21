// Enable motion enhancements only when JS is active and reduced motion is not preferred
const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReducedMotion) {
  document.documentElement.classList.add('js-motion');
  document.documentElement.classList.add('js-loading');
}

// Parse CSS time value (e.g. "0.7s" or "700ms") from :root single timing setting
const parseCssMs = (varName, fallbackMs) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  if (!raw) return fallbackMs;
  if (raw.endsWith('ms')) return parseFloat(raw) || fallbackMs;
  if (raw.endsWith('s')) return (parseFloat(raw) * 1000) || fallbackMs;
  return fallbackMs;
};

document.addEventListener('DOMContentLoaded', () => {
  // Page loading screen controller (always hides, skips on reduced motion)
  const loader = document.querySelector('.page-loader');
  const finishLoading = () => {
    document.documentElement.classList.remove('js-loading');
    if (!loader) return;
    loader.classList.add('is-hiding');
    const fadeMs = parseCssMs('--loader-fade', 200);
    setTimeout(() => {
      loader.remove();
    }, fadeMs + 40);
  };

  if (loader) {
    if (prefersReducedMotion) {
      finishLoading();
    } else {
      const holdMs = parseCssMs('--loader-duration', 700);
      setTimeout(finishLoading, holdMs);
    }
  } else {
    document.documentElement.classList.remove('js-loading');
  }
  // Mobile menu toggle (smooth open/close)
  const toggle = document.querySelector('.mobile-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Footer copyright year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Top gradient scroll-progress bar + header scroll shadow
  const header = document.querySelector('.header');
  let progressBar = document.querySelector('.scroll-progress');
  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);
  }

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) {
      header.classList.toggle('scrolled', scrollTop > 12);
    }
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  };
  updateScrollUI();
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });

  // Our Approach: Vertical timeline scroll fill
  const timeline = document.querySelector('.v-timeline');
  const timelineFill = document.querySelector('.v-timeline-fill');
  if (timeline && timelineFill && !prefersReducedMotion) {
    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const viewH = window.innerHeight || 800;
      const total = rect.height;
      const progress = total > 0 ? Math.min(1, Math.max(0.1, (viewH * 0.65 - rect.top) / total)) : 1;
      timelineFill.style.transform = `scaleY(${progress})`;
    };
    updateTimeline();
    window.addEventListener('scroll', updateTimeline, { passive: true });
  }

  // Our Expertise: Tabbed skill panels
  document.querySelectorAll('.skill-tabs').forEach((tabsRoot) => {
    const buttons = tabsRoot.querySelectorAll('.tab-btn');
    const panels = tabsRoot.querySelectorAll('.tab-panel');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.tab;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.id === targetId));
      });
    });
  });

  // Scroll reveal for sections and staggered cards
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealTargets = [];
    document.querySelectorAll('section.section, .cta, .browser-mockup').forEach((sec) => {
      sec.classList.add('reveal');
      revealTargets.push(sec);
    });
    document.querySelectorAll('.grid, .service-rows').forEach((grid) => {
      Array.from(grid.children).forEach((card, idx) => {
        card.classList.add('reveal');
        card.style.setProperty('--stagger', String(idx));
        revealTargets.push(card);
      });
    });

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));

    // Delivery framework list (.vp-item) lights up one by one
    document.querySelectorAll('.visual-panel').forEach((panel) => {
      const items = panel.querySelectorAll('.vp-item');
      if (!items.length) return;
      const vpObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            items.forEach((item, idx) => {
              setTimeout(() => {
                item.classList.add('is-lit');
                setTimeout(() => item.classList.remove('is-lit'), 1100);
              }, idx * 320);
            });
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.35 }
      );
      vpObserver.observe(panel);
    });

    // Count-up animation for numbers & stats
    const countTargets = document.querySelectorAll('.stat strong, .number, .art-card .chip, .vp-pill');
    const countObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          obs.unobserve(el);
          if (el.dataset.counted) return;
          el.dataset.counted = '1';

          const text = el.textContent;
          const match = text.match(/(\d+(?:\.\d+)?)/);
          if (!match) return;

          const numStr = match[1];
          const target = parseFloat(numStr);
          if (!Number.isFinite(target) || target === 0) return;

          const startIdx = match.index;
          const prefix = text.slice(0, startIdx);
          const suffix = text.slice(startIdx + numStr.length);
          const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
          const padLen = !numStr.includes('.') && numStr.startsWith('0') ? numStr.length : 0;
          const duration = 850;
          const startTime = performance.now();

          const step = (now) => {
            const p = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const current = target * eased;
            let formatted = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
            if (padLen > 0) formatted = formatted.padStart(padLen, '0');
            el.textContent = prefix + formatted + suffix;
            if (p < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = text;
            }
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.4 }
    );
    countTargets.forEach((el) => {
      if (/\d/.test(el.textContent)) countObserver.observe(el);
    });
  }

  // Subtle 3D tilt on cards (desktop fine pointer only)
  const canTilt =
    !prefersReducedMotion &&
    window.matchMedia &&
    window.matchMedia('(pointer: fine)').matches &&
    window.innerWidth > 960;

  if (canTilt) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotX = (-y * 5).toFixed(2);
        const rotY = (x * 5).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-5px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Contact form submission -> info@nygenx.com
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (form && statusEl) {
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
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && (json.success === 'true' || json.success === true)) {
          statusEl.className = 'form-status success';
          statusEl.textContent =
            'Thank you! Your message has been sent to info@nygenx.com. Our team will contact you within 24 hours.';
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
        statusEl.innerHTML =
          'Could not send automatically right now. Please email us directly at <a href="mailto:info@nygenx.com" style="color:inherit;text-decoration:underline;font-weight:700">info@nygenx.com</a>.';
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = origText;
        }
      }
    });
  }
});

// Remove Netlify badge frame if injected
const removeNetlifyBadge = () => {
  const badge = document.getElementById('nl-badge-frame') || document.querySelector('iframe[title*="Netlify"]');
  if (badge) badge.remove();
};
removeNetlifyBadge();
if (window.MutationObserver) {
  new MutationObserver(removeNetlifyBadge).observe(document.documentElement, { childList: true, subtree: true });
}
