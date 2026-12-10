/* English Office — інтерактивність сайту (без залежностей) */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CONFIG = window.EO_CONFIG || {};

  /* ------------------------------------------------ header */
  const header = $('[data-header]');
  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 8);
    mobileBar?.classList.toggle('is-visible', y > 520 && !leadInView && !menuOpen);
  };

  /* ------------------------------------------------ mobile menu */
  const burger = $('[data-burger]');
  const menu = $('[data-mobile-menu]');
  let menuOpen = false;
  const setMenu = (open) => {
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) menu.querySelector('a, button')?.focus({ preventScroll: true });
    onScroll();
  };
  burger?.addEventListener('click', () => setMenu(!menuOpen));
  menu?.addEventListener('click', (e) => { if (e.target.closest('a, [data-lead]')) setMenu(false); });
  window.addEventListener('resize', () => { if (menuOpen && window.innerWidth > 1024) setMenu(false); });

  /* ------------------------------------------------ dropdown */
  $$('[data-dd]').forEach((dd) => {
    const trigger = $('.nav__trigger', dd);
    let timer;
    let pinned = false; // відкрито кліком/клавіатурою: не закривається, коли курсор іде геть
    const set = (open) => { dd.classList.toggle('is-open', open); trigger.setAttribute('aria-expanded', String(open)); if (!open) pinned = false; };
    // Клік після наведення (меню вже відкрите) закріплює його, а не закриває.
    trigger.addEventListener('click', () => { pinned = !pinned; set(pinned); pinned = dd.classList.contains('is-open'); });
    dd.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(timer); set(true); } });
    dd.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !pinned) timer = setTimeout(() => set(false), 160); });
    dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('keydown', (e) => {
      const links = $$('.dropdown__link', dd);
      const i = links.indexOf(document.activeElement);
      if (e.key === 'Escape') { set(false); trigger.focus(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); set(true); links[Math.min(i + 1, links.length - 1)].focus(); }
      if (e.key === 'ArrowUp' && i > -1) { e.preventDefault(); (i === 0 ? trigger : links[i - 1]).focus(); }
    });
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });

  /* ------------------------------------------------ modal (lead form) */
  const modal = $('[data-modal]');
  const modalTitle = $('#modal-title');
  const openLead = (btn) => {
    if (!modal) return;
    const title = btn.dataset.lead || 'Запис на демо-урок';
    const form = $('form', modal);
    modalTitle.textContent = title;
    form.elements.request.value = title;
    form.elements.source.value = btn.dataset.source || '';
    form.elements.note.value = btn.dataset.note || '';
    resetForm(form);
    const td = $('[data-tdialog]');
    if (td && td.open) td.close();
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    setTimeout(() => form.querySelector('input:not([type=hidden]):not([tabindex="-1"])')?.focus(), 60);
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lead]');
    if (btn) { e.preventDefault(); openLead(btn); }
  });
  $('[data-modal-close]')?.addEventListener('click', () => modal.close());
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

  /* ------------------------------------------------ forms */
  const digits = (v) => v.replace(/\D/g, '');
  const formatPhone = (raw) => {
    let d = digits(raw);
    if (!d) return '';
    if (d.startsWith('0')) d = '38' + d;
    else if (d.startsWith('8') && !d.startsWith('38')) d = '3' + d;
    else if (!d.startsWith('38')) d = '380' + d;
    d = d.slice(0, 12);
    const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)];
    let out = '+' + p[0];
    if (p[1]) out += ' (' + p[1];
    if (p[1].length === 3) out += ')';
    if (p[2]) out += ' ' + p[2];
    if (p[3]) out += ' ' + p[3];
    if (p[4]) out += ' ' + p[4];
    return out;
  };

  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Вкажіть, будь ласка, ім’я'),
    phone: (v) => (/^380\d{9}$/.test(digits(v)) ? '' : 'Вкажіть номер у форматі +38 (0XX) XXX XX XX'),
    email: (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Перевірте адресу e-mail'),
  };

  const setError = (input, msg) => {
    const field = input.closest('.field');
    const err = field?.querySelector('.field__error');
    field?.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) {
      err.textContent = msg;
      if (msg) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
    }
    return !msg;
  };
  const validate = (input) => (rules[input.name] ? setError(input, rules[input.name](input.value)) : true);

  function resetForm(form) {
    form.reset();
    $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
    $$('.field__error', form).forEach((e) => (e.textContent = ''));
    $$('input', form).forEach((i) => i.removeAttribute('aria-invalid'));
    const status = $('.lead-form__status', form);
    status.textContent = '';
    status.classList.remove('is-error');
  }

  const utm = (() => {
    const p = new URLSearchParams(location.search);
    const o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach((k) => p.get(k) && (o[k] = p.get(k)));
    try {
      if (Object.keys(o).length) sessionStorage.setItem('eo_utm', JSON.stringify(o));
      return Object.keys(o).length ? o : JSON.parse(sessionStorage.getItem('eo_utm') || '{}');
    } catch { return o; }
  })();

  $$('[data-lead-form]').forEach((form) => {
    const phone = form.elements.phone;
    phone?.addEventListener('focus', () => { if (!phone.value) phone.value = '+38 (0'; });
    phone?.addEventListener('blur', () => { if (digits(phone.value).length <= 3) phone.value = ''; });
    phone?.addEventListener('input', (e) => {
      const deleting = e.inputType && e.inputType.startsWith('delete');
      if (!deleting) phone.value = formatPhone(phone.value);
    });

    $$('input', form).forEach((input) => {
      input.addEventListener('blur', () => { if (input.value) validate(input); });
      input.addEventListener('input', () => { if (input.closest('.field')?.classList.contains('is-invalid')) validate(input); });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = $('.lead-form__status', form);
      const btn = $('button[type=submit]', form);
      const inputs = $$('input', form).filter((i) => rules[i.name]);
      const ok = inputs.map(validate).every(Boolean);
      if (!ok) {
        inputs.find((i) => i.getAttribute('aria-invalid') === 'true')?.focus();
        return;
      }
      if (form.elements.website?.value) return; // honeypot

      const data = Object.fromEntries(new FormData(form).entries());
      delete data.website;
      Object.assign(data, utm, { page: location.pathname, created: new Date().toISOString() });

      btn.setAttribute('aria-busy', 'true');
      status.classList.remove('is-error');
      status.textContent = 'Надсилаємо…';
      try {
        if (CONFIG.formEndpoint) {
          const res = await fetch(CONFIG.formEndpoint, {
            method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data),
          });
          if (!res.ok) throw new Error(String(res.status));
        } else {
          // Демо-режим: бекенд не налаштований (див. README). Зберігаємо заявку локально.
          const list = JSON.parse(localStorage.getItem('eo_leads') || '[]');
          list.push(data);
          localStorage.setItem('eo_leads', JSON.stringify(list));
          await new Promise((r) => setTimeout(r, 500));
        }
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'lead_submit', lead_request: data.request, lead_source: data.source });
        location.href = 'thanks.html';
      } catch (err) {
        status.classList.add('is-error');
        status.innerHTML = 'Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте: <a href="tel:+380675632409">+38 (067) 563 24 09</a>';
      } finally {
        btn.removeAttribute('aria-busy');
      }
    });
  });

  /* ------------------------------------------------ price matrix (викладач → програма → формат) */
  $$('[data-pm]').forEach((root) => {
    const picked = (group) => group?.querySelector('input:checked')?.value || '0';
    const update = () => {
      const t = picked($('[data-pm-teacher]', root));
      $$('[data-pm-progs]', root).forEach((g) => { g.hidden = g.dataset.pmProgs !== t; });
      const p = picked($(`[data-pm-progs="${t}"]`, root));
      $$('[data-pm-fmts]', root).forEach((g) => { g.hidden = g.dataset.pmFmts !== `${t}-${p}`; });
      const f = picked($(`[data-pm-fmts="${t}-${p}"]`, root));
      $$('[data-pm-panel]', root).forEach((pn) => { pn.hidden = pn.dataset.pmPanel !== `${t}-${p}-${f}`; });
    };
    root.addEventListener('change', update);
    update();
  });

  /* ------------------------------------------------ tabs (WAI-ARIA) */
  $$('[data-tabs]').forEach((root) => {
    const list = $('.tabs__list', root);
    const tabs = $$(':scope > .tabs__list > [role="tab"]', root);
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    const select = (tab, focus = false) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      if (!vertical || window.innerWidth <= 1024) tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (next) { e.preventDefault(); select(tabs[(i + next + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      });
    });
  });

  /* ------------------------------------------------ стрічка аватарів викладачів: горизонтальний скрол + стрілки */
  $$('.tabs--avatars').forEach((root) => {
    const list = $('.tabs__list', root);
    const strip = document.createElement('div');
    strip.className = 'tshow-strip';
    list.parentNode.insertBefore(strip, list);
    strip.appendChild(list);
    const mk = (dir, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `tshow-strip__btn tshow-strip__btn--${dir < 0 ? 'prev' : 'next'}`;
      b.setAttribute('aria-label', label);
      b.tabIndex = -1;
      b.innerHTML = '<svg class="icon icon--sm" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + (dir < 0 ? 'M15 6l-6 6 6 6' : 'm9 6 6 6-6 6') + '"/></svg>';
      b.addEventListener('click', () => list.scrollBy({ left: dir * list.clientWidth * 0.75, behavior: reduceMotion ? 'auto' : 'smooth' }));
      strip.appendChild(b);
      return b;
    };
    mk(-1, 'Попередні викладачі');
    mk(1, 'Наступні викладачі');
    const sync = () => {
      strip.classList.toggle('has-prev', list.scrollLeft > 4);
      strip.classList.toggle('has-next', list.scrollLeft < list.scrollWidth - list.clientWidth - 4);
    };
    list.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  /* ------------------------------------------------ reveal on scroll + counters */
  const animateCount = (el) => {
    const end = Number(el.dataset.count);
    if (reduceMotion || !end) return;
    const dur = 1100;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal, [data-draw]').forEach((el) => io.observe(el));
    // зациклені малюнки крутяться лише поки видно на екрані
    const draws = $$('[data-draw]');
    if (draws.length) {
      const dio = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('is-off', !en.isIntersecting)));
      draws.forEach((el) => dio.observe(el));
    }

    const so = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        $$('[data-count]', en.target).forEach(animateCount);
        so.unobserve(en.target);
      });
    }, { threshold: 0.3 });
    $$('[data-stats]').forEach((el) => so.observe(el));
  } else {
    $$('.reveal, [data-draw]').forEach((el) => el.classList.add('is-in'));
  }

  /* ------------------------------------------------ фільтри викладачів */
  const tf = $('[data-tfilters]');
  if (tf) {
    const items = $$('.tgrid .tc');
    const profiles = items;
    const search = $('[data-tf-search]', tf);
    const inputs = $$('[data-tf-input]', tf);
    const countEl = $('[data-tf-count]', tf);
    const resetBtns = $$('[data-tf-reset]');
    const empty = $('[data-tf-empty]');
    const badge = $('[data-tf-badge]', tf);
    const toggle = $('[data-tf-toggle]', tf);
    const groupsEl = $('#tf-groups', tf);
    const has = (attr, vals) => vals.some((v) => ` ${attr} `.includes(` ${v} `));

    const apply = () => {
      const sel = {};
      inputs.forEach((i) => { if (i.checked) (sel[i.name] ||= []).push(i.value); });
      const q = search.value.trim().toLowerCase();
      const active = Object.values(sel).reduce((n, v) => n + v.length, 0) + (q ? 1 : 0);
      items.forEach((el) => {
        const d = el.dataset;
        const ok = (!q || d.name.includes(q))
          && (!sel.level || sel.level.includes(d.level))
          && (!sel.gender || sel.gender.includes(d.gender))
          && (!sel.exp || sel.exp.includes(d.exp))
          && (!sel.skills || has(d.skills, sel.skills))
          && (!sel.certs || has(d.certs, sel.certs));
        el.hidden = !ok;
      });
      const shown = profiles.filter((p) => !p.hidden).length;
      countEl.textContent = shown;
      empty.hidden = shown > 0;
      resetBtns.forEach((b) => { if (b.closest('[data-tfilters]')) b.hidden = active === 0; });
      badge.hidden = active === 0;
      badge.textContent = active;
    };
    inputs.forEach((i) => i.addEventListener('change', apply));
    search.addEventListener('input', apply);
    resetBtns.forEach((b) => b.addEventListener('click', () => {
      inputs.forEach((i) => { i.checked = false; });
      search.value = '';
      apply();
      search.focus();
    }));
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      groupsEl.hidden = !open;
      $('[data-tf-toggle-label]', toggle).textContent = open ? 'Сховати фільтри' : 'Фільтри';
    });
    apply();
  }

  /* ------------------------------------------------ профіль викладача у вікні */
  const tdlg = $('[data-tdialog]');
  if (tdlg) {
    const body = $('[data-tdialog-body]', tdlg);
    const show = (slug) => {
      const src = document.getElementById(slug);
      if (!src) return false;
      const clone = src.cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.remove('reveal');
      $$('[id]', clone).forEach((n) => n.removeAttribute('id'));
      clone.setAttribute('aria-label', src.querySelector('.tprofile__name')?.textContent || 'Викладач');
      clone.removeAttribute('aria-labelledby');
      body.replaceChildren(clone);
      if (!tdlg.open) { if (typeof tdlg.showModal === 'function') tdlg.showModal(); else tdlg.setAttribute('open', ''); }
      tdlg.scrollTop = 0;
      return true;
    };
    $$('[data-tdetail]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (show(a.dataset.tdetail)) history.replaceState(null, '', '#' + a.dataset.tdetail);
    }));
    const close = () => { if (tdlg.open) tdlg.close(); };
    $('[data-tdialog-close]', tdlg).addEventListener('click', close);
    tdlg.addEventListener('click', (e) => { if (e.target === tdlg) close(); });
    tdlg.addEventListener('close', () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); });
    const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); if (h) show(h); };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  /* ------------------------------------------------ блог: рубрики, пошук, «показати ще» */
  const bf = $('[data-bfilter]');
  if (bf) {
    const PAGE = 12;
    const posts = $$('[data-bposts] > .bpost');
    const btns = $$('[data-bcat]', bf);
    const search = $('[data-bsearch]', bf);
    const more = $('[data-bmore]');
    const empty = $('[data-bempty]');
    const status = $('[data-bstatus]');
    const cats = btns.map((b) => b.dataset.bcat).filter(Boolean);
    let cat = '';
    let limit = PAGE;
    const apply = () => {
      const q = search.value.trim().toLowerCase();
      const match = posts.filter((p) => (!cat || p.dataset.cat === cat) && (!q || p.dataset.q.includes(q)));
      posts.forEach((p) => { p.hidden = true; });
      match.slice(0, limit).forEach((p) => { p.hidden = false; });
      more.hidden = match.length <= limit;
      empty.hidden = match.length > 0;
      status.textContent = match.length ? `Показано ${Math.min(limit, match.length)} з ${match.length}` : '';
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bcat === cat)));
    };
    const setCat = (c, push) => {
      cat = cats.includes(c) ? c : '';
      limit = PAGE;
      if (push) history.replaceState(null, '', cat ? `#${cat}` : location.pathname);
      apply();
    };
    btns.forEach((b) => b.addEventListener('click', () => setCat(b.dataset.bcat, true)));
    search.addEventListener('input', () => { limit = PAGE; apply(); });
    more.addEventListener('click', () => {
      const firstNew = posts.filter((p) => p.hidden)[0];
      limit += PAGE;
      apply();
      firstNew?.querySelector('a')?.focus({ preventScroll: true });
    });
    window.addEventListener('hashchange', () => setCat(location.hash.slice(1), false));
    setCat(location.hash.slice(1), false);
  }

  /* ------------------------------------------------ зміст статті: активний розділ */
  const toc = $$('.art-toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    const map = new Map(toc.map((a) => [a.getAttribute('href').slice(1), a]));
    const to = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        toc.forEach((a) => a.classList.remove('is-active'));
        map.get(en.target.id)?.classList.add('is-active');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((a, id) => { const el = document.getElementById(id); if (el) to.observe(el); });
  }

  /* ------------------------------------------------ mobile CTA bar */
  const mobileBar = $('[data-mobile-bar]');
  let leadInView = false;
  if ('IntersectionObserver' in window) {
    const targets = $$('.lead, .site-footer');
    const visible = new Set();
    const lo = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      leadInView = visible.size > 0;
      onScroll();
    });
    targets.forEach((t) => lo.observe(t));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------ promo countdown */
  $$('[data-promo-days]').forEach((el) => {
    const now = new Date();
    const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    const days = Math.ceil((end - now) / 864e5);
    if (days < 1 || days > 45) return;
    const n = days % 100;
    const n1 = days % 10;
    const word = n > 10 && n < 20 ? 'днів' : n1 === 1 ? 'день' : n1 > 1 && n1 < 5 ? 'дні' : 'днів';
    el.textContent = ` · залишилось ${days} ${word}`;
  });

  /* ------------------------------------------------ video facade */
  $$('[data-video]').forEach((box) => {
    $('.video__btn', box)?.addEventListener('click', () => {
      const id = box.dataset.video;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = `Відео English Office: ${box.dataset.title || 'методика таблиць'}`;
      iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      box.replaceChildren(iframe);
    });
  });

  /* ------------------------------------------------ collapsible text */
  $$('[data-collapse-toggle]').forEach((btn) => {
    const target = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      target.classList.toggle('is-open', open);
      btn.querySelector('span').textContent = open ? 'Згорнути' : 'Читати ще';
    });
  });

  /* ------------------------------------------------ horizontal scroll (кейси) */
  $$('[data-scroll-track]').forEach((track) => {
    const name = track.dataset.scrollTrack;
    const btns = $$(`[data-scroll="${name}"]`);
    const sync = () => {
      const overflow = track.scrollWidth - track.clientWidth > 4;
      btns.forEach((b) => (b.closest('.cases__nav').hidden = !overflow));
      if (!overflow) return;
      btns[0].disabled = track.scrollLeft < 4;
      btns[1].disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
    };
    btns.forEach((b) => b.addEventListener('click', () => {
      const card = track.firstElementChild;
      track.scrollBy({ left: Number(b.dataset.dir) * (card.offsetWidth + 12), behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });
})();
