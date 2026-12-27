/* ==========================================================================
   Chirayu Admin App (PWA) Controller — Full Website CMS, Property Upload & CRM
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.CHIRAYU_DATA;
  const CLOUD = window.CHIRAYU_CLOUD;

  const PRESETS = {
    '2bhk': {
      type: '2-3bhk',
      status: 'ready',
      nameEn: 'Chirayu Enclave — 2 BHK Classic',
      nameHi: 'चिरायु एन्क्लेव — 2 BHK क्लासिक',
      config: '2 BHK Smart Luxury',
      area: '1,180 Sq. Ft.',
      price: '₹68 Lakhs* Onwards',
      location: 'Jhotwara, Jaipur',
      possession: 'Ready to Move',
      rera: 'RERA Registered',
      highlights: 'East Facing Vaastu, Covered Car Parking, Modular Kitchen',
      desc: 'Well-ventilated 2 BHK residence with wide balcony, lift access, 24x7 power backup, and landscaped park view.',
      image: 'assets/images/hero-tower.jpg'
    },
    '3bhk': {
      type: '2-3bhk',
      status: 'ready',
      nameEn: 'Chirayu Crest — 3 BHK Family Suite',
      nameHi: 'चिरायु क्रेस्ट — 3 BHK फैमिली सुइट',
      config: '3 BHK Spacious Home',
      area: '1,650 Sq. Ft.',
      price: '₹96 Lakhs* Onwards',
      location: 'Kalwar Road, Jhotwara, Jaipur',
      possession: 'Ready to Move',
      rera: 'RERA Registered',
      highlights: 'Corner Ventilation, 2 EV Parking Bays, Clubhouse Access',
      desc: 'Corner 3 BHK flat featuring Italian marble living room, 3 deep decks, and Vaastu-aligned kitchen.',
      image: 'assets/images/project-heights.jpg'
    },
    villa: {
      type: 'villa',
      status: 'progress',
      nameEn: 'Chirayu Signature Courtyard Villa',
      nameHi: 'चिरायु सिग्नेचर कोर्टयार्ड विला',
      config: '4 BHK Private Villa',
      area: '3,400 Sq. Ft.',
      price: '₹2.95 Cr* Onwards',
      location: 'Jhotwara, Jaipur',
      possession: 'Dec 2027 Possession',
      rera: 'RERA Registered',
      highlights: 'Private Garden Lawn, Double-Height Living, 3-Car Porch',
      desc: 'Independent G+1 travertine stone villa with private lawn, sunlit courtyard, and 24x7 gated security.',
      image: 'assets/images/project-villas.jpg'
    }
  };

  const I18N = {
    en: {
      brandTitle: 'CBD ADMIN',
      brandSub: 'Chirayu Builders & Developers',
      viewSite: 'View Website →',
      syncCloud: 'Cloud Sync Active (Supabase)',
      syncLocal: 'Local Sync Mode (This Browser)',
      bannerTitleCloud: 'Global Cloud Sync Active',
      bannerDescCloud: 'Any flat, photo, or website edit you save here updates your live website across every customer phone immediately.',
      bannerTitleLocal: 'Instant Local Sync Ready',
      bannerDescLocal: 'Currently saving directly in this browser. Connect Supabase in Cloud Setup so uploads from your phone update every customer worldwide.',
      bannerBtn: 'Cloud Setup',
      tabs: {
        upload: '+ Add / Edit Flat',
        manage: 'Manage Flats',
        site: 'Edit Full Website',
        crm: 'Bookings & Ratings',
        cloud: 'Cloud Setup'
      },
      uploadTitleAdd: 'Upload New Flat or Villa',
      uploadTitleEdit: 'Edit Property Details',
      uploadSub: 'Fill in your 2 BHK, 3 BHK, or Villa details and tap Publish — it appears immediately on your website.',
      publishBtn: 'Publish Directly to Website',
      updateBtn: 'Save Updated Property',
      savingText: 'Uploading & Publishing...',
      successTitle: 'Published Live to Website!',
      successDescCloud: '"{name}" is now saved in Supabase Cloud and live on your website.',
      successDescLocal: '"{name}" is saved locally and live on your website in this browser.',
      errRequired: 'Please upload/select a photo and fill Title, Configuration, Area, Price, and Location.',
      emptyManage: 'No properties available.',
      emptyVisits: 'No customer site visit requests yet.',
      emptyRatings: 'No visitor ratings submitted yet.',
      siteSavedTitle: 'Website Updated Live!',
      siteSavedDescCloud: 'All branding, photos, contact details, and text updates are live in Supabase Cloud.',
      siteSavedDescLocal: 'All website updates are saved locally and applied live to your site in this browser.',
      resetConfirm: 'Reset all customized website text, metrics, and photos back to default? (Your uploaded flats & bookings stay safe.)',
      cloudSaved: 'Supabase configuration saved! Checking authentication...',
      cloudCleared: 'Switched back to Local Sync Mode.',
      copiedSql: 'SQL copied to clipboard! Paste & run it in Supabase SQL Editor.',
      authTitle: 'Admin Sign In',
      authSub: 'Sign in with officialsk8955@gmail.com to manage flats, photos & website edits globally.',
      authEmailLbl: 'Admin Email',
      authPassLbl: 'Password',
      authSignInBtn: 'Sign In',
      authLocalBtn: '⚡ Open Instantly in Local Mode (No Password)',
      authSignUpBtn: 'First-Time Set Password',
      authOtpBtn: 'Email Login Link',
      authSetupBtn: 'Edit Cloud Keys',
      authSignOutBtn: 'Sign Out',
      authCloudLoginSwitchBtn: '🔑 Cloud Login',
      authErrMissing: 'Please enter both Admin Email and Password.',
      authErrPassLen: 'Password must be at least 6 characters for first-time setup.',
      authErrEmail: 'Please enter your Admin Email first.',
      authErrNetwork: 'Cannot reach Supabase Cloud on this network/ISP DNS right now. Tap the green "Open Instantly in Local Mode" button below to use the Admin App immediately (or turn on Private DNS 1.1.1.1 on your phone for Cloud Sync).',
      authErrInvalidCreds: 'No active password matches yet! If this is your first login, enter your chosen password above and click "First-Time Set Password" below — or tap the green Local Mode button to start without a password.',
      authErrUnconfirmed: 'Your Admin email is not confirmed yet. Open Gmail (officialsk8955@gmail.com) and click the verification link first.',
      authSignupConfirm: 'Confirmation link sent to {email}! Open that email once to activate your Admin password, then sign in.',
      authOtpSent: 'One-tap login link sent to {email}! Check your inbox (or spam) and tap the link to sign in.',
      cloudRestoreBtn: 'Reconnect Built-In Cloud',
      mTabs: {
        upload: '+ Flat',
        manage: 'Flats',
        site: 'Website',
        crm: 'CRM',
        cloud: 'Cloud'
      },
      photoCameraBtn: '📸 Camera Photo',
      photoPickBtn: '🖼️ Gallery / Files',
      photoHeading: 'Property Photo *',
      photoHint: 'Take a live photo with your phone camera or choose from gallery (auto-compressed for fast loading).',
      photoUrlLbl: 'Or paste image path / URL',
      photoEmpty: 'No photo selected yet',
      presetLabel: 'Quick Fill:',
      siteTitle: 'Full Website Editor (All Sections)',
      siteSaveBtn: 'Save All Website Changes',
      installAppBtn: '📲 Install App'
    },
    hi: {
      brandTitle: 'CBD एडमिन ऐप',
      brandSub: 'चिरायु बिल्डर्स एंड डेवलपर्स',
      viewSite: 'वेबसाइट देखें →',
      syncCloud: 'क्लाउड सिंक सक्रिय (Supabase)',
      syncLocal: 'लोकल सिंक मोड (यह ब्राउज़र)',
      bannerTitleCloud: 'ग्लोबल क्लाउड सिंक चालू है',
      bannerDescCloud: 'यहाँ से अपलोड किया गया कोई भी नया फ्लैट, फोटो या वेबसाइट बदलाव तुरंत हर ग्राहक के मोबाइल पर लाइव दिखता है।',
      bannerTitleLocal: 'इंस्टेंट लोकल अपलोड तैयार है',
      bannerDescLocal: 'अभी बदलाव इसी ब्राउज़र में तुरंत सेव हो रहे हैं। मोबाइल से दुनिया भर के ग्राहकों तक लाइव सिंक करने के लिए "क्लाउड सेटअप" में Supabase जोड़ें।',
      bannerBtn: 'क्लाउड सेटअप',
      tabs: {
        upload: '+ नया फ्लैट जोड़ें',
        manage: 'प्रोजेक्ट्स संभालें',
        site: 'पूरी वेबसाइट एडिट करें',
        crm: 'बुकिंग्स व रेटिंग्स',
        cloud: 'क्लाउड सेटअप'
      },
      uploadTitleAdd: 'नया 2 / 3 BHK फ्लैट या विला अपलोड करें',
      uploadTitleEdit: 'प्रोजेक्ट विवरण एडिट करें',
      uploadSub: 'नीचे फोटो और 2/3 BHK डिटेल्स भरकर पब्लिश दबाएँ — यह तुरंत आपकी वेबसाइट पर जुड़ जाएगा।',
      publishBtn: 'वेबसाइट पर तुरंत पब्लिश करें',
      updateBtn: 'बदलाव सेव करें',
      savingText: 'फोटो अपलोड व पब्लिश हो रहा है...',
      successTitle: 'वेबसाइट पर लाइव जुड़ गया!',
      successDescCloud: '"{name}" Supabase क्लाउड में सेव होकर आपकी लाइव वेबसाइट पर जुड़ गया है।',
      successDescLocal: '"{name}" लोकल सिंक में सेव होकर आपकी वेबसाइट पर लाइव जुड़ गया है।',
      errRequired: 'कृपया फोटो चुनें और नाम, कॉन्फ़िगरेशन, एरिया, कीमत व लोकेशन भरें।',
      emptyManage: 'अभी कोई प्रोजेक्ट उपलब्ध नहीं है।',
      emptyVisits: 'अभी तक किसी ग्राहक की साइट विज़िट बुकिंग नहीं आई है।',
      emptyRatings: 'अभी तक कोई विज़िटर रेटिंग नहीं आई है।',
      siteSavedTitle: 'पूरी वेबसाइट लाइव अपडेट हो गई!',
      siteSavedDescCloud: 'ब्रांडिंग, फ़ोटो, संपर्क नंबर, पता व सभी टेक्स्ट बदलाव Supabase क्लाउड में सेव हो गए हैं।',
      siteSavedDescLocal: 'वेबसाइट के सभी बदलाव इस ब्राउज़र में तुरंत लागू हो गए हैं।',
      resetConfirm: 'क्या आप वेबसाइट के मुख्य टेक्स्ट, आँकड़े और फ़ोटो को वापस डिफ़ॉल्ट पर रीसेट करना चाहते हैं? (आपके जोड़े गए फ्लैट्स व बुकिंग्स सुरक्षित रहेंगे।)',
      cloudSaved: 'Supabase सेटिंग सेव हो गई! लॉगिन स्थिति जाँची जा रही है...',
      cloudCleared: 'अब लोकल सिंक मोड सक्रिय है।',
      copiedSql: 'SQL कोड कॉपी हो गया! इसे Supabase के SQL Editor में पेस्ट करके चलाएँ।',
      authTitle: 'एडमिन लॉगिन (CBD Admin)',
      authSub: 'फ्लैट, फोटो और वेबसाइट को मोबाइल से लाइव अपडेट करने के लिए अपने एडमिन ईमेल से लॉगिन करें।',
      authEmailLbl: 'एडमिन ईमेल',
      authPassLbl: 'पासवर्ड',
      authSignInBtn: 'साइन इन करें',
      authLocalBtn: '⚡ बिना पासवर्ड लोकल मोड में तुरंत खोलें',
      authSignUpBtn: 'पहली बार पासवर्ड सेट करें',
      authOtpBtn: 'ईमेल पर लॉगिन लिंक भेजें',
      authSetupBtn: 'क्लाउड सेटअप / कुंजी बदलें',
      authSignOutBtn: 'लॉगआउट',
      authCloudLoginSwitchBtn: '🔑 क्लाउड लॉगिन',
      authErrMissing: 'कृपया एडमिन ईमेल और पासवर्ड दोनों भरें।',
      authErrPassLen: 'पहली बार अकाउंट बनाने के लिए कम से कम 6 अक्षरों का पासवर्ड डालें।',
      authErrEmail: 'कृपया पहले अपना एडमिन ईमेल भरें।',
      authErrNetwork: 'आपके नेटवर्क / ISP DNS से Supabase क्लाउड अभी जुड़ नहीं पा रहा। तुरंत इस्तेमाल के लिए नीचे हरा "बिना पासवर्ड लोकल मोड में तुरंत खोलें" बटन दबाएँ (या फोन में Private DNS 1.1.1.1 ऑन करें)।',
      authErrInvalidCreds: 'आपका एडमिन पासवर्ड अभी तक सेट नहीं है (या पासवर्ड गलत है)! पहली बार के लिए ऊपर नया पासवर्ड लिखकर नीचे "पहली बार पासवर्ड सेट करें" दबाएँ — या बिना पासवर्ड हरा लोकल मोड बटन दबाएँ।',
      authErrUnconfirmed: 'आपका ईमेल अभी वेरिफाई नहीं हुआ है। पहले Gmail (officialsk8955@gmail.com) खोलकर कन्फर्मेशन लिंक दबाएँ।',
      authSignupConfirm: '{email} पर कन्फर्मेशन ईमेल भेजा गया है! एक बार ईमेल में दिए लिंक पर क्लिक करके पासवर्ड सक्रिय करें, फिर साइन इन करें।',
      authOtpSent: '{email} पर 1-टैप लॉगिन लिंक भेज दिया गया है! ईमेल (या स्पैम) खोलकर लिंक पर क्लिक करें।',
      cloudRestoreBtn: 'बिल्ड-इन क्लाउड वापस जोड़ें',
      mTabs: {
        upload: '+ फ्लैट',
        manage: 'फ्लैट्स',
        site: 'वेबसाइट',
        crm: 'बुकिंग्स',
        cloud: 'क्लाउड'
      },
      photoCameraBtn: '📸 कैमरा से फोटो',
      photoPickBtn: '🖼️ गैलरी / फ़ाइल',
      photoHeading: 'प्रॉपर्टी / फ्लैट फोटो *',
      photoHint: 'फ़ोन के कैमरे से सीधी फ़ोटो खींचें या गैलरी से चुनें (तेज़ लोडिंग के लिए ऑटो-ऑप्टिमाइज़)।',
      photoUrlLbl: 'या इमेज पाथ / URL पेस्ट करें',
      photoEmpty: 'अभी कोई फोटो नहीं चुनी गई',
      presetLabel: 'तुरंत भरें:',
      siteTitle: 'पूरी वेबसाइट एडिटर (सभी सेक्शन)',
      siteSaveBtn: 'वेबसाइट के सभी बदलाव सेव करें',
      installAppBtn: '📲 फोन ऐप इंस्टॉल करें'
    }
  };

  const state = {
    lang: localStorage.getItem('chirayu_lang') || 'hi',
    activeTab: 'upload',
    selectedPhotoFile: null,
    deferredInstallPrompt: null,
    customProjects: [],
    siteVisits: [],
    ratings: []
  };

  function tr(path) {
    const parts = path.split('.');
    let node = I18N[state.lang];
    for (const p of parts) {
      node = node && node[p];
    }
    return node !== undefined ? node : path;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slugify(str) {
    return String(str || 'flat')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'flat';
  }

  /* --------------------------------------------------------------------------
     Language & Header UI Sync
     -------------------------------------------------------------------------- */
  function applyAdminLang() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-admin-lang]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-admin-lang') === state.lang);
    });

    document.getElementById('admin-brand-title').textContent = tr('brandTitle');
    document.getElementById('admin-brand-sub').textContent = tr('brandSub');
    document.getElementById('view-site-link').textContent = tr('viewSite');
    document.getElementById('banner-cloud-btn').textContent = tr('bannerBtn');

    document.getElementById('tab-btn-upload').textContent = tr('tabs.upload');
    document.getElementById('tab-btn-manage').childNodes[0].textContent = tr('tabs.manage') + ' ';
    document.getElementById('tab-btn-site').textContent = tr('tabs.site');
    document.getElementById('tab-btn-crm').childNodes[0].textContent = tr('tabs.crm') + ' ';
    document.getElementById('tab-btn-cloud').textContent = tr('tabs.cloud');

    ['upload', 'manage', 'site', 'crm', 'cloud'].forEach((t) => {
      const mLbl = document.getElementById(`m-lbl-${t}`);
      if (mLbl) mLbl.textContent = tr(`mTabs.${t}`);
    });
    const camBtn = document.getElementById('photo-camera-btn');
    if (camBtn) camBtn.textContent = tr('photoCameraBtn');
    const pickBtn = document.getElementById('photo-pick-btn');
    if (pickBtn) pickBtn.textContent = tr('photoPickBtn');
    const pHead = document.getElementById('photo-heading');
    if (pHead) pHead.textContent = tr('photoHeading');
    const pHint = document.getElementById('photo-hint');
    if (pHint) pHint.textContent = tr('photoHint');
    const pUrlLbl = document.getElementById('photo-url-lbl');
    if (pUrlLbl) pUrlLbl.textContent = tr('photoUrlLbl');
    const pEmpty = document.getElementById('photo-preview-empty');
    if (pEmpty) pEmpty.textContent = tr('photoEmpty');
    const presetLbl = document.getElementById('preset-label');
    if (presetLbl) presetLbl.textContent = tr('presetLabel');
    const siteTitleEl = document.getElementById('site-editor-title');
    if (siteTitleEl) siteTitleEl.textContent = tr('siteTitle');
    const siteSaveBtn = document.getElementById('site-save-btn');
    if (siteSaveBtn) siteSaveBtn.textContent = tr('siteSaveBtn');
    const installBtn = document.getElementById('install-pwa-btn');
    if (installBtn) installBtn.textContent = tr('installAppBtn');

    const isEditing = Boolean(document.getElementById('prop-edit-id').value);
    document.getElementById('upload-form-title').textContent = isEditing ? tr('uploadTitleEdit') : tr('uploadTitleAdd');
    document.getElementById('upload-form-sub').textContent = tr('uploadSub');
    document.getElementById('prop-submit-btn').textContent = isEditing ? tr('updateBtn') : tr('publishBtn');

    document.getElementById('auth-title').textContent = tr('authTitle');
    document.getElementById('auth-sub').textContent = tr('authSub');
    document.getElementById('login-email-lbl').textContent = tr('authEmailLbl');
    document.getElementById('login-pass-lbl').textContent = tr('authPassLbl');
    document.getElementById('login-submit-btn').textContent = tr('authSignInBtn');
    const authLocalBtn = document.getElementById('auth-local-btn');
    if (authLocalBtn) authLocalBtn.textContent = tr('authLocalBtn');
    document.getElementById('auth-signup-btn').textContent = tr('authSignUpBtn');
    document.getElementById('auth-otp-btn').textContent = tr('authOtpBtn');
    document.getElementById('auth-open-setup-btn').textContent = tr('authSetupBtn');
    document.getElementById('admin-signout-btn').textContent = CLOUD.getSupabaseClient()
      ? tr('authSignOutBtn')
      : tr('authCloudLoginSwitchBtn');
    const cloudRestoreBtn = document.getElementById('cloud-restore-btn');
    if (cloudRestoreBtn) cloudRestoreBtn.textContent = tr('cloudRestoreBtn');

    syncModeBanner();
    renderManageList();
    renderCrmLists();
  }

  function syncModeBanner() {
    const cloudOn = CLOUD.isCloudEnabled();
    const badge = document.getElementById('sync-status-btn');
    badge.classList.toggle('is-cloud', cloudOn);
    document.getElementById('sync-status-text').textContent = cloudOn ? tr('syncCloud') : tr('syncLocal');
    document.getElementById('mode-banner-title').textContent = cloudOn ? tr('bannerTitleCloud') : tr('bannerTitleLocal');
    document.getElementById('mode-banner-desc').textContent = cloudOn ? tr('bannerDescCloud') : tr('bannerDescLocal');
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.admin-tab-btn, .mobile-nav-btn').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.admin-panel').forEach((p) => {
      p.classList.toggle('is-active', p.id === `panel-${tabName}`);
    });
    if (window.innerWidth <= 768) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* --------------------------------------------------------------------------
     Authentication Gate (Supabase Auth when Cloud Enabled)
     -------------------------------------------------------------------------- */
  async function checkAuthState() {
    const client = CLOUD.getSupabaseClient();
    const authEl = document.getElementById('auth-section');
    const workspaceEl = document.getElementById('admin-workspace');
    const signOutBtn = document.getElementById('admin-signout-btn');

    if (!client) {
      authEl.style.display = 'none';
      workspaceEl.style.display = 'block';
      signOutBtn.textContent = tr('authCloudLoginSwitchBtn');
      signOutBtn.style.display = 'inline-flex';
      return true;
    }

    try {
      const { data } = await client.auth.getSession();
      const loggedIn = Boolean(data && data.session);
      authEl.style.display = loggedIn ? 'none' : 'block';
      workspaceEl.style.display = loggedIn ? 'block' : 'none';
      signOutBtn.textContent = tr('authSignOutBtn');
      signOutBtn.style.display = loggedIn ? 'inline-flex' : 'none';
      return loggedIn;
    } catch (e) {
      authEl.style.display = 'block';
      workspaceEl.style.display = 'none';
      signOutBtn.style.display = 'none';
      setAuthMessage(tr('authErrNetwork'), '');
      return false;
    }
  }

  function formatAuthError(err) {
    const msg = String((err && err.message) || err || '');
    if (/failed to fetch|network|load failed|timeout|err_/i.test(msg)) return tr('authErrNetwork');
    if (/invalid login credentials/i.test(msg)) return tr('authErrInvalidCreds');
    if (/email not confirmed/i.test(msg)) return tr('authErrUnconfirmed');
    return msg || tr('authErrNetwork');
  }

  function setAuthMessage(errMsg, infoMsg) {
    const errEl = document.getElementById('auth-error');
    const infoEl = document.getElementById('auth-info');
    if (errEl) errEl.textContent = errMsg || '';
    if (infoEl) {
      infoEl.textContent = infoMsg || '';
      infoEl.classList.toggle('is-visible', Boolean(infoMsg));
    }
  }

  function initAuthEvents() {
    const form = document.getElementById('admin-login-form');
    const signOutBtn = document.getElementById('admin-signout-btn');
    const setupBtn = document.getElementById('auth-open-setup-btn');
    const signUpBtn = document.getElementById('auth-signup-btn');
    const otpBtn = document.getElementById('auth-otp-btn');
    const localAuthBtn = document.getElementById('auth-local-btn');
    const redirectUrl = window.location.href.split('#')[0];

    const clientOnLoad = CLOUD.getSupabaseClient();
    if (clientOnLoad && clientOnLoad.auth && typeof clientOnLoad.auth.onAuthStateChange === 'function') {
      clientOnLoad.auth.onAuthStateChange(async (event) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'SIGNED_OUT') {
          const ok = await checkAuthState();
          if (ok) await refreshAllData();
        }
      });
    }

    if (localAuthBtn) {
      localAuthBtn.addEventListener('click', async () => {
        CLOUD.saveCloudConfig('', '');
        document.getElementById('cloud-url').value = '';
        document.getElementById('cloud-anon').value = '';
        setAuthMessage('', '');
        syncModeBanner();
        await checkAuthState();
        switchTab('upload');
        await refreshAllData();
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        setAuthMessage('', '');

        if (!email || !password) {
          setAuthMessage(tr('authErrMissing'), '');
          return;
        }
        const client = CLOUD.getSupabaseClient();
        if (!client) return;
        try {
          const { error } = await client.auth.signInWithPassword({ email, password });
          if (error) {
            setAuthMessage(formatAuthError(error), '');
            return;
          }
          await checkAuthState();
          await refreshAllData();
        } catch (err) {
          setAuthMessage(formatAuthError(err), '');
        }
      });
    }

    if (signUpBtn) {
      signUpBtn.addEventListener('click', async () => {
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        setAuthMessage('', '');

        if (!email) {
          setAuthMessage(tr('authErrEmail'), '');
          return;
        }
        if (!password || password.length < 6) {
          setAuthMessage(tr('authErrPassLen'), '');
          return;
        }
        const client = CLOUD.getSupabaseClient();
        if (!client) return;
        try {
          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: redirectUrl }
          });
          if (error) {
            setAuthMessage(formatAuthError(error), '');
            return;
          }
          if (data && data.session) {
            await checkAuthState();
            await refreshAllData();
          } else {
            setAuthMessage('', tr('authSignupConfirm').replace('{email}', email));
          }
        } catch (err) {
          setAuthMessage(formatAuthError(err), '');
        }
      });
    }

    if (otpBtn) {
      otpBtn.addEventListener('click', async () => {
        const email = document.getElementById('login-email').value.trim();
        setAuthMessage('', '');

        if (!email) {
          setAuthMessage(tr('authErrEmail'), '');
          return;
        }
        const client = CLOUD.getSupabaseClient();
        if (!client) return;
        try {
          const { error } = await client.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: redirectUrl }
          });
          if (error) {
            setAuthMessage(formatAuthError(error), '');
            return;
          }
          setAuthMessage('', tr('authOtpSent').replace('{email}', email));
        } catch (err) {
          setAuthMessage(formatAuthError(err), '');
        }
      });
    }

    if (signOutBtn) {
      signOutBtn.addEventListener('click', async () => {
        const client = CLOUD.getSupabaseClient();
        if (client) {
          try {
            await client.auth.signOut();
          } catch (e) {}
        } else {
          const restored = CLOUD.restoreDefaultCloudConfig();
          document.getElementById('cloud-url').value = restored.url;
          document.getElementById('cloud-anon').value = restored.anonKey;
          syncModeBanner();
        }
        setAuthMessage('', '');
        await checkAuthState();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (setupBtn) {
      setupBtn.addEventListener('click', () => {
        document.getElementById('auth-section').style.display = 'none';
        document.getElementById('admin-workspace').style.display = 'block';
        switchTab('cloud');
      });
    }
  }

  /* --------------------------------------------------------------------------
     Tab 1: Add / Edit Property Form & Photo Picker
     -------------------------------------------------------------------------- */
  function setPhotoPreview(src) {
    const box = document.getElementById('photo-preview-box');
    if (!box) return;
    if (src) {
      box.innerHTML = `<img src="${escapeHtml(src)}" alt="Selected Flat Preview" />`;
    } else {
      box.innerHTML = `<span id="photo-preview-empty">${escapeHtml(tr('photoEmpty'))}</span>`;
    }
  }

  function resetPropertyForm() {
    document.getElementById('property-upload-form').reset();
    document.getElementById('prop-edit-id').value = '';
    document.getElementById('cancel-edit-btn').style.display = 'none';
    document.getElementById('err-prop-form').textContent = '';
    state.selectedPhotoFile = null;
    setPhotoPreview('');
    applyAdminLang();
  }

  function loadPropertyIntoForm(proj) {
    switchTab('upload');
    document.getElementById('prop-edit-id').value = proj.id;
    document.getElementById('prop-name-en').value = proj.name.en || '';
    document.getElementById('prop-name-hi').value = proj.name.hi || '';
    document.getElementById('prop-type').value = proj.type || '2-3bhk';
    document.getElementById('prop-status').value = proj.status || 'ready';
    document.getElementById('prop-config').value = proj.config.en || '';
    document.getElementById('prop-area').value = proj.area.en || '';
    document.getElementById('prop-price').value = proj.price.en || '';
    document.getElementById('prop-location').value = proj.location.en || '';
    document.getElementById('prop-possession').value = proj.possession.en || '';
    document.getElementById('prop-rera').value = proj.rera || '';
    document.getElementById('prop-highlights').value = (proj.highlights.en || []).join(', ');
    document.getElementById('prop-desc').value = proj.desc.en || '';
    document.getElementById('prop-image-url').value = proj.image || '';
    state.selectedPhotoFile = null;
    setPhotoPreview(proj.image || '');
    document.getElementById('cancel-edit-btn').style.display = 'inline-flex';
    document.getElementById('prop-success-box').classList.remove('is-visible');
    applyAdminLang();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initPropertyForm() {
    const fileInput = document.getElementById('prop-photo-file');
    const cameraInput = document.getElementById('prop-photo-camera');
    const urlInput = document.getElementById('prop-image-url');
    const form = document.getElementById('property-upload-form');
    const cancelBtn = document.getElementById('cancel-edit-btn');

    function handlePhotoPicked(inputEl) {
      if (!inputEl) return;
      inputEl.addEventListener('change', () => {
        const file = inputEl.files && inputEl.files[0];
        if (!file) return;
        state.selectedPhotoFile = file;
        const objUrl = URL.createObjectURL(file);
        setPhotoPreview(objUrl);
      });
    }

    handlePhotoPicked(fileInput);
    handlePhotoPicked(cameraInput);

    if (urlInput) {
      urlInput.addEventListener('input', () => {
        if (!state.selectedPhotoFile) {
          setPhotoPreview(urlInput.value.trim());
        }
      });
    }

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PRESETS[btn.getAttribute('data-preset')];
        if (!preset) return;
        document.getElementById('prop-edit-id').value = '';
        document.getElementById('cancel-edit-btn').style.display = 'none';
        document.getElementById('prop-type').value = preset.type;
        document.getElementById('prop-status').value = preset.status;
        document.getElementById('prop-name-en').value = preset.nameEn;
        document.getElementById('prop-name-hi').value = preset.nameHi;
        document.getElementById('prop-config').value = preset.config;
        document.getElementById('prop-area').value = preset.area;
        document.getElementById('prop-price').value = preset.price;
        document.getElementById('prop-location').value = preset.location;
        document.getElementById('prop-possession').value = preset.possession;
        document.getElementById('prop-rera').value = preset.rera;
        document.getElementById('prop-highlights').value = preset.highlights;
        document.getElementById('prop-desc').value = preset.desc;
        document.getElementById('prop-image-url').value = preset.image;
        state.selectedPhotoFile = null;
        setPhotoPreview(preset.image);
      });
    });

    if (cancelBtn) cancelBtn.addEventListener('click', resetPropertyForm);

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('err-prop-form');
        const submitBtn = document.getElementById('prop-submit-btn');
        const successBox = document.getElementById('prop-success-box');

        errEl.textContent = '';
        successBox.classList.remove('is-visible');

        const nameEn = document.getElementById('prop-name-en').value.trim();
        const nameHi = document.getElementById('prop-name-hi').value.trim() || nameEn;
        const type = document.getElementById('prop-type').value;
        const status = document.getElementById('prop-status').value;
        const config = document.getElementById('prop-config').value.trim();
        const area = document.getElementById('prop-area').value.trim();
        const price = document.getElementById('prop-price').value.trim();
        const location = document.getElementById('prop-location').value.trim();
        const possession = document.getElementById('prop-possession').value.trim() || (status === 'ready' ? 'Ready to Move' : 'Upcoming');
        const rera = document.getElementById('prop-rera').value.trim() || 'RERA Registered';
        const highlightsRaw = document.getElementById('prop-highlights').value.trim();
        const desc = document.getElementById('prop-desc').value.trim() || `${config} at ${location}.`;
        const urlFallback = document.getElementById('prop-image-url').value.trim();

        if (!nameEn || !config || !area || !price || !location || (!state.selectedPhotoFile && !urlFallback)) {
          errEl.textContent = tr('errRequired');
          return;
        }

        const editId = document.getElementById('prop-edit-id').value.trim();
        const projectId = editId || `${slugify(nameEn)}-${Date.now().toString(36)}`;

        submitBtn.disabled = true;
        submitBtn.textContent = tr('savingText');

        try {
          let finalImageUrl = urlFallback;
          if (state.selectedPhotoFile) {
            finalImageUrl = await CLOUD.uploadPropertyImage(state.selectedPhotoFile, projectId);
          }

          const highlightsArr = highlightsRaw
            ? highlightsRaw.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4)
            : [config, 'Vaastu Compliant', 'Covered Parking'];

          const projectObj = {
            id: projectId,
            status,
            type,
            image: finalImageUrl,
            rera,
            isCustom: true,
            name: { en: nameEn, hi: nameHi },
            location: { en: location, hi: location },
            desc: { en: desc, hi: desc },
            config: { en: config, hi: config },
            area: { en: area, hi: area },
            price: { en: price, hi: price },
            possession: { en: possession, hi: possession },
            highlights: { en: highlightsArr, hi: highlightsArr },
            specs: {
              en: ['Vaastu-aligned layout', 'Branded bath & kitchen fittings', '24x7 Security & Power Backup', 'Covered Parking'],
              hi: ['वास्तु-सम्मत लेआउट', 'ब्रांडेड बाथ व किचन फिटिंग्स', '24x7 सुरक्षा व पावर बैकअप', 'कवर्ड पार्किंग']
            },
            variants: [
              {
                label: { en: config, hi: config },
                carpet: { en: area, hi: area },
                superArea: { en: area, hi: area },
                facing: { en: 'East / North Vaastu', hi: 'पूर्व / उत्तर वास्तु' },
                balconies: { en: 'Wide Balcony', hi: 'चौड़ी बालकनी' }
              }
            ]
          };

          const res = await CLOUD.saveProject(projectObj);
          await refreshAllData();
          resetPropertyForm();

          document.getElementById('prop-success-title').textContent = tr('successTitle');
          document.getElementById('prop-success-desc').textContent = (
            res.mode === 'cloud' ? tr('successDescCloud') : tr('successDescLocal')
          ).replace('{name}', nameEn);
          successBox.classList.add('is-visible');
        } catch (err) {
          errEl.textContent = err.message || 'Upload failed';
        } finally {
          submitBtn.disabled = false;
          applyAdminLang();
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     Tab 2: Manage Uploaded & Sample Flats
     -------------------------------------------------------------------------- */
  function renderManageList() {
    const container = document.getElementById('manage-list');
    const countEl = document.getElementById('count-manage');
    const hiddenSet = new Set(CLOUD.getHiddenSampleIds());
    const customIds = new Set(state.customProjects.map((p) => p.id));
    const baseVisible = DATA.projects.filter((p) => !customIds.has(p.id));
    const all = [...state.customProjects, ...baseVisible];

    const mCountManage = document.getElementById('m-count-manage');
    const activeCount = all.filter((p) => !hiddenSet.has(p.id)).length;
    if (countEl) countEl.textContent = String(activeCount);
    if (mCountManage) {
      mCountManage.textContent = String(activeCount);
      mCountManage.style.display = activeCount > 0 ? 'inline-flex' : 'none';
    }
    if (!container) return;

    if (all.length === 0) {
      container.innerHTML = `<p style="color:var(--text-muted);">${escapeHtml(tr('emptyManage'))}</p>`;
      return;
    }

    container.innerHTML = all
      .map((proj) => {
        const isCustom = Boolean(proj.isCustom);
        const isHidden = !isCustom && hiddenSet.has(proj.id);
        const badgeText = isCustom
          ? state.lang === 'hi' ? 'अपलोड किया गया' : 'Uploaded'
          : isHidden
            ? state.lang === 'hi' ? 'छिपा हुआ सैंपल' : 'Hidden Sample'
            : state.lang === 'hi' ? 'सैंपल प्रोजेक्ट' : 'Built-in Sample';

        return `
        <article class="manage-card ${isHidden ? 'is-hidden-sample' : ''}">
          <div class="manage-thumb">
            <img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.name[state.lang] || proj.name.en)}" />
            <div class="project-badges">
              <span class="status-badge">${escapeHtml(badgeText)}</span>
              <span class="rera-chip">${escapeHtml(proj.price[state.lang] || proj.price.en)}</span>
            </div>
          </div>
          <div class="manage-card-body">
            <div class="project-location">${escapeHtml(proj.location[state.lang] || proj.location.en)}</div>
            <h3 style="font-family:var(--font-display);font-size:1.45rem;">${escapeHtml(proj.name[state.lang] || proj.name.en)}</h3>
            <div style="font-size:0.86rem;color:var(--text-muted);">
              ${escapeHtml(proj.config[state.lang] || proj.config.en)} • ${escapeHtml(proj.area[state.lang] || proj.area.en)}
            </div>
            <div class="manage-card-actions">
              <button type="button" class="btn btn--outline-dark btn--sm" data-edit-proj="${escapeHtml(proj.id)}">
                ${state.lang === 'hi' ? 'एडिट करें' : 'Edit'}
              </button>
              ${
                isCustom
                  ? `<button type="button" class="btn btn--danger btn--sm" data-del-proj="${escapeHtml(proj.id)}">${state.lang === 'hi' ? 'हटाएँ' : 'Delete'}</button>`
                  : `<button type="button" class="btn btn--dark btn--sm" data-toggle-sample="${escapeHtml(proj.id)}">${
                      isHidden ? (state.lang === 'hi' ? 'साइट पर दिखाएँ' : 'Show on Site') : (state.lang === 'hi' ? 'साइट से छिपाएँ' : 'Hide Sample')
                    }</button>`
              }
            </div>
          </div>
        </article>`;
      })
      .join('');
  }

  /* --------------------------------------------------------------------------
     Tab 3: Full Website CMS Editor
     -------------------------------------------------------------------------- */
  function getEffectiveVal(overrides, lang, section, key, fallback) {
    return (
      (overrides && overrides[lang] && overrides[lang][section] && overrides[lang][section][key] !== undefined
        ? overrides[lang][section][key]
        : null) ?? fallback
    );
  }

  function populateSiteEditor() {
    const ov = CLOUD.getLocalSiteOverrides();
    const en = DATA.translations.en;
    const hi = DATA.translations.hi;

    document.getElementById('cms-brand-name-en').value = (ov.en && ov.en.brandName) || en.brandName;
    document.getElementById('cms-brand-name-hi').value = (ov.hi && ov.hi.brandName) || hi.brandName;
    document.getElementById('cms-brand-sub-en').value = (ov.en && ov.en.brandSub) || en.brandSub;
    document.getElementById('cms-brand-sub-hi').value = (ov.hi && ov.hi.brandSub) || hi.brandSub;

    document.getElementById('cms-hero-badge-en').value = getEffectiveVal(ov, 'en', 'hero', 'badge', en.hero.badge);
    document.getElementById('cms-hero-badge-hi').value = getEffectiveVal(ov, 'hi', 'hero', 'badge', hi.hero.badge);
    document.getElementById('cms-hero-title-en').value = getEffectiveVal(ov, 'en', 'hero', 'titleStart', en.hero.titleStart);
    document.getElementById('cms-hero-accent-en').value = getEffectiveVal(ov, 'en', 'hero', 'titleAccent', en.hero.titleAccent);
    document.getElementById('cms-hero-title-hi').value = getEffectiveVal(ov, 'hi', 'hero', 'titleStart', hi.hero.titleStart);
    document.getElementById('cms-hero-accent-hi').value = getEffectiveVal(ov, 'hi', 'hero', 'titleAccent', hi.hero.titleAccent);
    document.getElementById('cms-hero-sub-en').value = getEffectiveVal(ov, 'en', 'hero', 'subtitle', en.hero.subtitle);
    document.getElementById('cms-hero-sub-hi').value = getEffectiveVal(ov, 'hi', 'hero', 'subtitle', hi.hero.subtitle);

    // Media slots
    const media = ov.media || {};
    const heroImg = media.hero || 'assets/images/hero-tower.jpg';
    const aboutImg = media.about || 'assets/images/interior-living.jpg';
    const clubImg = media.club || 'assets/images/amenities-club.jpg';
    document.getElementById('url-site-hero').value = heroImg;
    document.getElementById('preview-site-hero').src = heroImg;
    document.getElementById('url-site-about').value = aboutImg;
    document.getElementById('preview-site-about').src = aboutImg;
    document.getElementById('url-site-club').value = clubImg;
    document.getElementById('preview-site-club').src = clubImg;

    // 4 Metrics
    const metricsEn = (ov.en && ov.en.hero && ov.en.hero.metrics) || en.hero.metrics;
    const metricsHi = (ov.hi && ov.hi.hero && ov.hi.hero.metrics) || hi.hero.metrics;
    const mGrid = document.getElementById('cms-metrics-grid');
    mGrid.innerHTML = [0, 1, 2, 3]
      .map(
        (i) => `
        <div class="form-field">
          <label for="cms-m-val-en-${i}">Metric ${i + 1} Value (EN / हिंदी)</label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;">
            <input type="text" id="cms-m-val-en-${i}" value="${escapeHtml(metricsEn[i].value)}" placeholder="EN" />
            <input type="text" id="cms-m-val-hi-${i}" value="${escapeHtml(metricsHi[i].value)}" placeholder="हिंदी" />
          </div>
          <label for="cms-m-lbl-en-${i}" style="margin-top:6px;">Metric ${i + 1} Label (EN / हिंदी)</label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;">
            <input type="text" id="cms-m-lbl-en-${i}" value="${escapeHtml(metricsEn[i].label)}" placeholder="EN" />
            <input type="text" id="cms-m-lbl-hi-${i}" value="${escapeHtml(metricsHi[i].label)}" placeholder="हिंदी" />
          </div>
        </div>`
      )
      .join('');

    // Contact & Social
    let savedSocial = {};
    try {
      savedSocial = JSON.parse(localStorage.getItem(CLOUD.KEYS.socialLinks || 'chirayu_social_links_v1') || '{}');
    } catch (e) {}
    const socialMerged = { ...DATA.defaultSocialLinks, ...(ov.social || {}), ...savedSocial };
    document.getElementById('cms-phone').value = socialMerged.phone || '6377764829';
    document.getElementById('cms-insta').value = socialMerged.instagram || '';
    document.getElementById('cms-yt').value = socialMerged.youtube || '';
    document.getElementById('cms-web').value = socialMerged.website || '';

    const addrEn = (ov.en && ov.en.contactAddress) || en.contact.details[0].value;
    const addrHi = (ov.hi && ov.hi.contactAddress) || hi.contact.details[0].value;
    const hoursEn = (ov.en && ov.en.contactHours) || en.contact.details[1].value;
    const hoursHi = (ov.hi && ov.hi.contactHours) || hi.contact.details[1].value;
    const emailVal = ov.email || en.contact.details[2].value;

    document.getElementById('cms-email').value = emailVal;
    document.getElementById('cms-addr-en').value = addrEn;
    document.getElementById('cms-addr-hi').value = addrHi;
    document.getElementById('cms-hours-en').value = hoursEn;
    document.getElementById('cms-hours-hi').value = hoursHi;

    // About & Footer
    document.getElementById('cms-pos-pct').value = (ov.en && ov.en.about && ov.en.about.floatingNum) || en.about.floatingNum;
    document.getElementById('cms-about-title-en').value = getEffectiveVal(ov, 'en', 'about', 'title', en.about.title);
    document.getElementById('cms-about-title-hi').value = getEffectiveVal(ov, 'hi', 'about', 'title', hi.about.title);
    document.getElementById('cms-about-lead-en').value = getEffectiveVal(ov, 'en', 'about', 'lead', en.about.lead);
    document.getElementById('cms-about-lead-hi').value = getEffectiveVal(ov, 'hi', 'about', 'lead', hi.about.lead);
    document.getElementById('cms-footer-tag-en').value = getEffectiveVal(ov, 'en', 'footer', 'tagline', en.footer.tagline);
    document.getElementById('cms-footer-tag-hi').value = getEffectiveVal(ov, 'hi', 'footer', 'tagline', hi.footer.tagline);
  }

  function initSiteEditor() {
    // Handle 3 main website image uploads
    [
      { fileId: 'file-site-hero', urlId: 'url-site-hero', previewId: 'preview-site-hero', slot: 'site-hero' },
      { fileId: 'file-site-about', urlId: 'url-site-about', previewId: 'preview-site-about', slot: 'site-about' },
      { fileId: 'file-site-club', urlId: 'url-site-club', previewId: 'preview-site-club', slot: 'site-club' }
    ].forEach(({ fileId, urlId, previewId, slot }) => {
      const fEl = document.getElementById(fileId);
      const uEl = document.getElementById(urlId);
      const pEl = document.getElementById(previewId);
      if (fEl) {
        fEl.addEventListener('change', async () => {
          const file = fEl.files && fEl.files[0];
          if (!file) return;
          try {
            const uploadedUrl = await CLOUD.uploadPropertyImage(file, slot);
            uEl.value = uploadedUrl;
            pEl.src = uploadedUrl;
          } catch (err) {
            document.getElementById('err-site-editor').textContent = err.message || 'Image upload error';
          }
        });
      }
      if (uEl) {
        uEl.addEventListener('input', () => {
          if (uEl.value.trim()) pEl.src = uEl.value.trim();
        });
      }
    });

    const form = document.getElementById('site-editor-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('err-site-editor');
        const saveBtn = document.getElementById('site-save-btn');
        const successBox = document.getElementById('site-save-success');
        errEl.textContent = '';
        successBox.classList.remove('is-visible');

        saveBtn.disabled = true;
        try {
          const metricsEn = [0, 1, 2, 3].map((i) => ({
            value: document.getElementById(`cms-m-val-en-${i}`).value.trim(),
            label: document.getElementById(`cms-m-lbl-en-${i}`).value.trim()
          }));
          const metricsHi = [0, 1, 2, 3].map((i) => ({
            value: document.getElementById(`cms-m-val-hi-${i}`).value.trim(),
            label: document.getElementById(`cms-m-lbl-hi-${i}`).value.trim()
          }));

          const posPct = document.getElementById('cms-pos-pct').value.trim() || '98.4%';
          const phoneClean = document.getElementById('cms-phone').value.replace(/\D/g, '').slice(-10) || '6377764829';
          const social = {
            instagram: document.getElementById('cms-insta').value.trim(),
            youtube: document.getElementById('cms-yt').value.trim(),
            website: document.getElementById('cms-web').value.trim(),
            phone: phoneClean
          };

          const overrides = {
            email: document.getElementById('cms-email').value.trim(),
            social,
            media: {
              hero: document.getElementById('url-site-hero').value.trim() || 'assets/images/hero-tower.jpg',
              about: document.getElementById('url-site-about').value.trim() || 'assets/images/interior-living.jpg',
              club: document.getElementById('url-site-club').value.trim() || 'assets/images/amenities-club.jpg'
            },
            en: {
              brandName: document.getElementById('cms-brand-name-en').value.trim(),
              brandSub: document.getElementById('cms-brand-sub-en').value.trim(),
              contactAddress: document.getElementById('cms-addr-en').value.trim(),
              contactHours: document.getElementById('cms-hours-en').value.trim(),
              hero: {
                badge: document.getElementById('cms-hero-badge-en').value.trim(),
                titleStart: document.getElementById('cms-hero-title-en').value.trim(),
                titleAccent: document.getElementById('cms-hero-accent-en').value.trim(),
                subtitle: document.getElementById('cms-hero-sub-en').value.trim(),
                metrics: metricsEn
              },
              about: {
                title: document.getElementById('cms-about-title-en').value.trim(),
                lead: document.getElementById('cms-about-lead-en').value.trim(),
                floatingNum: posPct
              },
              footer: {
                tagline: document.getElementById('cms-footer-tag-en').value.trim()
              }
            },
            hi: {
              brandName: document.getElementById('cms-brand-name-hi').value.trim(),
              brandSub: document.getElementById('cms-brand-sub-hi').value.trim(),
              contactAddress: document.getElementById('cms-addr-hi').value.trim(),
              contactHours: document.getElementById('cms-hours-hi').value.trim(),
              hero: {
                badge: document.getElementById('cms-hero-badge-hi').value.trim(),
                titleStart: document.getElementById('cms-hero-title-hi').value.trim(),
                titleAccent: document.getElementById('cms-hero-accent-hi').value.trim(),
                subtitle: document.getElementById('cms-hero-sub-hi').value.trim(),
                metrics: metricsHi
              },
              about: {
                title: document.getElementById('cms-about-title-hi').value.trim(),
                lead: document.getElementById('cms-about-lead-hi').value.trim(),
                floatingNum: posPct
              },
              footer: {
                tagline: document.getElementById('cms-footer-tag-hi').value.trim()
              }
            }
          };

          // Sync social localStorage too for seamless backwards compatibility
          localStorage.setItem('chirayu_social_links_v1', JSON.stringify(social));
          const res = await CLOUD.saveSiteOverrides(overrides);

          document.getElementById('site-save-success-title').textContent = tr('siteSavedTitle');
          document.getElementById('site-save-success-desc').textContent =
            res.mode === 'cloud' ? tr('siteSavedDescCloud') : tr('siteSavedDescLocal');
          successBox.classList.add('is-visible');
        } catch (err) {
          errEl.textContent = err.message || 'Save failed';
        } finally {
          saveBtn.disabled = false;
        }
      });
    }

    const resetBtn = document.getElementById('site-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        if (!window.confirm(tr('resetConfirm'))) return;
        await CLOUD.resetSiteOverrides();
        populateSiteEditor();
      });
    }
  }

  /* --------------------------------------------------------------------------
     Tab 4: Bookings & Visitor Ratings CRM
     -------------------------------------------------------------------------- */
  function renderCrmLists() {
    const visitsEl = document.getElementById('crm-visits-list');
    const ratingsEl = document.getElementById('crm-ratings-list');
    const countEl = document.getElementById('count-crm');

    const crmCount = state.siteVisits.length + state.ratings.length;
    if (countEl) countEl.textContent = String(crmCount);
    const mCountCrm = document.getElementById('m-count-crm');
    if (mCountCrm) {
      mCountCrm.textContent = String(crmCount);
      mCountCrm.style.display = crmCount > 0 ? 'inline-flex' : 'none';
    }

    if (visitsEl) {
      if (state.siteVisits.length === 0) {
        visitsEl.innerHTML = `<p style="color:var(--text-muted);">${escapeHtml(tr('emptyVisits'))}</p>`;
      } else {
        visitsEl.innerHTML = state.siteVisits
          .map((v) => {
            const digits = String(v.phone || '').replace(/\D/g, '').slice(-10);
            const visitId = v.id || v.ref_id;
            return `
            <div class="crm-item">
              <div class="crm-item-head">
                <strong>${escapeHtml(v.name)}</strong>
                <span class="highlight-tag">${escapeHtml(v.ref_id || '')}</span>
              </div>
              <div class="crm-meta">
                ${escapeHtml(v.project_name || v.project_id || '')}
                ${v.visit_date ? ` • 📅 ${escapeHtml(v.visit_date)}` : ''}
              </div>
              ${v.message ? `<p style="font-size:0.86rem;margin-top:6px;">${escapeHtml(v.message)}</p>` : ''}
              <div style="display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap;">
                ${digits ? `<a href="tel:+91${digits}" class="btn btn--primary btn--sm">📞 Call +91 ${digits}</a>` : ''}
                <select class="visit-status-select" data-visit-status="${escapeHtml(visitId)}" style="padding:6px 10px;border-radius:6px;border:1px solid var(--border-light-strong);">
                  <option value="new" ${v.status === 'new' ? 'selected' : ''}>New</option>
                  <option value="contacted" ${v.status === 'contacted' ? 'selected' : ''}>Contacted</option>
                  <option value="visited" ${v.status === 'visited' ? 'selected' : ''}>Visited</option>
                </select>
              </div>
            </div>`;
          })
          .join('');
      }
    }

    if (ratingsEl) {
      if (state.ratings.length === 0) {
        ratingsEl.innerHTML = `<p style="color:var(--text-muted);">${escapeHtml(tr('emptyRatings'))}</p>`;
      } else {
        ratingsEl.innerHTML = state.ratings
          .map((r) => {
            const stars = '★'.repeat(r.rating || 5) + '☆'.repeat(5 - (r.rating || 5));
            const key = r.id || r.created_at || '';
            return `
            <div class="crm-item">
              <div class="crm-item-head">
                <span class="card-stars" style="margin:0;">${stars}</span>
                ${
                  key
                    ? `<button type="button" class="btn btn--danger btn--sm" data-del-rating="${escapeHtml(key)}">${state.lang === 'hi' ? 'हटाएँ' : 'Delete'}</button>`
                    : ''
                }
              </div>
              <p style="font-size:0.88rem;margin:6px 0;">${escapeHtml(r.quote)}</p>
              <div class="crm-meta"><strong>${escapeHtml(r.name)}</strong></div>
            </div>`;
          })
          .join('');
      }
    }
  }

  /* --------------------------------------------------------------------------
     Tab 5: Cloud Setup (Supabase) & Backup Export
     -------------------------------------------------------------------------- */
  function initCloudSetupTab() {
    const cfg = CLOUD.getCloudConfig();
    document.getElementById('cloud-url').value = cfg.url;
    document.getElementById('cloud-anon').value = cfg.anonKey;

    const sqlSnippet = `-- Run in Supabase Dashboard -> SQL Editor (full script in supabase/schema.sql)\ncreate table if not exists public.projects (...);\ncreate table if not exists public.site_visits (...);\ncreate table if not exists public.ratings (...);\ncreate table if not exists public.site_settings (...);\n-- See supabase/schema.sql for full RLS policies and property-images bucket.`;
    const previewBox = document.getElementById('sql-preview-box');
    if (previewBox) {
      fetch('supabase/schema.sql')
        .then((r) => (r.ok ? r.text() : sqlSnippet))
        .then((txt) => {
          previewBox.textContent = txt;
        })
        .catch(() => {
          previewBox.textContent = sqlSnippet;
        });
    }

    const form = document.getElementById('cloud-config-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const url = document.getElementById('cloud-url').value;
        const anon = document.getElementById('cloud-anon').value;
        CLOUD.saveCloudConfig(url, anon);
        const msgBox = document.getElementById('cloud-save-msg');
        document.getElementById('cloud-save-msg-text').textContent = tr('cloudSaved');
        msgBox.classList.add('is-visible');
        syncModeBanner();
        const ok = await checkAuthState();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (ok) await refreshAllData();
      });
    }

    document.getElementById('cloud-clear-btn').addEventListener('click', async () => {
      CLOUD.saveCloudConfig('', '');
      document.getElementById('cloud-url').value = '';
      document.getElementById('cloud-anon').value = '';
      const msgBox = document.getElementById('cloud-save-msg');
      document.getElementById('cloud-save-msg-text').textContent = tr('cloudCleared');
      msgBox.classList.add('is-visible');
      syncModeBanner();
      await checkAuthState();
      await refreshAllData();
    });

    const restoreBtn = document.getElementById('cloud-restore-btn');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', async () => {
        const restored = CLOUD.restoreDefaultCloudConfig();
        document.getElementById('cloud-url').value = restored.url;
        document.getElementById('cloud-anon').value = restored.anonKey;
        const msgBox = document.getElementById('cloud-save-msg');
        document.getElementById('cloud-save-msg-text').textContent = tr('cloudSaved');
        msgBox.classList.add('is-visible');
        syncModeBanner();
        const ok = await checkAuthState();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (ok) await refreshAllData();
      });
    }

    document.getElementById('copy-sql-btn').addEventListener('click', async () => {
      const sqlText = document.getElementById('sql-preview-box').textContent;
      try {
        await navigator.clipboard.writeText(sqlText);
        const msgBox = document.getElementById('cloud-save-msg');
        document.getElementById('cloud-save-msg-text').textContent = tr('copiedSql');
        msgBox.classList.add('is-visible');
      } catch (e) {}
    });

    document.getElementById('export-data-btn').addEventListener('click', () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        projects: state.customProjects,
        siteOverrides: CLOUD.getLocalSiteOverrides(),
        siteVisits: state.siteVisits,
        ratings: state.ratings
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'chirayu-cms-backup.json';
      a.click();
    });
  }

  /* --------------------------------------------------------------------------
     Data Refresh & Global Listeners
     -------------------------------------------------------------------------- */
  async function refreshAllData() {
    try {
      const [projects, visits, ratings] = await Promise.all([
        CLOUD.fetchCustomProjects(),
        CLOUD.fetchSiteVisits(),
        CLOUD.fetchVisitorRatings(),
        CLOUD.fetchSiteOverrides()
      ]);
      state.customProjects = projects;
      state.siteVisits = visits;
      state.ratings = ratings;
    } catch (e) {
      // Fall back cleanly if cloud is unreachable
    }
    populateSiteEditor();
    renderManageList();
    renderCrmLists();
  }

  function bindGlobalEvents() {
    document.querySelectorAll('[data-admin-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.getAttribute('data-admin-lang');
        localStorage.setItem('chirayu_lang', state.lang);
        applyAdminLang();
      });
    });

    document.querySelectorAll('.admin-tab-btn, .mobile-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    const installBtn = document.getElementById('install-pwa-btn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (installBtn) installBtn.style.display = 'inline-flex';
    });
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!state.deferredInstallPrompt) return;
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice;
        state.deferredInstallPrompt = null;
        installBtn.style.display = 'none';
      });
    }

    document.getElementById('sync-status-btn').addEventListener('click', () => switchTab('cloud'));
    document.getElementById('banner-cloud-btn').addEventListener('click', () => switchTab('cloud'));

    document.addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-proj]');
      if (editBtn) {
        const id = editBtn.getAttribute('data-edit-proj');
        const target =
          state.customProjects.find((p) => p.id === id) || DATA.projects.find((p) => p.id === id);
        if (target) loadPropertyIntoForm(target);
        return;
      }

      const delBtn = e.target.closest('[data-del-proj]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-del-proj');
        await CLOUD.deleteProject(id);
        await refreshAllData();
        return;
      }

      const toggleBtn = e.target.closest('[data-toggle-sample]');
      if (toggleBtn) {
        const id = toggleBtn.getAttribute('data-toggle-sample');
        const hidden = new Set(CLOUD.getHiddenSampleIds());
        CLOUD.toggleSampleVisibility(id, !hidden.has(id));
        renderManageList();
        return;
      }

      const delRatingBtn = e.target.closest('[data-del-rating]');
      if (delRatingBtn) {
        const key = delRatingBtn.getAttribute('data-del-rating');
        await CLOUD.deleteRating(key);
        await refreshAllData();
      }
    });

    document.addEventListener('change', async (e) => {
      const statusSel = e.target.closest('[data-visit-status]');
      if (statusSel) {
        await CLOUD.updateSiteVisitStatus(
          statusSel.getAttribute('data-visit-status'),
          statusSel.value
        );
      }
    });

    window.addEventListener('storage', () => {
      refreshAllData();
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    bindGlobalEvents();
    initAuthEvents();
    initPropertyForm();
    initSiteEditor();
    initCloudSetupTab();
    populateSiteEditor();
    applyAdminLang();
    const ok = await checkAuthState();
    if (ok) await refreshAllData();
  });
})();
