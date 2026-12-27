/* ==========================================================================
   Chirayu Builders & Developers — Shared Cloud (Supabase) & Local Sync Layer
   Supports instant local browser sync AND multi-device Supabase cloud sync.
   ========================================================================== */

(function () {
  'use strict';

  const KEYS = {
    cloudConfig: 'chirayu_cloud_config_v1',
    customProjects: 'chirayu_custom_projects_v1',
    hiddenSamples: 'chirayu_hidden_samples_v1',
    siteOverrides: 'chirayu_site_overrides_v1',
    siteVisits: 'chirayu_site_visits_v1',
    ratings: 'chirayu_visitor_ratings_v1'
  };

  let cachedClient = null;
  let cachedSignature = '';

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getCloudConfig() {
    const fileDefaults = (window.CHIRAYU_DATA && window.CHIRAYU_DATA.supabaseConfig) || {};
    const saved = readJson(KEYS.cloudConfig, null);
    if (saved && saved.localMode) {
      return { url: '', anonKey: '', localMode: true };
    }
    const url = ((saved && saved.url) || fileDefaults.url || '').trim().replace(/\/+$/, '');
    const anonKey = ((saved && saved.anonKey) || fileDefaults.anonKey || '').trim();
    return { url, anonKey, localMode: false };
  }

  function saveCloudConfig(url, anonKey) {
    const cleanUrl = (url || '').trim().replace(/\/+$/, '');
    const cleanKey = (anonKey || '').trim();
    cachedClient = null;
    cachedSignature = '';
    if (!cleanUrl || !cleanKey) {
      writeJson(KEYS.cloudConfig, { localMode: true });
      return { url: '', anonKey: '', localMode: true };
    }
    writeJson(KEYS.cloudConfig, { url: cleanUrl, anonKey: cleanKey, localMode: false });
    return { url: cleanUrl, anonKey: cleanKey, localMode: false };
  }

  function restoreDefaultCloudConfig() {
    cachedClient = null;
    cachedSignature = '';
    try {
      localStorage.removeItem(KEYS.cloudConfig);
    } catch (e) {}
    return getCloudConfig();
  }

  function getSupabaseClient() {
    const { url, anonKey } = getCloudConfig();
    if (!url || !anonKey) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    const sig = `${url}|${anonKey}`;
    if (cachedClient && cachedSignature === sig) return cachedClient;
    cachedClient = window.supabase.createClient(url, anonKey);
    cachedSignature = sig;
    return cachedClient;
  }

  function isCloudEnabled() {
    return Boolean(getSupabaseClient());
  }

  /* --------------------------------------------------------------------------
     Project Row <-> UI Shape Mappers
     -------------------------------------------------------------------------- */
  function mapRowToProject(row) {
    return {
      id: row.id,
      status: row.status || 'ready',
      type: row.type || '2-3bhk',
      image: row.image_url,
      rera: row.rera || 'RERA Registered',
      isCustom: true,
      name: { en: row.title_en, hi: row.title_hi || row.title_en },
      location: { en: row.location_en, hi: row.location_hi || row.location_en },
      desc: { en: row.desc_en, hi: row.desc_hi || row.desc_en },
      config: { en: row.config_en, hi: row.config_hi || row.config_en },
      area: { en: row.area_en, hi: row.area_hi || row.area_en },
      price: { en: row.price_en, hi: row.price_hi || row.price_en },
      possession: { en: row.possession_en, hi: row.possession_hi || row.possession_en },
      highlights: {
        en: Array.isArray(row.highlights_en) ? row.highlights_en : [],
        hi: Array.isArray(row.highlights_hi) ? row.highlights_hi : []
      },
      specs: {
        en: Array.isArray(row.specs_en) ? row.specs_en : [],
        hi: Array.isArray(row.specs_hi) ? row.specs_hi : []
      },
      variants: Array.isArray(row.variants) ? row.variants : []
    };
  }

  function mapProjectToRow(proj) {
    return {
      id: proj.id,
      status: proj.status,
      type: proj.type,
      image_url: proj.image,
      rera: proj.rera || '',
      title_en: proj.name.en,
      title_hi: proj.name.hi,
      location_en: proj.location.en,
      location_hi: proj.location.hi,
      desc_en: proj.desc.en,
      desc_hi: proj.desc.hi,
      config_en: proj.config.en,
      config_hi: proj.config.hi,
      area_en: proj.area.en,
      area_hi: proj.area.hi,
      price_en: proj.price.en,
      price_hi: proj.price.hi,
      possession_en: proj.possession.en,
      possession_hi: proj.possession.hi,
      highlights_en: proj.highlights.en,
      highlights_hi: proj.highlights.hi,
      specs_en: proj.specs.en,
      specs_hi: proj.specs.hi,
      variants: proj.variants
    };
  }

  /* --------------------------------------------------------------------------
     Image Compression / Upload
     -------------------------------------------------------------------------- */
  function compressImage(file, maxWidth, quality, outputType) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
          const w = Math.max(1, Math.round(img.width * ratio));
          const h = Math.max(1, Math.round(img.height * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          if (outputType === 'blob') {
            canvas.toBlob(
              (blob) => {
                if (!blob) reject(new Error('Compression failed'));
                else resolve(blob);
              },
              'image/jpeg',
              quality
            );
          } else {
            resolve(canvas.toDataURL('image/jpeg', quality));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function uploadPropertyImage(file, projectId) {
    const client = getSupabaseClient();
    if (client) {
      const blob = await compressImage(file, 1200, 0.82, 'blob');
      const safeId = String(projectId || 'flat').replace(/[^a-z0-9-_]/gi, '-');
      const path = `${safeId}-${Date.now()}.jpg`;
      const { error } = await client.storage.from('property-images').upload(path, blob, {
        contentType: 'image/jpeg',
        upsert: true
      });
      if (error) throw error;
      const { data } = client.storage.from('property-images').getPublicUrl(path);
      return data.publicUrl;
    }
    // Local mode: compress cleanly so localStorage easily holds multiple flat photos
    return compressImage(file, 760, 0.72, 'dataurl');
  }

  /* --------------------------------------------------------------------------
     Projects CRUD
     -------------------------------------------------------------------------- */
  function getHiddenSampleIds() {
    const list = readJson(KEYS.hiddenSamples, []);
    return Array.isArray(list) ? list : [];
  }

  function toggleSampleVisibility(id, hide) {
    const current = new Set(getHiddenSampleIds());
    if (hide) current.add(id);
    else current.delete(id);
    writeJson(KEYS.hiddenSamples, Array.from(current));
  }

  function getLocalCustomProjects() {
    const list = readJson(KEYS.customProjects, []);
    return Array.isArray(list) ? list : [];
  }

  async function fetchCustomProjects() {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          return data.map(mapRowToProject);
        }
      } catch (e) {
        // Fallback cleanly to local list if offline
      }
    }
    return getLocalCustomProjects();
  }

  async function fetchMergedProjects() {
    const baseProjects = (window.CHIRAYU_DATA && window.CHIRAYU_DATA.projects) || [];
    const customProjects = await fetchCustomProjects();
    const hidden = new Set(getHiddenSampleIds());
    const customIds = new Set(customProjects.map((p) => p.id));
    const visibleBase = baseProjects.filter((p) => !hidden.has(p.id) && !customIds.has(p.id));
    return [...customProjects, ...visibleBase];
  }

  async function saveProject(projectObj) {
    const client = getSupabaseClient();
    if (client) {
      const row = mapProjectToRow(projectObj);
      const { error } = await client.from('projects').upsert(row, { onConflict: 'id' });
      if (error) throw error;
      return { mode: 'cloud', project: projectObj };
    }
    const existing = getLocalCustomProjects();
    const idx = existing.findIndex((p) => p.id === projectObj.id);
    const copy = { ...projectObj, isCustom: true };
    if (idx >= 0) existing[idx] = copy;
    else existing.unshift(copy);
    if (!writeJson(KEYS.customProjects, existing)) {
      throw new Error('Local storage quota exceeded. Try a smaller photo or connect Supabase Cloud.');
    }
    return { mode: 'local', project: copy };
  }

  async function deleteProject(projectId) {
    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from('projects').delete().eq('id', projectId);
      if (error) throw error;
    }
    const existing = getLocalCustomProjects().filter((p) => p.id !== projectId);
    writeJson(KEYS.customProjects, existing);
  }

  /* --------------------------------------------------------------------------
     Site Visits CRUD
     -------------------------------------------------------------------------- */
  async function saveSiteVisit(visit) {
    const localList = readJson(KEYS.siteVisits, []);
    const entry = {
      ref_id: visit.ref_id,
      name: visit.name,
      phone: visit.phone,
      email: visit.email || '',
      project_id: visit.project_id || '',
      project_name: visit.project_name || '',
      visit_date: visit.visit_date || '',
      message: visit.message || '',
      status: 'new',
      created_at: new Date().toISOString()
    };
    localList.unshift(entry);
    writeJson(KEYS.siteVisits, localList);

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from('site_visits').insert({
        ref_id: entry.ref_id,
        name: entry.name,
        phone: entry.phone,
        email: entry.email,
        project_id: entry.project_id,
        project_name: entry.project_name,
        visit_date: entry.visit_date,
        message: entry.message,
        status: 'new'
      });
      if (error) throw error;
      return { mode: 'cloud', entry };
    }
    return { mode: 'local', entry };
  }

  async function fetchSiteVisits() {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('site_visits')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) return data;
      } catch (e) {
        // Fallback cleanly to local list if offline or network blocked
      }
    }
    const localList = readJson(KEYS.siteVisits, []);
    return Array.isArray(localList) ? localList : [];
  }

  async function updateSiteVisitStatus(idOrRef, nextStatus) {
    const client = getSupabaseClient();
    if (client && idOrRef) {
      await client.from('site_visits').update({ status: nextStatus }).eq('id', idOrRef);
    }
    const localList = readJson(KEYS.siteVisits, []);
    const updated = localList.map((v) =>
      v.id === idOrRef || v.ref_id === idOrRef ? { ...v, status: nextStatus } : v
    );
    writeJson(KEYS.siteVisits, updated);
  }

  /* --------------------------------------------------------------------------
     Ratings CRUD
     -------------------------------------------------------------------------- */
  async function saveRating(review) {
    const entry = {
      rating: Number(review.rating),
      name: review.name,
      quote: review.quote,
      meta: { topicIdx: Number(review.topicIdx) || 0 },
      created_at: new Date().toISOString()
    };
    const localList = readJson(KEYS.ratings, []);
    localList.unshift(entry);
    writeJson(KEYS.ratings, localList);

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from('ratings').insert({
        rating: entry.rating,
        name: entry.name,
        topic_idx: entry.meta.topicIdx,
        quote: entry.quote
      });
      if (error) throw error;
      return { mode: 'cloud', entry };
    }
    return { mode: 'local', entry };
  }

  async function fetchVisitorRatings() {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('ratings')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          return data.map((r) => ({
            id: r.id,
            rating: r.rating,
            name: r.name,
            quote: r.quote,
            meta: { topicIdx: r.topic_idx || 0 },
            created_at: r.created_at
          }));
        }
      } catch (e) {
        // Fallback to local ratings cleanly
      }
    }
    const localList = readJson(KEYS.ratings, []);
    return Array.isArray(localList) ? localList : [];
  }

  async function deleteRating(idOrCreatedAt) {
    const client = getSupabaseClient();
    if (client && idOrCreatedAt) {
      await client.from('ratings').delete().eq('id', idOrCreatedAt);
    }
    const localList = readJson(KEYS.ratings, []);
    const filtered = localList.filter((r) => r.id !== idOrCreatedAt && r.created_at !== idOrCreatedAt);
    writeJson(KEYS.ratings, filtered);
  }

  /* --------------------------------------------------------------------------
     Full-Site CMS Content & Media Overrides
     -------------------------------------------------------------------------- */
  function getLocalSiteOverrides() {
    const obj = readJson(KEYS.siteOverrides, {});
    return obj && typeof obj === 'object' ? obj : {};
  }

  async function fetchSiteOverrides() {
    const client = getSupabaseClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('site_settings')
          .select('data')
          .eq('id', 'main')
          .maybeSingle();
        if (!error && data && data.data && typeof data.data === 'object') {
          writeJson(KEYS.siteOverrides, data.data);
          return data.data;
        }
      } catch (e) {
        // Fallback cleanly to local overrides
      }
    }
    return getLocalSiteOverrides();
  }

  async function saveSiteOverrides(overrides) {
    const clean = overrides && typeof overrides === 'object' ? overrides : {};
    if (!writeJson(KEYS.siteOverrides, clean)) {
      throw new Error('Local storage quota exceeded. Try smaller photos or connect Supabase Cloud.');
    }
    const client = getSupabaseClient();
    if (client) {
      const { error } = await client
        .from('site_settings')
        .upsert({ id: 'main', data: clean, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      if (error) throw error;
      return { mode: 'cloud', data: clean };
    }
    return { mode: 'local', data: clean };
  }

  async function resetSiteOverrides() {
    try {
      localStorage.removeItem(KEYS.siteOverrides);
    } catch (e) {}
    const client = getSupabaseClient();
    if (client) {
      await client.from('site_settings').delete().eq('id', 'main');
    }
  }

  window.CHIRAYU_CLOUD = {
    KEYS,
    getCloudConfig,
    saveCloudConfig,
    restoreDefaultCloudConfig,
    getSupabaseClient,
    isCloudEnabled,
    uploadPropertyImage,
    fetchCustomProjects,
    fetchMergedProjects,
    saveProject,
    deleteProject,
    getHiddenSampleIds,
    toggleSampleVisibility,
    saveSiteVisit,
    fetchSiteVisits,
    updateSiteVisitStatus,
    saveRating,
    fetchVisitorRatings,
    deleteRating,
    getLocalSiteOverrides,
    fetchSiteOverrides,
    saveSiteOverrides,
    resetSiteOverrides
  };
})();
