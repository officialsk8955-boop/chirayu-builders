/* ==========================================================================
   Chirayu Builders & Developers — Interactive Controller (EN / HI)
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.CHIRAYU_DATA;
  const CLOUD = window.CHIRAYU_CLOUD;
  const RATINGS_STORAGE_KEY = 'chirayu_visitor_ratings_v1';
  const SOCIAL_STORAGE_KEY = 'chirayu_social_links_v1';
  const state = {
    lang: localStorage.getItem('chirayu_lang') || 'en',
    filterStatus: 'all',
    filterType: 'all',
    activeProjectId: null,
    activeVariantIndex: 0,
    activeAmenityIndex: 0,
    selectedStars: 0,
    hoveredStars: 0,
    projects: [...DATA.projects],
    visitorRatings: [],
    siteOverrides: CLOUD ? CLOUD.getLocalSiteOverrides() : {}
  };

  /* --------------------------------------------------------------------------
     Utility Helpers
     -------------------------------------------------------------------------- */
  function getOverrideValue(path) {
    const parts = path.split('.');
    let node = state.siteOverrides && state.siteOverrides[state.lang];
    for (const part of parts) {
      if (node && Object.prototype.hasOwnProperty.call(node, part) && node[part] !== '') {
        node = node[part];
      } else {
        return undefined;
      }
    }
    return node;
  }

  function t(path) {
    const override = getOverrideValue(path);
    if (override !== undefined) return override;
    const parts = path.split('.');
    let node = DATA.translations[state.lang];
    for (const part of parts) {
      if (node && Object.prototype.hasOwnProperty.call(node, part)) {
        node = node[part];
      } else {
        return path;
      }
    }
    return node;
  }

  function formatINR(amount) {
    return '₹' + Math.round(amount).toLocaleString('en-IN');
  }

  function formatIndianCompact(amount) {
    const isHi = state.lang === 'hi';
    if (amount >= 10000000) {
      const cr = (amount / 10000000).toFixed(2);
      return `₹${cr} ${isHi ? 'करोड़' : 'Cr'}`;
    }
    const lakh = (amount / 100000).toFixed(2);
    return `₹${lakh} ${isHi ? 'लाख' : 'Lakhs'}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* --------------------------------------------------------------------------
     Language Switching & Static Text Sync
     -------------------------------------------------------------------------- */
  function applyTranslations() {
    document.documentElement.lang = state.lang === 'hi' ? 'hi' : 'en';
    document.title = t('pageTitle');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = t(key);
      if (typeof val === 'string') {
        el.setAttribute('placeholder', val);
      }
    });

    // Sync language buttons
    document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
      const btnLang = btn.getAttribute('data-lang-switch');
      btn.classList.toggle('is-active', btnLang === state.lang);
      btn.setAttribute('aria-pressed', btnLang === state.lang ? 'true' : 'false');
    });

    renderHeroMetrics();
    applySiteMediaOverrides();
    renderSocialBars();
    renderFilters();
    renderProjects();
    renderPillars();
    renderAmenities();
    renderRatingsDashboard();
    populateRatingTopics();
    syncStarPickerUI();
    renderTestimonials();
    renderFaqs();
    renderContactDetails();
    renderFooterProjects();
    populateProjectSelect();
    updateEmiCalculator();

    if (state.activeProjectId) {
      renderModalContent(state.activeProjectId);
    }
  }

  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'hi') return;
    state.lang = lang;
    localStorage.setItem('chirayu_lang', lang);
    applyTranslations();
  }

  /* --------------------------------------------------------------------------
     Social & Website Links Manager (Instagram, YouTube, Website)
     -------------------------------------------------------------------------- */
  function applySiteMediaOverrides() {
    const media = (state.siteOverrides && state.siteOverrides.media) || {};
    const heroImg = document.getElementById('hero-showcase-img');
    const aboutImg = document.getElementById('about-showcase-img');
    const clubImg = document.getElementById('club-showcase-img');
    if (heroImg && media.hero) heroImg.src = media.hero;
    if (aboutImg && media.about) aboutImg.src = media.about;
    if (clubImg && media.club) clubImg.src = media.club;
  }

  function loadSocialLinks() {
    const defaults = DATA.defaultSocialLinks || { instagram: '', youtube: '', website: '', phone: '6377764829' };
    const cmsSocial = (state.siteOverrides && state.siteOverrides.social) || {};
    try {
      const raw = localStorage.getItem(SOCIAL_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        instagram: typeof parsed.instagram === 'string' && parsed.instagram ? parsed.instagram : cmsSocial.instagram || defaults.instagram,
        youtube: typeof parsed.youtube === 'string' && parsed.youtube ? parsed.youtube : cmsSocial.youtube || defaults.youtube,
        website: typeof parsed.website === 'string' && parsed.website ? parsed.website : cmsSocial.website || defaults.website,
        phone: (typeof parsed.phone === 'string' && parsed.phone) || cmsSocial.phone || defaults.phone
      };
    } catch (e) {
      return { ...defaults, ...cmsSocial };
    }
  }

  function normalizePhoneDigits(raw) {
    const val = (raw || '').trim();
    if (!val) return '';
    let digits = val.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
  }

  function formatDisplayPhone(digits) {
    if (!digits || digits.length !== 10) return digits || '';
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  function normalizeSocialUrl(raw, platform) {
    const val = (raw || '').trim();
    if (!val) return '';
    if (/^(javascript|data|vbscript):/i.test(val)) return null;

    if (val.startsWith('@')) {
      const handle = val.slice(1).replace(/\s+/g, '');
      if (!handle) return null;
      if (platform === 'instagram') return `https://www.instagram.com/${handle}/`;
      if (platform === 'youtube') return `https://www.youtube.com/@${handle}`;
      return null;
    }

    const withProto = /^https?:\/\//i.test(val) ? val : `https://${val}`;
    try {
      const urlObj = new URL(withProto);
      if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') return null;
      if (!urlObj.hostname || !urlObj.hostname.includes('.')) return null;
      return urlObj.toString();
    } catch (e) {
      return null;
    }
  }

  function renderSocialBars() {
    const links = loadSocialLinks();
    const icons = {
      instagram:
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
      youtube:
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none"/></svg>',
      website:
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
      phone:
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
      edit:
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>'
    };

    const items = [
      { key: 'instagram', cls: 'social-pill--insta', label: t('social.instagram'), url: links.instagram },
      { key: 'youtube', cls: 'social-pill--yt', label: t('social.youtube'), url: links.youtube },
      { key: 'website', cls: 'social-pill--web', label: t('social.website'), url: links.website }
    ];

    const buildButtons = (includeLabel) => {
      const labelHtml = includeLabel
        ? `<span class="social-bar-label">${escapeHtml(t('social.connectLabel'))}</span>`
        : '';
      const itemHtml = items
        .map((item) => {
          const dot = item.url ? '<span class="social-live-dot" aria-hidden="true"></span>' : '';
          if (item.url) {
            return `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="social-pill ${item.cls}" data-social-platform="${item.key}">${icons[item.key]}<span>${escapeHtml(item.label)}</span>${dot}</a>`;
          }
          return `<button type="button" class="social-pill ${item.cls}" data-open-social-modal="${item.key}">${icons[item.key]}<span>${escapeHtml(item.label)}</span></button>`;
        })
        .join('');
      const phoneDigits = normalizePhoneDigits(links.phone) || '6377764829';
      const callHtml = `<a href="tel:+91${phoneDigits}" class="social-pill social-pill--call" data-direct-call="true">${icons.phone}<span>${escapeHtml(t('social.callPrefix'))} • ${escapeHtml(formatDisplayPhone(phoneDigits))}</span></a>`;
      const editBtn = `<button type="button" class="social-pill social-pill--edit" data-open-social-modal="instagram">${icons.edit}<span>${escapeHtml(t('social.editBtn'))}</span></button>`;
      return labelHtml + itemHtml + callHtml + editBtn;
    };

    const heroBar = document.getElementById('hero-social-bar');
    if (heroBar) heroBar.innerHTML = buildButtons(true);

    const footerBar = document.getElementById('footer-social-bar');
    if (footerBar) footerBar.innerHTML = buildButtons(false);
  }

  function openSocialModal(focusPlatform) {
    const links = loadSocialLinks();
    const instaInput = document.getElementById('social-input-instagram');
    const ytInput = document.getElementById('social-input-youtube');
    const webInput = document.getElementById('social-input-website');
    const phoneInput = document.getElementById('social-input-phone');
    const errEl = document.getElementById('err-social-url');
    const successEl = document.getElementById('social-save-success');

    if (instaInput) instaInput.value = links.instagram;
    if (ytInput) ytInput.value = links.youtube;
    if (webInput) webInput.value = links.website;
    if (phoneInput) phoneInput.value = links.phone || '6377764829';
    if (errEl) errEl.textContent = '';
    if (successEl) successEl.classList.remove('is-visible');

    const backdrop = document.getElementById('social-modal');
    if (backdrop) {
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    const focusMap = { instagram: instaInput, youtube: ytInput, website: webInput };
    if (focusMap[focusPlatform]) {
      setTimeout(() => focusMap[focusPlatform].focus(), 50);
    }
  }

  function closeSocialModal() {
    const backdrop = document.getElementById('social-modal');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  function initSocialModal() {
    const form = document.getElementById('social-links-form');
    const closeBtn = document.getElementById('social-modal-close');
    const backdrop = document.getElementById('social-modal');

    if (closeBtn) closeBtn.addEventListener('click', closeSocialModal);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeSocialModal();
      });
    }

    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawInsta = document.getElementById('social-input-instagram').value;
      const rawYt = document.getElementById('social-input-youtube').value;
      const rawWeb = document.getElementById('social-input-website').value;
      const rawPhone = document.getElementById('social-input-phone').value;
      const errEl = document.getElementById('err-social-url');
      const successEl = document.getElementById('social-save-success');
      const successText = document.getElementById('social-save-text');

      errEl.textContent = '';
      successEl.classList.remove('is-visible');

      const instaUrl = normalizeSocialUrl(rawInsta, 'instagram');
      const ytUrl = normalizeSocialUrl(rawYt, 'youtube');
      const webUrl = normalizeSocialUrl(rawWeb, 'website');
      const phoneDigits = rawPhone.trim() ? normalizePhoneDigits(rawPhone) : '6377764829';

      if (instaUrl === null || ytUrl === null || webUrl === null || phoneDigits === null) {
        errEl.textContent = t('social.invalidUrlMsg');
        return;
      }

      try {
        localStorage.setItem(
          SOCIAL_STORAGE_KEY,
          JSON.stringify({ instagram: instaUrl, youtube: ytUrl, website: webUrl, phone: phoneDigits })
        );
      } catch (err) {
        // Ignore storage error gracefully
      }

      renderSocialBars();
      renderContactDetails();
      if (successText) successText.textContent = t('social.savedMsg');
      successEl.classList.add('is-visible');
    });
  }

  /* --------------------------------------------------------------------------
     Render Dynamic Sections
     -------------------------------------------------------------------------- */
  function renderHeroMetrics() {
    const container = document.getElementById('hero-metrics');
    if (!container) return;
    const metrics = t('hero.metrics');
    container.innerHTML = metrics
      .map(
        (m) => `
        <div class="metric-item">
          <div class="metric-value">${escapeHtml(m.value)}</div>
          <div class="metric-label">${escapeHtml(m.label)}</div>
        </div>`
      )
      .join('');
  }

  function renderFilters() {
    const statusWrap = document.getElementById('status-filters');
    const typeWrap = document.getElementById('type-filters');
    const statuses = DATA.translations[state.lang].projects.statuses;
    const types = DATA.translations[state.lang].projects.types;

    if (statusWrap) {
      const label = `<span class="filter-label">${escapeHtml(t('projects.filterStatusLabel'))}</span>`;
      const btns = Object.entries(statuses)
        .map(
          ([key, text]) => `
          <button type="button" class="filter-pill ${state.filterStatus === key ? 'is-active' : ''}" data-status="${key}">
            ${escapeHtml(text)}
          </button>`
        )
        .join('');
      statusWrap.innerHTML = label + btns;
    }

    if (typeWrap) {
      const label = `<span class="filter-label">${escapeHtml(t('projects.filterTypeLabel'))}</span>`;
      const btns = Object.entries(types)
        .map(
          ([key, text]) => `
          <button type="button" class="filter-pill filter-pill--subtle ${state.filterType === key ? 'is-active' : ''}" data-type="${key}">
            ${escapeHtml(text)}
          </button>`
        )
        .join('');
      typeWrap.innerHTML = label + btns;
    }
  }

  function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    const filtered = state.projects.filter((proj) => {
      const matchStatus = state.filterStatus === 'all' || proj.status === state.filterStatus;
      const matchType = state.filterType === 'all' || proj.type === state.filterType;
      return matchStatus && matchType;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-projects">
          <p style="margin-bottom:18px;color:var(--text-muted);">${escapeHtml(t('projects.emptyMsg'))}</p>
          <button type="button" class="btn btn--dark" id="reset-filters-btn">${escapeHtml(t('projects.resetBtn'))}</button>
        </div>`;
      const resetBtn = document.getElementById('reset-filters-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.filterStatus = 'all';
          state.filterType = 'all';
          renderFilters();
          renderProjects();
        });
      }
      return;
    }

    const statusMap = DATA.translations[state.lang].projects.statuses;
    const specKeys = DATA.translations[state.lang].projects.specKeys;

    grid.innerHTML = filtered
      .map((proj) => {
        const badgeClass =
          proj.status === 'ready'
            ? 'status-badge--ready'
            : proj.status === 'progress'
              ? 'status-badge--progress'
              : 'status-badge--launch';

        return `
        <article class="project-card" data-project-id="${proj.id}">
          <div class="project-media">
            <img src="${proj.image}" alt="${escapeHtml(proj.name[state.lang])}" loading="lazy" />
            <div class="project-badges">
              <span class="status-badge ${badgeClass}">${escapeHtml(statusMap[proj.status])}</span>
              <span class="rera-chip">${escapeHtml(proj.rera)}</span>
            </div>
          </div>
          <div class="project-body">
            <div class="project-location">${escapeHtml(proj.location[state.lang])}</div>
            <h3 class="project-title">${escapeHtml(proj.name[state.lang])}</h3>
            <p class="project-desc">${escapeHtml(proj.desc[state.lang])}</p>

            <div class="project-specs-row">
              <div class="spec-cell">
                <span class="spec-key">${escapeHtml(specKeys.config)}</span>
                <span class="spec-val">${escapeHtml(proj.config[state.lang])}</span>
              </div>
              <div class="spec-cell">
                <span class="spec-key">${escapeHtml(specKeys.area)}</span>
                <span class="spec-val">${escapeHtml(proj.area[state.lang])}</span>
              </div>
              <div class="spec-cell">
                <span class="spec-key">${escapeHtml(specKeys.price)}</span>
                <span class="spec-val">${escapeHtml(proj.price[state.lang])}</span>
              </div>
            </div>

            <div class="project-highlights">
              ${proj.highlights[state.lang].map((h) => `<span class="highlight-tag">${escapeHtml(h)}</span>`).join('')}
            </div>

            <div class="project-actions">
              <button type="button" class="btn btn--outline-dark btn--sm" data-open-project="${proj.id}">
                ${escapeHtml(t('projects.btnDetails'))}
              </button>
              <button type="button" class="btn btn--primary btn--sm" data-enquire-project="${proj.id}">
                ${escapeHtml(t('projects.btnEnquire'))}
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderPillars() {
    const grid = document.getElementById('pillars-grid');
    if (!grid) return;

    const icons = [
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>',
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>',
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>'
    ];

    const pillars = DATA.translations[state.lang].about.pillars;
    grid.innerHTML = pillars
      .map(
        (p, idx) => `
        <div class="pillar-card">
          <div class="pillar-icon">${icons[idx % icons.length]}</div>
          <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
          <p class="pillar-desc">${escapeHtml(p.desc)}</p>
        </div>`
      )
      .join('');
  }

  function renderAmenities() {
    const list = document.getElementById('amenity-list');
    if (!list) return;
    const amenities = DATA.translations[state.lang].lifestyle.amenities;
    list.innerHTML = amenities
      .map(
        (item, idx) => `
        <button type="button" class="amenity-card ${state.activeAmenityIndex === idx ? 'is-active' : ''}" data-amenity-idx="${idx}">
          <div class="amenity-card-head">
            <span class="amenity-tag">${escapeHtml(item.tag)}</span>
            <span style="color:var(--gold-400);font-size:0.8rem;">0${idx + 1}</span>
          </div>
          <div class="amenity-title">${escapeHtml(item.title)}</div>
          <p class="amenity-desc">${escapeHtml(item.desc)}</p>
        </button>`
      )
      .join('');
  }

  function loadVisitorRatings() {
    try {
      const raw = localStorage.getItem(RATINGS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveVisitorRatings(list) {
    try {
      localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // Ignore storage quota errors gracefully
    }
  }

  function getAllReviews() {
    return [...state.visitorRatings, ...DATA.testimonials];
  }

  function renderStarString(count) {
    const full = Math.max(0, Math.min(5, Math.round(count)));
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  }

  function renderRatingsDashboard() {
    const reviews = getAllReviews();
    const total = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    const avg = total > 0 ? (sum / total).toFixed(1) : '5.0';

    const heroScoreEl = document.getElementById('hero-rating-score');
    if (heroScoreEl) {
      heroScoreEl.textContent = `${avg} / 5 (${total})`;
    }

    const avgNumEl = document.getElementById('rating-avg-num');
    const avgStarsEl = document.getElementById('rating-avg-stars');
    const totalTextEl = document.getElementById('rating-total-text');
    const barsEl = document.getElementById('rating-bars');

    if (avgNumEl) avgNumEl.textContent = avg;
    if (avgStarsEl) avgStarsEl.textContent = renderStarString(Math.round(Number(avg)));
    if (totalTextEl) totalTextEl.textContent = `${total} ${t('ratings.reviewsCountSuffix')}`;

    if (barsEl) {
      barsEl.innerHTML = [5, 4, 3, 2, 1]
        .map((star) => {
          const count = reviews.filter((r) => Number(r.rating) === star).length;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return `
            <div class="rating-bar-row">
              <span>${star} ★</span>
              <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${pct}%;"></div></div>
              <span style="text-align:right;">${count}</span>
            </div>`;
        })
        .join('');
    }
  }

  function populateRatingTopics() {
    const select = document.getElementById('rating-topic');
    if (!select) return;
    const prevIdx = select.selectedIndex >= 0 ? select.selectedIndex : 0;
    const topics = DATA.translations[state.lang].ratings.topics;
    select.innerHTML = topics.map((label, idx) => `<option value="${idx}">${escapeHtml(label)}</option>`).join('');
    if (prevIdx < topics.length) {
      select.selectedIndex = prevIdx;
    }
  }

  function syncStarPickerUI() {
    const activeVal = state.hoveredStars || state.selectedStars;
    document.querySelectorAll('#star-picker .star-btn').forEach((btn) => {
      const val = Number(btn.getAttribute('data-rate-star'));
      btn.classList.toggle('is-active', state.selectedStars >= val);
      btn.classList.toggle('is-hovered', state.hoveredStars >= val);
      btn.setAttribute('aria-pressed', state.selectedStars === val ? 'true' : 'false');
    });
    const textEl = document.getElementById('star-picker-text');
    if (textEl) {
      const labels = DATA.translations[state.lang].ratings.ratingLabels;
      textEl.textContent = labels[activeVal] || labels[0];
    }
  }

  function renderTestimonials() {
    const grid = document.getElementById('testimonials-grid');
    if (!grid) return;
    const reviews = getAllReviews();
    grid.innerHTML = reviews
      .map((item) => {
        const quote = typeof item.quote === 'string' ? item.quote : item.quote[state.lang];
        const name = typeof item.name === 'string' ? item.name : item.name[state.lang];
        const meta =
          typeof item.meta === 'string'
            ? item.meta
            : item.meta.topicIdx !== undefined
              ? t('ratings.visitorMetaPrefix') +
                (DATA.translations[state.lang].ratings.topics[item.meta.topicIdx] || '')
              : item.meta[state.lang];
        const stars = renderStarString(item.rating || 5);
        return `
        <article class="testimonial-card">
          <div>
            <div class="card-stars" aria-label="${item.rating || 5} out of 5 stars">${stars}</div>
            <div class="quote-mark">“</div>
            <p class="testimonial-quote">${escapeHtml(quote)}</p>
          </div>
          <div class="testimonial-author">
            <div class="author-name">${escapeHtml(name)}</div>
            <div class="author-meta">${escapeHtml(meta)}</div>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderFaqs() {
    const list = document.getElementById('faq-list');
    if (!list) return;
    list.innerHTML = DATA.faqs
      .map(
        (item, idx) => `
        <div class="faq-item ${idx === 0 ? 'is-open' : ''}">
          <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
            <span>${escapeHtml(item.q[state.lang])}</span>
            <svg class="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>
          <div class="faq-panel">${escapeHtml(item.a[state.lang])}</div>
        </div>`
      )
      .join('');
  }

  function renderContactDetails() {
    const wrap = document.getElementById('contact-info-list');
    if (!wrap) return;
    const icons = [
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>'
    ];
    const details = DATA.translations[state.lang].contact.details;
    const ovLang = (state.siteOverrides && state.siteOverrides[state.lang]) || {};
    const customEmail = state.siteOverrides && state.siteOverrides.email;
    const links = loadSocialLinks();
    const phoneDigits = normalizePhoneDigits(links.phone) || '6377764829';
    wrap.innerHTML = details
      .map((d, idx) => {
        let displayVal = d.value;
        if (idx === 0 && ovLang.contactAddress) displayVal = ovLang.contactAddress;
        if (idx === 1 && ovLang.contactHours) displayVal = ovLang.contactHours;
        if (idx === 2 && customEmail) displayVal = customEmail;

        const valHtml = d.isPhoneRow
          ? `<a href="tel:+91${phoneDigits}" class="contact-call-link">${escapeHtml(formatDisplayPhone(phoneDigits))}</a> • ${escapeHtml(displayVal)}`
          : escapeHtml(displayVal);
        return `
        <div class="info-row">
          <div class="info-icon">${icons[idx % icons.length]}</div>
          <div>
            <div class="info-label">${escapeHtml(d.label)}</div>
            <div class="info-val">${valHtml}</div>
          </div>
        </div>`;
      })
      .join('');
  }

  function renderFooterProjects() {
    const list = document.getElementById('footer-projects-list');
    if (!list) return;
    list.innerHTML = state.projects
      .map(
        (p) => `<li><a href="#projects" data-open-project="${p.id}">${escapeHtml(p.name[state.lang])}</a></li>`
      )
      .join('');
  }

  function populateProjectSelect() {
    const select = document.getElementById('visit-project');
    if (!select) return;
    const currentVal = select.value;
    select.innerHTML = state.projects
      .map((p) => `<option value="${p.id}">${escapeHtml(p.name[state.lang])} — ${escapeHtml(p.config[state.lang])}</option>`)
      .join('');
    if (currentVal && state.projects.some((p) => p.id === currentVal)) {
      select.value = currentVal;
    }
  }

  /* --------------------------------------------------------------------------
     Project Detail Modal & Architectural Floor Plan Schematic
     -------------------------------------------------------------------------- */
  function buildFloorPlanSvg(variantLabel) {
    const isVilla = /villa|estate/i.test(variantLabel);
    const isFour = /4\s*BHK|5\s*BHK/i.test(variantLabel);
    return `
      <svg viewBox="0 0 320 210" style="width:100%;height:auto;display:block;" aria-label="Architectural Floor Plan Schematic">
        <rect x="8" y="8" width="304" height="194" fill="#FAF8F3" stroke="#191B1F" stroke-width="2"/>
        <!-- Living & Dining Core -->
        <rect x="96" y="34" width="128" height="106" fill="#F2ECE0" stroke="#9B7837" stroke-width="1.4"/>
        <text x="160" y="82" text-anchor="middle" font-size="11" font-weight="700" fill="#17191D">LIVING & DINING</text>
        <text x="160" y="98" text-anchor="middle" font-size="9" fill="#565A62">${isVilla ? 'Double-Height Court' : 'Open Deck Access'}</text>

        <!-- Master Bedroom -->
        <rect x="14" y="14" width="76" height="86" fill="#FFFFFF" stroke="#191B1F" stroke-width="1.2"/>
        <text x="52" y="55" text-anchor="middle" font-size="9.5" font-weight="600" fill="#17191D">MASTER</text>
        <text x="52" y="68" text-anchor="middle" font-size="8.5" fill="#565A62">SUITE</text>

        <!-- Bedroom 2 -->
        <rect x="14" y="106" width="76" height="72" fill="#FFFFFF" stroke="#191B1F" stroke-width="1.2"/>
        <text x="52" y="144" text-anchor="middle" font-size="9" font-weight="600" fill="#17191D">BEDROOM 2</text>

        <!-- Kitchen & Utility -->
        <rect x="230" y="14" width="76" height="66" fill="#FFFFFF" stroke="#191B1F" stroke-width="1.2"/>
        <text x="268" y="49" text-anchor="middle" font-size="9" font-weight="600" fill="#17191D">KITCHEN</text>

        <!-- Bedroom 3 / Study -->
        <rect x="230" y="86" width="76" height="92" fill="#FFFFFF" stroke="#191B1F" stroke-width="1.2"/>
        <text x="268" y="130" text-anchor="middle" font-size="9" font-weight="600" fill="#17191D">${isFour ? 'SUITE 3 & 4' : 'BEDROOM 3'}</text>

        <!-- Balcony / Deck -->
        <rect x="96" y="146" width="128" height="32" fill="#E9DFCA" stroke="#9B7837" stroke-dasharray="4 2" stroke-width="1.2"/>
        <text x="160" y="165" text-anchor="middle" font-size="9" font-weight="600" fill="#876629">${isVilla ? 'PRIVATE LAWN & DECK' : 'SKY SIT-OUT DECK'}</text>

        <!-- Vaastu Compass -->
        <circle cx="288" cy="188" r="11" fill="#191B1F"/>
        <text x="288" y="191.5" text-anchor="middle" font-size="9" font-weight="700" fill="#D6B87A">N↑</text>
      </svg>`;
  }

  function renderModalContent(projectId) {
    const project = state.projects.find((p) => p.id === projectId);
    const body = document.getElementById('modal-body');
    if (!project || !body) return;

    const variantIdx = Math.min(state.activeVariantIndex, project.variants.length - 1);
    const variant = project.variants[variantIdx];
    const statusMap = DATA.translations[state.lang].projects.statuses;

    body.innerHTML = `
      <div class="modal-hero-row">
        <div class="modal-img">
          <img src="${project.image}" alt="${escapeHtml(project.name[state.lang])}" />
        </div>
        <div>
          <div class="project-location">${escapeHtml(project.location[state.lang])}</div>
          <h2 class="section-title" style="font-size:2.1rem;margin-bottom:10px;">${escapeHtml(project.name[state.lang])}</h2>
          <p style="color:var(--text-muted);font-size:0.95rem;margin-bottom:16px;">${escapeHtml(project.desc[state.lang])}</p>

          <div class="project-specs-row" style="margin-bottom:16px;">
            <div class="spec-cell">
              <span class="spec-key">${escapeHtml(t('modal.statusLabel'))}</span>
              <span class="spec-val">${escapeHtml(statusMap[project.status])}</span>
            </div>
            <div class="spec-cell">
              <span class="spec-key">${escapeHtml(t('modal.possessionLabel'))}</span>
              <span class="spec-val">${escapeHtml(project.possession[state.lang])}</span>
            </div>
            <div class="spec-cell">
              <span class="spec-key">${escapeHtml(t('modal.reraLabel'))}</span>
              <span class="spec-val">${escapeHtml(project.rera)}</span>
            </div>
          </div>

          <button type="button" class="btn btn--primary" id="modal-book-btn" style="width:100%;">
            ${escapeHtml(t('modal.bookThis'))}
          </button>
        </div>
      </div>

      <h3 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:6px;">${escapeHtml(t('modal.floorplansTitle'))}</h3>
      <div class="floorplan-tabs">
        ${project.variants
          .map(
            (v, idx) => `
            <button type="button" class="filter-pill ${idx === variantIdx ? 'is-active' : ''}" data-variant-idx="${idx}">
              ${escapeHtml(v.label[state.lang])}
            </button>`
          )
          .join('')}
      </div>

      <div class="floorplan-box">
        <div class="floorplan-schematic">
          ${buildFloorPlanSvg(variant.label.en)}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
          <div class="spec-cell">
            <span class="spec-key">${escapeHtml(t('modal.carpetArea'))}</span>
            <span class="spec-val">${escapeHtml(variant.carpet[state.lang])}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-key">${escapeHtml(t('modal.superArea'))}</span>
            <span class="spec-val">${escapeHtml(variant.superArea[state.lang])}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-key">${escapeHtml(t('modal.facing'))}</span>
            <span class="spec-val">${escapeHtml(variant.facing[state.lang])}</span>
          </div>
          <div class="spec-cell">
            <span class="spec-key">${escapeHtml(t('modal.balconies'))}</span>
            <span class="spec-val">${escapeHtml(variant.balconies[state.lang])}</span>
          </div>
        </div>
      </div>

      <h3 style="font-family:var(--font-display);font-size:1.5rem;margin-top:26px;">${escapeHtml(t('modal.specsTitle'))}</h3>
      <ul class="modal-specs-list">
        ${project.specs[state.lang].map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ul>
    `;

    // Bind variant tabs inside modal
    body.querySelectorAll('[data-variant-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeVariantIndex = Number(btn.getAttribute('data-variant-idx'));
        renderModalContent(projectId);
      });
    });

    const bookBtn = document.getElementById('modal-book-btn');
    if (bookBtn) {
      bookBtn.addEventListener('click', () => {
        closeModal();
        jumpToBooking(projectId);
      });
    }
  }

  function openModal(projectId) {
    state.activeProjectId = projectId;
    state.activeVariantIndex = 0;
    renderModalContent(projectId);
    const backdrop = document.getElementById('project-modal');
    if (backdrop) {
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    state.activeProjectId = null;
    const backdrop = document.getElementById('project-modal');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  function jumpToBooking(projectId) {
    const select = document.getElementById('visit-project');
    if (select && projectId) {
      select.value = projectId;
    }
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /* --------------------------------------------------------------------------
     EMI Calculator Logic
     -------------------------------------------------------------------------- */
  function updateEmiCalculator() {
    const priceInput = document.getElementById('emi-price');
    const downInput = document.getElementById('emi-down');
    const rateInput = document.getElementById('emi-rate');
    const tenureInput = document.getElementById('emi-tenure');
    if (!priceInput || !downInput || !rateInput || !tenureInput) return;

    const propertyPrice = Number(priceInput.value);
    const downPercent = Number(downInput.value);
    const annualRate = Number(rateInput.value);
    const years = Number(tenureInput.value);

    const downAmount = (propertyPrice * downPercent) / 100;
    const principal = Math.max(0, propertyPrice - downAmount);
    const monthlyRate = annualRate / 12 / 100;
    const months = years * 12;

    let emi = 0;
    if (monthlyRate > 0) {
      const factor = Math.pow(1 + monthlyRate, months);
      emi = (principal * monthlyRate * factor) / (factor - 1);
    } else {
      emi = principal / months;
    }

    const totalPayment = emi * months;
    const totalInterest = Math.max(0, totalPayment - principal);

    document.getElementById('emi-price-display').textContent = formatIndianCompact(propertyPrice);
    document.getElementById('emi-down-display').textContent = `${downPercent}% (${formatIndianCompact(downAmount)})`;
    document.getElementById('emi-rate-display').textContent = `${annualRate.toFixed(2)}%`;
    document.getElementById('emi-tenure-display').textContent = `${years} ${t('emi.labels.yearsUnit')}`;

    document.getElementById('emi-monthly-val').textContent = formatINR(emi);
    document.getElementById('emi-principal-val').textContent = formatIndianCompact(principal);
    document.getElementById('emi-interest-val').textContent = formatIndianCompact(totalInterest);
    document.getElementById('emi-total-val').textContent = formatIndianCompact(totalPayment);

    // Update Donut Ring
    const ring = document.getElementById('emi-principal-ring');
    if (ring && totalPayment > 0) {
      const circumference = 2 * Math.PI * 68;
      const principalFraction = principal / totalPayment;
      ring.style.strokeDasharray = `${circumference}`;
      ring.style.strokeDashoffset = `${circumference * (1 - principalFraction)}`;
    }
  }

  /* --------------------------------------------------------------------------
     Booking Form Validation & Submission
     -------------------------------------------------------------------------- */
  function initRatingForm() {
    const picker = document.getElementById('star-picker');
    const form = document.getElementById('rating-form');
    if (picker) {
      picker.addEventListener('mouseover', (e) => {
        const btn = e.target.closest('[data-rate-star]');
        if (!btn) return;
        state.hoveredStars = Number(btn.getAttribute('data-rate-star'));
        syncStarPickerUI();
      });
      picker.addEventListener('mouseleave', () => {
        state.hoveredStars = 0;
        syncStarPickerUI();
      });
      picker.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rate-star]');
        if (!btn) return;
        state.selectedStars = Number(btn.getAttribute('data-rate-star'));
        const errStars = document.getElementById('err-rating-stars');
        if (errStars) errStars.textContent = '';
        syncStarPickerUI();
      });
    }

    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('rating-name');
      const topicEl = document.getElementById('rating-topic');
      const commentEl = document.getElementById('rating-comment');
      const errStars = document.getElementById('err-rating-stars');
      const errName = document.getElementById('err-rating-name');
      const successBox = document.getElementById('rating-success');
      const successText = document.getElementById('rating-success-text');

      errStars.textContent = '';
      errName.textContent = '';
      successBox.classList.remove('is-visible');

      const nameVal = nameEl.value.trim();
      let valid = true;

      if (state.selectedStars < 1 || state.selectedStars > 5) {
        errStars.textContent = t('ratings.errors.stars');
        valid = false;
      }
      if (nameVal.length < 2) {
        errName.textContent = t('ratings.errors.name');
        valid = false;
      }
      if (!valid) return;

      const commentVal = commentEl.value.trim() || t('ratings.defaultComment').replace('{stars}', state.selectedStars);
      const topicIdx = Number(topicEl.value) || 0;

      if (CLOUD) {
        CLOUD.saveRating({
          rating: state.selectedStars,
          name: nameVal,
          quote: commentVal,
          topicIdx
        }).catch(() => {});
        state.visitorRatings.unshift({
          rating: state.selectedStars,
          name: nameVal,
          quote: commentVal,
          meta: { topicIdx }
        });
      } else {
        const existing = loadVisitorRatings();
        existing.unshift({
          rating: state.selectedStars,
          name: nameVal,
          quote: commentVal,
          meta: { topicIdx }
        });
        saveVisitorRatings(existing);
        state.visitorRatings = existing;
      }

      successText.textContent = t('ratings.successMsg')
        .replace('{name}', nameVal)
        .replace('{stars}', state.selectedStars);
      successBox.classList.add('is-visible');

      const submittedStars = state.selectedStars;
      state.selectedStars = 0;
      state.hoveredStars = 0;
      form.reset();
      syncStarPickerUI();
      renderRatingsDashboard();
      renderTestimonials();
      if (submittedStars) {
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  function initBookingForm() {
    const form = document.getElementById('site-visit-form');
    if (!form) return;

    // Set minimum selectable date to today
    const dateInput = document.getElementById('visit-date');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('visit-name');
      const phoneEl = document.getElementById('visit-phone');
      const emailEl = document.getElementById('visit-email');
      const projectEl = document.getElementById('visit-project');

      const errName = document.getElementById('err-name');
      const errPhone = document.getElementById('err-phone');
      const errEmail = document.getElementById('err-email');
      const successBox = document.getElementById('booking-success');

      errName.textContent = '';
      errPhone.textContent = '';
      errEmail.textContent = '';
      successBox.classList.remove('is-visible');

      let valid = true;
      const nameVal = nameEl.value.trim();
      const phoneClean = phoneEl.value.replace(/\D/g, '');
      const emailVal = emailEl.value.trim();

      if (nameVal.length < 2) {
        errName.textContent = t('contact.errors.name');
        valid = false;
      }

      if (!/^[6-9]\d{9}$/.test(phoneClean)) {
        errPhone.textContent = t('contact.errors.phone');
        valid = false;
      }

      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        errEmail.textContent = t('contact.errors.email');
        valid = false;
      }

      if (!valid) return;

      const selectedProjectObj = state.projects.find((p) => p.id === projectEl.value);
      const projectLabel = selectedProjectObj ? selectedProjectObj.name[state.lang] : 'Chirayu Residences';
      const refId = 'CHY-' + Math.floor(100000 + Math.random() * 900000);

      if (CLOUD) {
        CLOUD.saveSiteVisit({
          ref_id: refId,
          name: nameVal,
          phone: phoneClean,
          email: emailVal,
          project_id: projectEl.value,
          project_name: projectLabel,
          visit_date: document.getElementById('visit-date').value || '',
          message: document.getElementById('visit-message').value.trim()
        }).catch(() => {});
      }

      const bodyText = t('contact.successBody')
        .replace('{name}', nameVal)
        .replace('{ref}', refId)
        .replace('{project}', projectLabel)
        .replace('{phone}', '+91 ' + phoneClean);

      document.getElementById('booking-success-title').textContent = t('contact.successTitle');
      document.getElementById('booking-success-body').textContent = bodyText;
      successBox.classList.add('is-visible');
      form.reset();
    });
  }

  /* --------------------------------------------------------------------------
     Global Event Listeners & Initialization
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Scroll header styling
    const header = document.getElementById('site-header');
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Language switchers
    document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLanguage(btn.getAttribute('data-lang-switch'));
      });
    });

    // Mobile drawer toggle
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (mobileBtn && drawer) {
      mobileBtn.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Delegated clicks for filters, project cards, amenities, FAQs
    document.addEventListener('click', (e) => {
      const statusBtn = e.target.closest('[data-status]');
      if (statusBtn) {
        state.filterStatus = statusBtn.getAttribute('data-status');
        renderFilters();
        renderProjects();
        return;
      }

      const typeBtn = e.target.closest('[data-type]');
      if (typeBtn) {
        state.filterType = typeBtn.getAttribute('data-type');
        renderFilters();
        renderProjects();
        return;
      }

      const openSocialBtn = e.target.closest('[data-open-social-modal]');
      if (openSocialBtn) {
        openSocialModal(openSocialBtn.getAttribute('data-open-social-modal'));
        return;
      }

      const openProjBtn = e.target.closest('[data-open-project]');
      if (openProjBtn) {
        openModal(openProjBtn.getAttribute('data-open-project'));
        return;
      }

      const enquireBtn = e.target.closest('[data-enquire-project]');
      if (enquireBtn) {
        jumpToBooking(enquireBtn.getAttribute('data-enquire-project'));
        return;
      }

      const amenityBtn = e.target.closest('[data-amenity-idx]');
      if (amenityBtn) {
        state.activeAmenityIndex = Number(amenityBtn.getAttribute('data-amenity-idx'));
        renderAmenities();
        return;
      }

      const faqBtn = e.target.closest('.faq-trigger');
      if (faqBtn) {
        const item = faqBtn.closest('.faq-item');
        const wasOpen = item.classList.contains('is-open');
        item.classList.toggle('is-open', !wasOpen);
        faqBtn.setAttribute('aria-expanded', !wasOpen ? 'true' : 'false');
        return;
      }
    });

    // Modal closing
    const modalBackdrop = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.activeProjectId) closeModal();
        const socialBackdrop = document.getElementById('social-modal');
        if (socialBackdrop && socialBackdrop.classList.contains('is-open')) {
          closeSocialModal();
        }
      }
    });

    // EMI range inputs
    ['emi-price', 'emi-down', 'emi-rate', 'emi-tenure'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateEmiCalculator);
    });
  }

  async function syncFromCloudOrLocal() {
    if (!CLOUD) {
      state.visitorRatings = loadVisitorRatings();
      applyTranslations();
      return;
    }
    try {
      const [overrides, projects, ratings] = await Promise.all([
        CLOUD.fetchSiteOverrides(),
        CLOUD.fetchMergedProjects(),
        CLOUD.fetchVisitorRatings()
      ]);
      state.siteOverrides = overrides;
      state.projects = projects;
      state.visitorRatings = ratings;
    } catch (e) {
      // Keep fast local fallback render if cloud is unreachable
    }
    applyTranslations();
  }

  document.addEventListener('DOMContentLoaded', () => {
    state.visitorRatings = loadVisitorRatings();
    if (CLOUD) {
      const hidden = new Set(CLOUD.getHiddenSampleIds());
      const custom = CLOUD.getLocalSiteOverrides();
      if (custom) state.siteOverrides = custom;
      const localCustom = JSON.parse(localStorage.getItem(CLOUD.KEYS.customProjects) || '[]');
      const customIds = new Set(localCustom.map((p) => p.id));
      state.projects = [...localCustom, ...DATA.projects.filter((p) => !hidden.has(p.id) && !customIds.has(p.id))];
    }
    bindEvents();
    initSocialModal();
    initRatingForm();
    initBookingForm();
    applyTranslations();
    syncFromCloudOrLocal();

    // Instant cross-tab auto-sync when Admin App saves changes in another tab
    window.addEventListener('storage', () => {
      syncFromCloudOrLocal();
    });
  });
})();
