/* ===== js/app.js ===== */
/* ==========================================================================
   SAHATE — router, app shell, navigation, global bindings
   ========================================================================== */
window.SAHATE = window.SAHATE || {};

(function (S) {
  'use strict';

  const U = S.ui;
  const ROLE_LABEL = { pasien: 'Pasien', kader: 'Kader Kesehatan', perawat: 'Perawat' };
  const PATIENT_ONLY = ['obat', 'selfmanagement', 'skrining'];
  const STAFF_ONLY = ['pasien', 'followup', 'laporan'];
  const NURSE_ONLY = ['asuhan'];

  function isTrialMode() {
    if (S.runtime && typeof S.runtime.isTrial === 'boolean') return S.runtime.isTrial;
    const cfg = window.SAHATE_CONFIG || window.SAHATE_GAS || {};
    return String(cfg.environment || cfg.environmentMode || '').toLowerCase() === 'trial';
  }

  S.isTrialMode = isTrialMode;
  S.modeBanner = function () {
    return isTrialMode()
      ? '<div class="trial-mode-banner" role="status"><span>' + U.icon('alert-triangle') + '</span><strong>MODE UJI COBA</strong><span>Data hanya untuk pengujian dan tidak masuk ke dashboard produksi.</span></div>'
      : '';
  };

  function scrollTop() {
    const root = document.getElementById('sahate-root');
    if (root) root.scrollTop = 0;
    else window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------------
   * Navigation configuration
   * ---------------------------------------------------------------------- */
  function navConfig(user) {
    if (user.role === 'pasien') {
      return [
        { label: 'Menu Utama', items: [
          { key: 'dashboard', href: '#/app/dashboard', icon: 'home', label: 'Dashboard' },
          { key: 'monitoring', href: '#/app/monitoring', icon: 'activity', label: 'Monitoring TD' },
          { key: 'skrining', href: '#/app/skrining', icon: 'clipboard-check', label: 'Skrining' },
          { key: 'obat', href: '#/app/obat', icon: 'pill', label: 'Obat & Kepatuhan' },
          { key: 'selfmanagement', href: '#/app/selfmanagement', icon: 'list-checks', label: 'Self-Management' },
          { key: 'edukasi', href: '#/app/edukasi', icon: 'book-open', label: 'Edukasi Kesehatan' }
        ] },
        { label: 'Akun', items: [
          { key: 'kesehatan', href: '#/app/kesehatan', icon: 'heart-pulse', label: 'Data Kesehatan' },
          { key: 'profil', href: '#/app/profil', icon: 'user', label: 'Profil Saya' },
          { key: 'notifikasi', href: '#/app/notifikasi', icon: 'bell', label: 'Notifikasi', badge: true }
        ] }
      ];
    }
    const items = [
      { key: 'dashboard', href: '#/app/dashboard', icon: 'home', label: 'Dashboard' },
      { key: 'pasien', href: '#/app/pasien', icon: 'users', label: 'Pasien Binaan' },
      { key: 'monitoring', href: '#/app/monitoring', icon: 'activity', label: 'Monitoring TD' }
    ];
    if (user.role === 'perawat') {
      items.push({ key: 'asuhan', href: '#/app/asuhan', icon: 'file-text', label: 'Asuhan Keperawatan' });
    }
    items.push({ key: 'followup', href: '#/app/followup', icon: 'clipboard-list', label: 'Tindak Lanjut' });
    items.push({ key: 'edukasi', href: '#/app/edukasi', icon: 'book-open', label: 'Edukasi Kesehatan' });
    items.push({ key: 'laporan', href: '#/app/laporan', icon: 'chart-line', label: 'Laporan' });
    items.push({ key: 'notifikasi', href: '#/app/notifikasi', icon: 'bell', label: 'Notifikasi', badge: true });

    return [
      { label: user.role === 'perawat' ? 'Asuhan & Pemantauan' : 'Pemantauan Komunitas', items: items },
      { label: 'Akun', items: [
        { key: 'kesehatan', href: '#/app/kesehatan', icon: 'heart-pulse', label: 'Data Kesehatan' },
        { key: 'akun', href: '#/app/akun', icon: 'shield', label: 'Akun Saya' }
      ] }
    ];
  }

  function bottomNav(user) {
    if (user.role === 'pasien') {
      return [
        { key: 'dashboard', href: '#/app/dashboard', icon: 'home', label: 'Beranda' },
        { key: 'monitoring', href: '#/app/monitoring', icon: 'activity', label: 'Monitoring' },
        { key: 'skrining', href: '#/app/skrining', icon: 'clipboard-check', label: 'Skrining' },
        { key: 'edukasi', href: '#/app/edukasi', icon: 'book-open', label: 'Edukasi' }
      ];
    }
    const list = [
      { key: 'dashboard', href: '#/app/dashboard', icon: 'home', label: 'Beranda' },
      { key: 'pasien', href: '#/app/pasien', icon: 'users', label: 'Pasien' },
      { key: 'monitoring', href: '#/app/monitoring', icon: 'activity', label: 'Monitoring' }
    ];
    list.push(user.role === 'perawat'
      ? { key: 'asuhan', href: '#/app/asuhan', icon: 'file-text', label: 'Asuhan' }
      : { key: 'followup', href: '#/app/followup', icon: 'clipboard-list', label: 'Tindak Lanjut' });
    return list;
  }

  function navHtml(user, opts) {
    opts = opts || {};
    const notifCount = S.store.notificationCountFor(user);
    return navConfig(user).map(function (group) {
      return '<div class="nav-label">' + group.label + '</div>' +
        group.items.map(function (item) {
          const badge = item.badge && notifCount ? '<span class="nav-badge">' + (notifCount > 9 ? '9+' : notifCount) + '</span>' : '';
          return '<a href="' + item.href + '" data-nav="' + item.key + '">' + U.icon(item.icon) + '<span>' + item.label + '</span>' + badge + '</a>';
        }).join('');
    }).join('');
  }

  /* ------------------------------------------------------------------------
   * App shell
   * ---------------------------------------------------------------------- */
  function shellHtml(user, page, section) {
    const notifCount = S.store.notificationCountFor(user);
    const profileHref = user.role === 'pasien' ? '#/app/profil' : '#/app/akun';
    const initials = S.initials(user.name);
    const roleLabel = ROLE_LABEL[user.role] || 'Pengguna';
    const musicOn = U.music.isPlaying();

    const sidebar = '<aside class="sidebar">' +
      '<a class="sidebar-brand" href="#/app/dashboard"><img src="data:image/png;base64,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" alt="Logo SAHATE"><div><strong>SAHATE</strong><span>Sadar Hipertensi</span></div></a>' +
      '<nav class="side-nav">' + navHtml(user) + '</nav>' +
      '<div class="sidebar-foot">' +
        '<div class="sidebar-user">' + U.avatar(user.name) +
          '<div class="grow" style="min-width:0"><div class="u-name">' + S.esc(user.name) + '</div><div class="u-role">' + roleLabel + '</div></div>' +
          '<button type="button" class="icon-btn" data-action="logout" aria-label="Keluar" title="Keluar">' + U.icon('log-out') + '</button>' +
        '</div>' +
      '</div>' +
    '</aside>';

    const topbar = '<header class="topbar">' +
      '<button type="button" class="icon-btn menu-toggle" data-drawer-toggle aria-label="Buka menu">' + U.icon('menu') + '</button>' +
      '<div class="topbar-title"><h1>' + S.esc(page.title || 'SAHATE') + '</h1><p>' + S.esc(page.subtitle || '') + '</p></div>' +
      '<div class="topbar-actions">' +
        '<button type="button" class="icon-btn js-music' + (musicOn ? ' active' : '') + '" aria-pressed="' + (musicOn ? 'true' : 'false') + '" aria-label="' + (musicOn ? 'Matikan lagu SAHATE' : 'Putar lagu SAHATE') + '" title="' + (musicOn ? 'Matikan lagu SAHATE' : 'Putar lagu SAHATE') + '">' + U.icon('music') + '</button>' +
        '<a class="icon-btn notif-btn" href="#/app/notifikasi" aria-label="Notifikasi" title="Notifikasi">' + U.icon('bell') +
          (notifCount ? '<span class="dot-count">' + (notifCount > 9 ? '9+' : notifCount) + '</span>' : '') + '</a>' +
        '<a href="' + profileHref + '" aria-label="Akun saya" title="Akun saya"><span class="avatar">' + S.esc(initials) + '</span></a>' +
      '</div>' +
    '</header>';

    const bottom = '<nav class="bottom-nav" aria-label="Navigasi utama">' +
      bottomNav(user).map(function (item) {
        return '<a href="' + item.href + '" data-nav="' + item.key + '">' + U.icon(item.icon) + '<span>' + item.label + '</span></a>';
      }).join('') +
      '<button type="button" data-drawer-toggle aria-label="Menu lainnya">' + U.icon('menu') + '<span>Menu</span></button>' +
    '</nav>';

    const drawer = '<div class="nav-drawer-overlay" data-drawer-close></div>' +
      '<aside class="nav-drawer" id="nav-drawer" aria-label="Menu aplikasi">' +
        '<div class="drawer-head">' + U.avatar(user.name) +
          '<div><h3>' + S.esc(user.name) + '</h3><p>' + roleLabel + '</p></div>' +
          '<button type="button" class="icon-btn" data-drawer-close aria-label="Tutup menu">' + U.icon('x') + '</button>' +
        '</div>' +
        '<nav class="drawer-nav">' + navHtml(user) + '</nav>' +
        '<div class="drawer-foot">' +
          '<button type="button" class="btn btn-outline btn-block" data-action="logout">' + U.icon('log-out') + 'Keluar</button>' +
        '</div>' +
      '</aside>';

    return S.modeBanner() + '<div class="app-shell">' + sidebar +
      '<div class="app-main">' + topbar +
        '<main class="page" id="page-content">' + page.content + '</main>' +
      '</div>' + bottom + drawer +
    '</div>';
  }

  function markActiveNav(section) {
    const map = {
      dashboard: 'dashboard', monitoring: 'monitoring', skrining: 'skrining', obat: 'obat',
      selfmanagement: 'selfmanagement', edukasi: 'edukasi', notifikasi: 'notifikasi',
      profil: 'profil', akun: 'akun', kesehatan: 'kesehatan', pasien: 'pasien',
      followup: 'followup', asuhan: 'asuhan', laporan: 'laporan'
    };
    const key = map[section] || section;
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === key);
    });
  }

  /* ------------------------------------------------------------------------
   * Routing
   * ---------------------------------------------------------------------- */
  function parseHash() {
    const raw = String(location.hash || '').replace(/^#\/?/, '');
    const parts = raw.split('?');
    const segments = parts[0].split('/').filter(Boolean).map(function (s) {
      try { return decodeURIComponent(s); } catch (e) { return s; }
    });
    const query = {};
    (parts[1] || '').split('&').filter(Boolean).forEach(function (pair) {
      const kv = pair.split('=');
      query[decodeURIComponent(kv[0] || '')] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
    });
    return { segments: segments, query: query };
  }

  function notFoundPage() {
    return {
      title: 'Halaman tidak ditemukan',
      subtitle: '',
      content: '<div class="empty" style="padding:60px 20px">' + U.icBox('search', '', 'lg') +
        '<h3>Halaman tidak ditemukan</h3><p>Tautan yang Anda buka tidak tersedia atau sudah berubah.</p>' +
        '<a class="btn btn-primary" href="#/app/dashboard">Kembali ke Dashboard</a></div>'
    };
  }

  function redirectTo(hash) {
    if (location.hash === hash) { render(); return; }
    location.hash = hash;
  }

  function resolvePage(user, segments, query) {
    const section = segments[0] || 'dashboard';

    if (user.role === 'pasien' && STAFF_ONLY.indexOf(section) >= 0) {
      U.toast('Halaman tersebut hanya tersedia untuk kader dan perawat.', 'info');
      redirectTo('#/app/dashboard');
      return null;
    }
    if (user.role !== 'pasien' && PATIENT_ONLY.indexOf(section) >= 0) {
      U.toast('Halaman tersebut khusus untuk pasien.', 'info');
      redirectTo('#/app/dashboard');
      return null;
    }
    if (section === 'asuhan' && user.role !== 'perawat') {
      U.toast('Dokumentasi asuhan hanya dapat diakses perawat.', 'info');
      redirectTo('#/app/dashboard');
      return null;
    }

    switch (section) {
      case 'dashboard':
        return user.role === 'pasien' ? S.pages.patientDashboard({}, user) : S.pages.staffDashboard({}, user);

      case 'profil':
        return user.role === 'pasien' ? S.pages.profile({}, user) : S.pages.account({}, user);

      case 'akun':
        return user.role === 'pasien' ? S.pages.profile({}, user) : S.pages.account({}, user);

      case 'kesehatan':
        return S.pages.health({}, user);

      case 'monitoring':
        return S.pages.monitoring({}, user);

      case 'obat':
        return S.pages.medicines({}, user);

      case 'selfmanagement':
        return S.pages.selfManagement({}, user);

      case 'skrining':
        if (segments[1] === 'ambil' && segments[2]) {
          return S.pages.screeningQuiz({ type: segments[2], phase: segments[3] || 'all' }, user);
        }
        if (segments[1] === 'hasil' && segments[2]) {
          return S.pages.screeningResult({ id: segments[2] }, user);
        }
        return S.pages.screening({}, user);

      case 'edukasi':
        if (segments[1] === 'artikel' && segments[2]) {
          return S.pages.article({ slug: segments[2] }, user);
        }
        return S.pages.education({ tab: query.tab || '' }, user);

      case 'notifikasi':
        return S.pages.notifications({}, user);

      case 'pasien':
        if (segments[1]) {
          return S.pages.patientDetail({ id: segments[1], tab: query.tab || 'ringkasan' }, user);
        }
        return S.pages.patients({}, user);

      case 'followup':
        return S.pages.followup({}, user);

      case 'asuhan':
        return S.pages.nursing({}, user);

      case 'laporan':
        return S.pages.reports({}, user);

      default:
        return notFoundPage();
    }
  }

  /* ------------------------------------------------------------------------
   * Render
   * ---------------------------------------------------------------------- */
  let rendering = false;

  function render() {
    if (rendering) return;
    rendering = true;
    try {
      U.runCleanups();
      U.closeModal(true);

      const parsed = parseHash();
      const segments = parsed.segments;
      const query = parsed.query;
      const app = document.getElementById('app');
      const user = S.store.currentUser();

      if (!segments.length) {
        redirectTo(user ? '#/app/dashboard' : '#/landing');
        rendering = false;
        return;
      }

      if (segments[0] === 'landing') {
        const page = S.pages.landing();
        app.innerHTML = S.modeBanner() + page.html;
        document.title = 'SAHATE — Sadar Hipertensi dan Hidup Sehat';
        if (page.mount) page.mount();
        U.music.update();
        scrollTop();
        rendering = false;
        return;
      }

      if (segments[0] === 'login') {
        const role = segments[1] && S.CONST.ROLES[segments[1]] ? segments[1] : 'pasien';
        if (user) {
          redirectTo('#/app/dashboard');
          rendering = false;
          return;
        }
        const page = S.pages.login({ role: role, username: query.u || '' });
        app.innerHTML = S.modeBanner() + page.html;
        document.title = page.title + ' · SAHATE';
        if (page.mount) page.mount();
        U.music.update();
        scrollTop();
        rendering = false;
        return;
      }

      if (segments[0] === 'register') {
        const role = segments[1] && S.CONST.ROLES[segments[1]] ? segments[1] : 'pasien';
        if (user) {
          redirectTo('#/app/dashboard');
          rendering = false;
          return;
        }
        const page = S.pages.register({ role: role });
        app.innerHTML = S.modeBanner() + page.html;
        document.title = page.title + ' · SAHATE';
        if (page.mount) page.mount();
        U.music.update();
        scrollTop();
        rendering = false;
        return;
      }

      if (segments[0] !== 'app') {
        app.innerHTML = S.modeBanner() + '<div class="page">' + notFoundPage().content + '</div>';
        document.title = 'Halaman tidak ditemukan · SAHATE';
        rendering = false;
        return;
      }

      if (!user) {
        U.toast('Silakan masuk terlebih dahulu.', 'info');
        redirectTo('#/login/pasien');
        rendering = false;
        return;
      }

      const appSegments = segments.slice(1);
      const page = resolvePage(user, appSegments, query);
      if (!page) { rendering = false; return; }

      const section = appSegments[0] || 'dashboard';
      if (!page.content) { redirectTo('#/app/dashboard'); rendering = false; return; }

      app.innerHTML = shellHtml(user, page, section);
      const content = document.getElementById('page-content');
      if (content) content.innerHTML = page.content;
      document.title = (page.title || 'SAHATE') + ' · SAHATE';
      markActiveNav(section);
      U.music.update();
      if (page.mount) {
        try { page.mount(); } catch (err) {
          console.error('Mount error on ' + section, err);
          U.toast('Terjadi kesalahan saat memuat halaman. Silakan coba lagi.', 'error');
        }
      }
      closeDrawer();
      scrollTop();
    } finally {
      rendering = false;
    }
  }

  S.reload = function () { render(); };

  /* ------------------------------------------------------------------------
   * Drawer helpers
   * ---------------------------------------------------------------------- */
  function closeDrawer() {
    const drawer = document.getElementById('nav-drawer');
    const overlay = document.querySelector('.nav-drawer-overlay');
    if (drawer) drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    document.body.classList.remove('drawer-open');
  }

  function openDrawer() {
    const drawer = document.getElementById('nav-drawer');
    const overlay = document.querySelector('.nav-drawer-overlay');
    if (drawer) drawer.classList.add('open');
    if (overlay) overlay.classList.add('open');
    document.body.classList.add('drawer-open');
  }

  /* ------------------------------------------------------------------------
   * Global bindings (once)
   * ---------------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    const logout = e.target.closest('[data-action="logout"]');
    if (logout) {
      e.preventDefault();
      S.store.logout();
      closeDrawer();
      U.toast('Anda telah keluar dari SAHATE.', 'info');
      location.hash = '#/landing';
      return;
    }

    const ackBpBtn = e.target.closest('[data-action="ack-bp"]');
    if (ackBpBtn) {
      e.preventDefault();
      const user = S.store.currentUser();
      if (!user) return;
      const readingId = ackBpBtn.getAttribute('data-reading');
      const ackRole = ackBpBtn.getAttribute('data-ack') === 'staff' ? 'staff' : 'patient';
      if ((ackRole === 'patient' && user.role !== 'pasien') || (ackRole === 'staff' && user.role === 'pasien')) {
        U.toast('Tindakan ini tidak tersedia untuk peran Anda.', 'error');
        return;
      }
      const res = S.store.acknowledgeBp(readingId, ackRole, user);
      if (!res.ok) { U.toast(res.error || 'Gagal memperbarui status.', 'error'); return; }
      U.toast(
        ackRole === 'patient'
          ? 'Terima kasih. Petugas akan melihat bahwa Anda sudah memahami hasil pengukuran ini.'
          : 'Ditandai: hasil tekanan darah pasien sudah diberitahukan dan dijelaskan.',
        'success'
      );
      /* Pertahankan posisi gulir agar pengguna tidak terlempar ke atas daftar. */
      const scrollHost = document.getElementById('sahate-root');
      const winY = window.scrollY || document.documentElement.scrollTop || 0;
      const hostY = scrollHost ? scrollHost.scrollTop : 0;
      S.reload();
      if (scrollHost) scrollHost.scrollTop = hostY;
      window.scrollTo(0, winY);
      return;
    }

    const drawerToggle = e.target.closest('[data-drawer-toggle]');
    if (drawerToggle) {
      e.preventDefault();
      const drawer = document.getElementById('nav-drawer');
      if (drawer && drawer.classList.contains('open')) closeDrawer();
      else openDrawer();
      return;
    }

    const drawerClose = e.target.closest('[data-drawer-close]');
    if (drawerClose) {
      e.preventDefault();
      closeDrawer();
      return;
    }

    const musicBtn = e.target.closest('.js-music');
    if (musicBtn) {
      e.preventDefault();
      U.music.toggle();
      return;
    }

    const activeLink = e.target.closest('[data-set-active]');
    if (activeLink) {
      S.store.setActivePatientId(activeLink.getAttribute('data-set-active'));
    }
  });

  document.addEventListener('change', function (e) {
    const picker = e.target.closest('[data-patient-picker]');
    if (picker) {
      S.store.setActivePatientId(picker.value);
      U.toast('Pasien aktif: ' + (picker.options[picker.selectedIndex] || {}).text + '.', 'info');
      render();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });

  window.addEventListener('hashchange', render);

  /* ------------------------------------------------------------------------
   * Boot
   * ---------------------------------------------------------------------- */
  function boot() {
    const user = S.store.currentUser();
    if (!location.hash) {
      try { history.replaceState(null, '', (user ? '#/app/dashboard' : '#/landing')); }
      catch (e) { location.hash = user ? '#/app/dashboard' : '#/landing'; }
    }
    render();
    U.music.autoStart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})(window.SAHATE);
