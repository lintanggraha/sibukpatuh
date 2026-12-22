<template>
  <div class="framework-shell" :class="{ 'sidebar-minimized': sidebarMinimized }">
    <div class="container-xl">
      <header class="framework-header">
        <div class="framework-header-inner">
          <router-link to="/" class="framework-brand">
            <span class="framework-brand-mark">
              <i class="fas fa-layer-group"></i>
            </span>
            <span class="framework-brand-copy">
              <small>SibukPatuh</small>
              <strong>Sistem Informasi Biar Update Kepatuhan</strong>
            </span>
          </router-link>

          <div class="framework-nav-area">
            <nav class="framework-nav navigation-optimized" aria-label="Framework navigation">
                <div
                  v-for="group in frameworkNavGroups"
                  :key="group.label"
                  class="framework-nav-group"
                  :class="{ show: group.show }"
                >
                  <button
                    class="framework-nav-toggle"
                    :class="{ 'is-active': group.active }"
                    type="button"
                    @click.stop="toggleGroup(group)"
                    :aria-expanded="group.show ? 'true' : 'false'"
                  >
                    <i :class="`fas ${group.icon}`" class="nav-icon"></i>
                    <span class="nav-label">{{ $t(group.labelKey) }}</span><i class="fas fa-chevron-down nav-chevron" aria-hidden="true"></i>
                  </button>

                  <div
                    class="framework-dropdown"
                    :class="{ show: group.show }"
                  >
                    <router-link
                      v-for="item in group.items"
                      :key="item.route"
                      :to="{ name: item.routeName }"
                      class="dropdown-item"
                      :class="{ 'is-active': isActiveRoute(item.routeName) }"
                      @click="closeAllGroups"
                    >
                      <i :class="`fas ${item.icon}`" class="dropdown-icon"></i>
                      <span>{{ item.labelKey ? $t(item.labelKey) : item.label }}</span>
                    </router-link>
                  </div>
                </div>

                <router-link to="/panduan-praktis" class="framework-nav-toggle" style="text-decoration: none;" :class="{ 'is-active': isActiveRoute('guides') }" @click="closeAllGroups">
                  <i class="fas fa-compass nav-icon"></i>
                  <span>Panduan</span>
                </router-link>

            </nav>

            <div class="framework-tools">
              <button type="button" class="sidebar-toggle" @click="toggleSidebar" :aria-label="sidebarMinimized ? 'Perbesar sidebar' : 'Perkecil sidebar'" :title="sidebarMinimized ? 'Perbesar sidebar' : 'Perkecil sidebar'">
                <i :class="sidebarMinimized ? 'fas fa-angles-right' : 'fas fa-angles-left'" aria-hidden="true"></i>
                <span>{{ sidebarMinimized ? 'Perbesar' : 'Perkecil sidebar' }}</span>
              </button>
              <button
                type="button"
                class="gsearch-trigger"
                :aria-label="currentLang === 'en' ? 'Search controls' : 'Cari kontrol'"
                @click.stop="openSearch"
              >
                <i class="fas fa-search" aria-hidden="true"></i>
                <span class="gsearch-trigger-text">{{ currentLang === 'en' ? 'Search' : 'Cari' }}</span>
                <kbd class="gsearch-trigger-kbd">{{ shortcutHint }}</kbd>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="framework-page">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <div :key="`${$route.fullPath}:${currentLang}`" class="route-wrapper">
              <div v-if="routeError" class="route-error" role="alert">
                <i class="fas fa-triangle-exclamation"></i>
                <strong>Halaman tidak dapat ditampilkan.</strong>
                <span>Silakan muat ulang halaman ini.</span>
                <button type="button" class="btn btn-sm btn-primary" @click="reloadRoute">Muat ulang</button>
              </div>
              <Suspense v-else timeout="0">
                <template #default>
                  <component :is="Component" />
                </template>
                <template #fallback>
                  <div class="route-loading" role="status" aria-live="polite">
                    <span class="route-loading-spinner" aria-hidden="true"></span>
                    <span>Memuat halaman...</span>
                  </div>
                </template>
              </Suspense>
            </div>
          </transition>
        </router-view>
      </main>

      <footer class="site-footer" aria-label="Informasi situs">
        <div>
          <strong>SibukPatuh</strong>
          <span>{{ $t('footer.description') }}</span>
        </div>
        <nav aria-label="Footer navigation">
          <router-link to="/about">{{ $t('nav.tentang') }}</router-link>
          <router-link to="/privacy-policy">{{ $t('nav.kebijakanPrivasi') }}</router-link>
          <router-link to="/contact">{{ $t('nav.kontak') }}</router-link>
        </nav>
      </footer>
      <!-- Trakteer Tip Floating Button -->
      <a 
        href="https://trakteer.id/lintanggraha/tip" 
        target="_blank" 
        rel="noopener noreferrer" 
        class="trakteer-fab"
        aria-label="Dukung saya di Trakteer"
      >
        <div class="trakteer-pulse"></div>
        <div class="trakteer-content">
          <i class="fas fa-mug-hot"></i>
          <span>{{ $t('action.traktirKopi') }}</span>
        </div>
      </a>

      <!-- Theme Toggle Floating Button -->
      <button 
        class="theme-toggle-fab" 
        @click.stop="toggleTheme"
        :aria-label="isDarkTheme ? $t('action.modeTerang') : $t('action.modeGelap')"
      >
        <div class="theme-fab-content">
          <i :class="isDarkTheme ? 'fas fa-sun' : 'fas fa-moon'"></i>
        </div>
      </button>

      <GlobalSearch
        :open="searchOpen"
        :lang="currentLang"
        @close="searchOpen = false"
      />

    </div>
  </div>
</template>

<script>
import { useFrameworkStore } from '../stores/frameworkStore';
import { applyDomTranslations } from '../utils/domTranslator';
import GlobalSearch from './GlobalSearch.vue';

export default {
  name: "App",
  components: {
    GlobalSearch
  },
  setup() {
    const frameworkStore = useFrameworkStore();
    return { frameworkStore };
  },
  data() {
    return {
      isDarkTheme: false,
      sidebarMinimized: localStorage.getItem('sidebar-minimized') === '1',
      searchOpen: false,
      routeError: '',
      currentLang: localStorage.getItem('language') || 'id',
      translationObserver: null,
      translationQueued: false,
      frameworkNavGroups: [
        {
          labelKey: "nav.nasional",
          icon: "fa-landmark",
          active: false,
          show: false,
          items: [
            {
              routeName: "seojk",
              label: "SEOJK 29 03/2022",
              icon: "fa-landmark",
            },
            {
              routeName: "pojk11",
              label: "POJK 11/2022",
              icon: "fa-microchip",
            },
            {
              routeName: "padk",
              label: "PADK 1 Tahun 2026",
              icon: "fa-server",
            },
            { routeName: "pbi", label: "PBI 02/2024", icon: "fa-university" },
            { routeName: "padg", label: "PADG 32/2025", icon: "fa-credit-card" },
            { routeName: "padg24", label: "PADG 24/2024", icon: "fa-shield-alt" },
            { routeName: "pdp", label: "UU PDP No. 27/2022", icon: "fa-user-shield" },
          ],
        },
        {
          labelKey: "nav.internasional",
          icon: "fa-globe-asia",
          active: false,
          show: false,
          items: [
            {
              routeName: "iso27001",
              label: "ISO 27001",
              icon: "fa-shield-alt",
            },
            {
              routeName: "iso37001",
              label: "ISO 37001",
              icon: "fa-handshake",
            },
            { routeName: "nist", label: "NIST CSF 2.0", icon: "fa-compass" },
            {
              routeName: "cobit",
              label: "COBIT 2019",
              icon: "fa-project-diagram",
            },
            {
              routeName: "owasp_top10",
              label: "OWASP Top 10",
              icon: "fa-bug",
            },
            {
              routeName: "owasp_asvs",
              label: "OWASP ASVS",
              icon: "fa-check-double",
            },
          ],
        },
        {
          labelKey: "nav.intelijen",
          icon: "fa-shield-virus",
          active: false,
          show: false,
          items: [
            {
              routeName: "intelligence_center",
              labelKey: "menu.pusatIntelijen", label: "Pusat Intelijen",
              icon: "fa-shield-virus",
            },
            {
              routeName: "anti_fraud",
              label: "Anti-Fraud & Fraud Detection",
              icon: "fa-user-secret",
            },
            {
              routeName: "fds_playground",
              label: "FDS Playground",
              icon: "fa-sliders-h",
            },
            {
              routeName: "anti_fraud_lab",
              label: "Lab Skenario Fraud",
              icon: "fa-gamepad",
            },
            {
              routeName: "fraud_matrix",
              label: "Matriks Taktik Fraud",
              icon: "fa-chess-knight",
            },
          ],
        },
        {
          labelKey: "nav.analisis",
          icon: "fa-chart-pie",
          active: false,
          show: false,
          items: [
            {
              routeName: "cross_mapping",
              labelKey: "menu.crossMapping", label: "Cross-Mapping",
              icon: "fa-network-wired",
            },
            {
              routeName: "framework_analysis",
              labelKey: "menu.komparasiGap", label: "Komparasi & Gap",
              icon: "fa-code-compare",
            },
            {
              routeName: "checklist_tools",
              labelKey: "menu.checklistTools", label: "Checklist Tools",
              icon: "fa-tasks",
            },
            {
              routeName: "simulator",
              labelKey: "menu.complianceSimulator", label: "Compliance Simulator",
              icon: "fa-gamepad",
            },
          ],
        },
        {
          labelKey: "nav.tentang",
          icon: "fa-info-circle",
          active: false,
          show: false,
          items: [
            { routeName: "about", labelKey: "nav.tentang", label: "Tentang", icon: "fa-circle-info" },
            { routeName: "contact", labelKey: "nav.kontak", label: "Kontak", icon: "fa-envelope" },
          ],
        },
      ],
    };
  },
  computed: {
    activeGroup() {
      return this.frameworkNavGroups.find(group => group.active);
    },
    /** Tampilkan pintasan sesuai sistem operasi pengguna. */
    shortcutHint() {
      if (typeof navigator === 'undefined') return 'Ctrl K';
      return /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
        ? '\u2318 K'
        : 'Ctrl K';
    },
  },
  watch: {
    $route() {
      this.routeError = '';
      this.updateActiveGroups();
      this.queueDomTranslation();
    },
    currentLang() {
      this.queueDomTranslation();
    },
  },
  methods: {
    toggleSidebar() {
      this.sidebarMinimized = !this.sidebarMinimized;
      localStorage.setItem('sidebar-minimized', this.sidebarMinimized ? '1' : '0');
    },
    toggleLanguage() {
      this.currentLang = this.currentLang === 'id' ? 'en' : 'id';
      if (this.$i18n?.locale && typeof this.$i18n.locale === 'object') {
        this.$i18n.locale.value = this.currentLang;
      } else if (this.$i18n) {
        this.$i18n.locale = this.currentLang;
      }
      localStorage.setItem('language', this.currentLang);
      document.documentElement.setAttribute('lang', this.currentLang);
      // Sync to Pinia store so all views can reactively update UI text
      this.frameworkStore.currentLanguage = this.currentLang;
      this.queueDomTranslation();
    },
    toggleTheme() {
      this.isDarkTheme = !this.isDarkTheme;
      const theme = this.isDarkTheme ? 'dark' : 'light';
      document.documentElement.setAttribute('data-bs-theme', theme);
      localStorage.setItem('theme', theme);
    },
    handleClickOutside(event) {
      const clickedInsideNav = event.target.closest(".framework-nav-group");
      if (!clickedInsideNav) {
        this.closeAllGroups();
      }
    },
    openSearch() {
      this.closeAllGroups();
      this.searchOpen = true;
    },
    /** Jangan rebut pintasan saat pengguna sedang mengisi kolom teks. */
    isTypingContext(target) {
      if (!target) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable === true
      );
    },
    handleKeydown(event) {
      // Ctrl+K atau Cmd+K membuka pencarian global dari halaman mana pun.
      if ((event.ctrlKey || event.metaKey) && (event.key === 'k' || event.key === 'K')) {
        event.preventDefault();
        this.searchOpen ? (this.searchOpen = false) : this.openSearch();
        return;
      }

      // Garis miring sebagai pintasan cepat, mengikuti kebiasaan aplikasi dokumentasi.
      if (
        event.key === '/' &&
        !this.searchOpen &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !this.isTypingContext(event.target)
      ) {
        event.preventDefault();
        this.openSearch();
        return;
      }

      if (event.key === "Escape") {
        if (this.searchOpen) {
          this.searchOpen = false;
          return;
        }
        this.closeAllGroups();
      }
    },
    isActiveRoute(routeName) {
      return this.$route.name === routeName;
    },
    toggleGroup(group) {
      this.frameworkNavGroups.forEach((g) => {
        if (g !== group) {
          g.show = false;
        }
      });
      group.show = !group.show;
    },
    closeAllGroups() {
      this.frameworkNavGroups.forEach((g) => {
        g.show = false;
      });
      // Also sync with Pinia store
      const store = useFrameworkStore();
      store.closeAllGroups();
    },
    updateActiveGroups() {
      const route = this.$route;
      this.frameworkNavGroups[0].active =
        route.name === "seojk" ||
        route.name === "padk" ||
        route.name === "pbi" ||
        route.name === "padg" ||
        route.name === "padg24" ||
        route.name === "pdp";
      this.frameworkNavGroups[1].active =
        route.name === "iso27001" ||
        route.name === "iso37001" ||
        route.name === "nist" ||
        route.name === "cobit" ||
        route.name === "owasp_top10" ||
        route.name === "owasp_asvs";
      this.frameworkNavGroups[2].active =
        route.name === "intelligence_center";
      this.frameworkNavGroups[3].active =
        route.name === "cross_mapping" ||
        route.name === "framework_analysis" ||
        route.name === "checklist_tools" ||
        route.name === "simulator";
      this.frameworkNavGroups[4].active =
        route.name === "about" ||
        route.name === "contact";
      
      // Sync with Pinia store
      const store = useFrameworkStore();
      store.updateActiveGroups(route.name);
    },
    queueDomTranslation() {
      if (this.translationQueued) return;
      this.translationQueued = true;
      window.setTimeout(() => {
        this.translationQueued = false;
        applyDomTranslations(this.currentLang);
      }, 0);
      window.setTimeout(() => applyDomTranslations(this.currentLang), 250);
      window.setTimeout(() => applyDomTranslations(this.currentLang), 900);
    },
    reloadRoute() {
      window.location.reload();
    },
  },
  mounted() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      this.isDarkTheme = true;
      document.documentElement.setAttribute('data-bs-theme', 'dark');
    } else {
      this.isDarkTheme = false;
      document.documentElement.setAttribute('data-bs-theme', 'light');
    }

    this.updateActiveGroups();
    if (this.$i18n?.locale && typeof this.$i18n.locale === 'object') {
      this.$i18n.locale.value = this.currentLang;
    } else if (this.$i18n) {
      this.$i18n.locale = this.currentLang;
    }
    this.frameworkStore.currentLanguage = this.currentLang;
    document.documentElement.setAttribute('lang', this.currentLang);
    this.queueDomTranslation();
    this.translationObserver = new MutationObserver(() => {
      if (this.currentLang === 'en') this.queueDomTranslation();
    });
    this.translationObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener("click", this.handleClickOutside);
    document.addEventListener("keydown", this.handleKeydown);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
    document.removeEventListener("keydown", this.handleKeydown);
    if (this.translationObserver) this.translationObserver.disconnect();
  },
  errorCaptured(error, instance, info) {
    console.error('[App] Route component error:', info, error);
    this.routeError = 'route-error';
    return false;
  },
};
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-padding-top: 1rem;
  scroll-behavior: auto;
  overflow-x: clip;
}

/* Restrict container width on very large screens for better focus */
@media (min-width: 1400px) {
  .container-xl {
    max-width: 1200px !important;
  }
}

/*
 * Sorot hasil deep-link dari Global Search.
 *
 * Dipasang oleh mixin `searchDeepLink` pada elemen dengan atribut
 * `data-search-id` yang cocok dengan query `?q=`. Sengaja didefinisikan di
 * blok style global (non-scoped) karena elemen targetnya tersebar di 12 view
 * berbeda yang semuanya memakai `<style scoped>`.
 *
 * `!important` diperlukan agar sorot tetap menang atas aturan `.active` dan
 * warna aksen per-framework yang memakai selector lebih spesifik.
 */
@keyframes search-deeplink-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.45);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(37, 99, 235, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(37, 99, 235, 0);
  }
}

.search-deeplink-hit {
  position: relative;
  outline: 2px solid #2563eb !important;
  outline-offset: 2px;
  border-radius: 12px;
  animation: search-deeplink-pulse 1.4s ease-out 2;
  scroll-margin-top: 96px;
}

/* Kontras sorot pada tema gelap. */
@media (prefers-color-scheme: dark) {
  .search-deeplink-hit {
    outline-color: #60a5fa !important;
  }
}

[data-theme='dark'] .search-deeplink-hit,
.dark-mode .search-deeplink-hit {
  outline-color: #60a5fa !important;
}

/* Hormati preferensi pengguna yang membatasi animasi. */
@media (prefers-reduced-motion: reduce) {
  .search-deeplink-hit {
    animation: none;
  }
}

body {
  margin: 0;
  min-height: 100vh;
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  /* Native scrolling - no forced smooth */
  overflow-x: clip;
  scrollbar-width: thin;
  scrollbar-color: rgba(20, 78, 114, 0.2) transparent;
}

/* Custom scrollbar - thin and elegant */
body::-webkit-scrollbar {
  width: 8px;
}

body::-webkit-scrollbar-track {
  background: transparent;
}

body::-webkit-scrollbar-thumb {
  background: rgba(20, 78, 114, 0.2);
  border-radius: 999px;
  transition: background 0.2s ease;
}

body::-webkit-scrollbar-thumb:hover {
  background: rgba(20, 78, 114, 0.4);
}

body::-webkit-scrollbar-thumb:active {
  background: rgba(20, 78, 114, 0.6);
}

/* Native scrolling for internal lists */
.iso-list,
.sej-list,
.nst-list,
.cob-list,
.pbi-list,
.orj-list {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: rgba(20, 78, 114, 0.15) transparent;
}

.iso-list::-webkit-scrollbar,
.sej-list::-webkit-scrollbar,
.nst-list::-webkit-scrollbar,
.cob-list::-webkit-scrollbar,
.pbi-list::-webkit-scrollbar,
.orj-list::-webkit-scrollbar {
  width: 6px;
}

.iso-list::-webkit-scrollbar-track,
.sej-list::-webkit-scrollbar-track,
.nst-list::-webkit-scrollbar-track,
.cob-list::-webkit-scrollbar-track,
.pbi-list::-webkit-scrollbar-track,
.orj-list::-webkit-scrollbar-track {
  background: transparent;
}

.iso-list::-webkit-scrollbar-thumb,
.sej-list::-webkit-scrollbar-thumb,
.nst-list::-webkit-scrollbar-thumb,
.cob-list::-webkit-scrollbar-thumb,
.pbi-list::-webkit-scrollbar-thumb,
.orj-list::-webkit-scrollbar-thumb {
  background: rgba(20, 78, 114, 0.15);
  border-radius: 999px;
  transition: background 0.15s ease;
}

.iso-list::-webkit-scrollbar-thumb:hover,
.sej-list::-webkit-scrollbar-thumb:hover,
.nst-list::-webkit-scrollbar-thumb:hover,
.cob-list::-webkit-scrollbar-thumb:hover,
.pbi-list::-webkit-scrollbar-thumb:hover,
.orj-list::-webkit-scrollbar-thumb:hover {
  background: rgba(20, 78, 114, 0.3);
}

/* Render optimization without forced GPU layers */
.iso-item,
.sej-item,
.nst-item,
.cob-item,
.pbi-item,
.orj-item {
  contain: layout style paint;
  content-visibility: auto;
  contain-intrinsic-size: auto 84px;
}

/* Page transition animations - simple and fast */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

:root {
  --canvas-top: #f5efe4;
  --canvas-bottom: #eaf3f3;
  --ink: #16324b;
  --muted: #5c6776;
  --shell: rgba(255, 251, 246, 0.76);
  --active: #144e72;
  --active-soft: rgba(20, 78, 114, 0.1);
}

[data-bs-theme="dark"] {
  --canvas-top: #1a1a2e;
  --canvas-bottom: #16213e;
  --ink: #e0e6ed;
  --muted: #a0aec0;
  --shell: rgba(30, 41, 59, 0.85);
  --active: #48cae4;
  --active-soft: rgba(72, 202, 228, 0.15);
}

body {
  margin: 0;
  min-height: 100vh;
  color: var(--ink);
  background:
    linear-gradient(180deg, var(--canvas-top) 0%, var(--canvas-bottom) 100%);
  transition: background 0.3s ease, color 0.3s ease;
}

[data-bs-theme="dark"] .framework-header {
  background: rgba(30, 41, 59, 0.7);
  border-color: rgba(255, 255, 255, 0.1);
}

[data-bs-theme="dark"] .framework-page {
  border-color: rgba(255, 255, 255, 0.1);
}

[data-bs-theme="dark"] .framework-dropdown {
  background: #1e293b !important;
  border-color: rgba(255, 255, 255, 0.1) !important;
  box-shadow: 0 22px 42px rgba(0, 0, 0, 0.5) !important;
}

[data-bs-theme="dark"] .framework-dropdown .dropdown-item {
  color: #e0e6ed;
}

[data-bs-theme="dark"] .framework-dropdown .dropdown-item:hover,
[data-bs-theme="dark"] .framework-dropdown .dropdown-item:focus {
  background: rgba(255, 255, 255, 0.05);
  color: var(--active);
}

[data-bs-theme="dark"] .framework-nav-toggle:hover,
[data-bs-theme="dark"] .framework-nav-toggle:focus,
[data-bs-theme="dark"] .framework-nav-group.show .framework-nav-toggle {
  background: rgba(255, 255, 255, 0.05);
}

[data-bs-theme="dark"] .framework-brand-mark {
  background: linear-gradient(135deg, #1f6f78 0%, #48cae4 100%);
  color: #1a1a2e;
}

.framework-shell {
  min-height: 100vh;
  padding: 1.25rem 0 2rem;
}

.nav-divider {
  width: 1px;
  height: 2.2rem;
  background: rgba(20, 78, 114, 0.15);
  margin: 0 0.25rem;
  align-self: center;
}

[data-bs-theme="dark"] .nav-divider {
  background: rgba(255, 255, 255, 0.15);
}

.framework-header {
  position: relative;
  top: 0;
  z-index: 1000;
  overflow: visible;
  margin-bottom: 0.8rem;
  padding: 0.85rem 1rem;
  /* min-height eksplisit mencegah CLS saat font/icon belum load */
  min-height: 64px;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 28px;
  background: rgba(255, 251, 246, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.07);
}

.framework-header-inner {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;
}

/* Only make sticky if there's enough vertical room to avoid covering content */
@media (min-height: 680px) {
  .framework-header {
    position: sticky;
    top: 1rem;
  }
}

.framework-brand {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  flex: 0 1 22rem;
  min-width: 13.5rem;
  text-decoration: none;
  color: inherit;
}

.framework-brand-mark {
  width: 2.8rem;
  height: 2.8rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  color: #fffaf2;
  background: linear-gradient(135deg, #16324b 0%, #1f6f78 100%);
  box-shadow: 0 12px 22px rgba(22, 50, 75, 0.18);
}

.framework-brand-copy small,
.framework-helper {
  display: block;
  color: var(--muted);
  font-size: 0.78rem;
  line-height: 1.5;
}

.framework-brand-copy strong {
  display: block;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.2;
  max-width: 14rem;
}

.framework-nav-area {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  flex: 1 1 auto;
  min-width: 0;
}

.framework-nav {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.1rem;
  justify-content: flex-end;
  align-items: center;
  min-width: 0;
  flex: 1 1 auto;
}

.framework-nav-group {
  position: relative;
}

.framework-nav-group.show {
  z-index: 30;
}

.framework-nav-toggle {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 4.9rem;
  min-height: 4rem;
  padding: 0.45rem 0.55rem;
  border-radius: 12px;
  border: 1px solid transparent;
  color: var(--muted);
  background: transparent;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.72rem;
  line-height: 1.15;
  transition: all 0.2s ease;
  cursor: pointer;
}

.framework-nav-toggle .nav-icon {
  margin-right: 0;
  font-size: 1.12rem;
  flex-shrink: 0;
}

.framework-nav-toggle:hover,
.framework-nav-toggle:focus,
.framework-nav-group.show .framework-nav-toggle {
  color: var(--active);
  background: rgba(20, 78, 114, 0.05);
}

.framework-nav-toggle.is-active {
  color: var(--active);
  border-bottom: 2px solid var(--active);
  border-radius: 12px 12px 0 0;
  background: transparent;
}

.framework-nav-toggle::after {
  margin-left: 0.15rem;
}

.framework-tools {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.35rem;
  flex: 0 0 auto;
  padding-left: 0.5rem;
  border-left: 1px solid rgba(20, 78, 114, 0.1);
}

.gsearch-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  height: 2.35rem;
  padding: 0 0.65rem;
  border: 1px solid rgba(20, 78, 114, 0.16);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.62);
  color: var(--active);
  font-size: 0.78rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
  transition: all 0.18s ease;
}
.gsearch-trigger i {
  font-size: 0.85rem;
}
.gsearch-trigger:hover,
.gsearch-trigger:focus {
  border-color: var(--active);
  background: rgba(20, 78, 114, 0.08);
}
.gsearch-trigger-kbd {
  padding: 0.1rem 0.32rem;
  border: 1px solid rgba(20, 78, 114, 0.18);
  border-radius: 5px;
  background: rgba(20, 78, 114, 0.06);
  color: var(--muted);
  font-size: 0.6rem;
  font-weight: 800;
  font-family: inherit;
  white-space: nowrap;
}
[data-bs-theme="dark"] .framework-tools {
  border-left-color: rgba(255, 255, 255, 0.1);
}
[data-bs-theme="dark"] .gsearch-trigger {
  background: rgba(30, 41, 59, 0.8);
  border-color: rgba(255, 255, 255, 0.14);
  color: #48cae4;
}
[data-bs-theme="dark"] .gsearch-trigger-kbd {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
}
.language-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-width: 4.1rem;
  height: 2.35rem;
  padding: 0 0.7rem;
  border: 1px solid rgba(20, 78, 114, 0.16);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.62);
  color: var(--active);
  font-size: 0.78rem;
  font-weight: 900;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.06);
  transition: all 0.18s ease;
}

.language-toggle i {
  font-size: 0.95rem;
}

.language-toggle:hover,
.language-toggle:focus {
  border-color: var(--active);
  background: rgba(20, 78, 114, 0.08);
}

[data-bs-theme="dark"] .language-toggle {
  background: rgba(30, 41, 59, 0.8);
  border-color: rgba(255, 255, 255, 0.14);
  color: #48cae4;
}

.framework-dropdown {
  position: absolute !important;
  top: calc(100% + 0.65rem) !important;
  right: 0 !important;
  left: auto !important;
  z-index: 1200 !important;
  min-width: 16.5rem !important;
  padding: 0.45rem !important;
  border: 1px solid rgba(20, 78, 114, 0.15) !important;
  border-radius: 20px !important;
  background: #fff !important;
  box-shadow: 0 22px 42px rgba(15, 23, 42, 0.12) !important;
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  margin-top: 0 !important;
}

.framework-dropdown.show {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
}

.framework-dropdown .dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.82rem 0.95rem;
  border-radius: 16px;
  color: var(--ink);
  font-weight: 700;
  font-size: 0.84rem;
  white-space: normal;
}

.framework-dropdown .dropdown-item .dropdown-icon,
.framework-dropdown .dropdown-item i {
  width: 1rem;
  margin-right: 0.15rem;
  color: var(--muted);
  text-align: center;
  flex-shrink: 0;
}

.framework-dropdown .dropdown-item:hover,
.framework-dropdown .dropdown-item:focus {
  color: var(--active);
  background: rgba(20, 78, 114, 0.08);
}

.framework-dropdown .dropdown-item.is-active {
  color: var(--active);
  background: rgba(20, 78, 114, 0.12);
}

.framework-dropdown .dropdown-item.is-active i,
.framework-dropdown .dropdown-item:hover i,
.framework-dropdown .dropdown-item:focus i {
  color: var(--active);
}

.framework-page {
  position: relative;
  z-index: 1;
  padding: 1rem;
  border-radius: 32px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  background: var(--shell);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.07);
}

.site-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 22px;
  background: rgba(255, 251, 246, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.72);
  color: var(--muted);
  font-size: 0.82rem;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.045);
}

.site-footer strong {
  display: block;
  color: var(--ink);
  font-size: 0.9rem;
  font-weight: 900;
}

.site-footer nav {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.8rem;
}

.site-footer a {
  color: var(--active);
  font-weight: 800;
  text-decoration: none;
}

.site-footer a:hover,
.site-footer a:focus {
  text-decoration: underline;
}

[data-bs-theme="dark"] .site-footer {
  background: rgba(30, 41, 59, 0.7);
  border-color: rgba(255, 255, 255, 0.1);
}

.route-wrapper {
  width: 100%;
  height: 100%;
}

.route-loading {
  min-height: 400px;
  display: grid;
  place-items: center;
  align-content: center;
  gap: .7rem;
  color: var(--muted);
  font-size: .9rem;
  font-weight: 700;
}

.route-loading-spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid rgba(20, 78, 114, .16);
  border-top-color: var(--active);
  border-radius: 50%;
  animation: route-loading-spin .8s linear infinite;
}

@keyframes route-loading-spin {
  to { transform: rotate(360deg); }
}

.route-error {
  min-height: 400px;
  display: grid;
  place-items: center;
  align-content: center;
  gap: .55rem;
  padding: 2rem;
  color: #991b1b;
  text-align: center;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 18px;
}

.route-error i { font-size: 1.6rem; }
.route-error span { color: #7f1d1d; font-size: .85rem; }

.alert ul {
  margin-bottom: 0;
}

/* Scroll performance guardrails.
   Large backdrop blurs and oversized shadows repaint heavily while scrolling,
   especially in Firefox and mobile browsers. Keep the visual language, but use
   cheap translucent surfaces instead of live glass effects. */
.framework-header,
.framework-page,
.framework-dropdown,
.frx-disclaimer,
.about-card,
.iso-metric,
.iso-side-card,
.modal-overlay {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

.iso-panel,
.sej-panel,
.nst-panel,
.cob-panel,
.pbi-panel,
.orj-panel,
.frx-card,
.about-card {
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.055) !important;
}

.iso-detail-body,
.sej-inspector-body,
.nst-inspector-body,
.cob-inspector-body,
.pbi-inspector-body,
.orj-inspector-body {
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

@media (max-width: 767.98px) {
  .framework-shell {
    padding: 0.75rem 0 1rem;
  }

  .framework-header {
    border-radius: 20px;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
  }

  .framework-page {
    padding: 0.65rem;
    border-radius: 20px;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.055);
  }

  .site-footer {
    flex-direction: column;
    align-items: flex-start;
    border-radius: 18px;
  }

  .site-footer nav {
    justify-content: flex-start;
  }

  .iso-list,
  .sej-list,
  .nst-list,
  .cob-list,
  .pbi-list,
  .orj-list,
  .iso-detail-body,
  .sej-inspector-body,
  .nst-inspector-body,
  .cob-inspector-body,
  .pbi-inspector-body,
  .orj-inspector-body {
    max-height: none !important;
    overflow: visible !important;
    padding-right: 0 !important;
  }

  .iso-inspector-panel,
  .sej-inspector,
  .nst-inspector,
  .cob-inspector,
  .pbi-inspector,
  .orj-inspector {
    min-height: auto !important;
    max-height: none !important;
  }

  .framework-nav-toggle,
  .iso-tab,
  .sej-tab,
  .nst-tab,
  .cob-tab,
  .pbi-tab,
  .orj-tab {
    transition:
      background-color 0.12s ease,
      border-color 0.12s ease,
      color 0.12s ease !important;
  }

  .framework-nav-toggle:hover,
  .framework-nav-toggle:focus,
  .framework-nav-group.show .framework-nav-toggle,
  .iso-bar.jump:hover,
  .sej-bar:hover,
  .sej-hotspot:hover,
  .sej-family:hover,
  .orj-bar:hover,
  .orj-family:hover,
  .frx-card:hover,
  .about-card:hover,
  .feature-item:hover,
  .btn-contact:hover {
    transform: none !important;
  }

  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.12s ease !important;
  }

  .fade-enter-from,
  .fade-leave-to {
    transform: none !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}

@media (max-width: 1440px) {
  .framework-header {
    margin-bottom: 0.65rem;
    padding: 0.75rem 0.9rem;
  }

  .framework-brand {
    flex-basis: 18rem;
  }

  .framework-brand-copy strong {
    font-size: 0.92rem;
    max-width: 11.25rem;
  }

  .framework-nav-toggle {
    min-width: 4.2rem;
    min-height: 3.55rem;
    padding: 0.38rem 0.38rem;
    font-size: 0.65rem;
  }

  .framework-nav-toggle .nav-icon {
    font-size: 1rem;
  }
}

@media (max-width: 1199.98px) {
  .framework-header {
    padding: 0.6rem 0.85rem;
    top: 0.5rem;
    border-radius: 20px;
  }

  .framework-header-inner {
    flex-direction: column;
    align-items: stretch;
    gap: 0.7rem;
  }

  .framework-brand {
    flex: 0 0 auto;
    min-width: 0;
  }

  .framework-nav {
    justify-content: flex-start;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding: 0.25rem 0.15rem 0.65rem;
    margin: 0 -0.25rem;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: rgba(20, 78, 114, 0.2) transparent;
  }

  .framework-nav-area {
    flex-direction: column;
    align-items: center;
    gap: 0.55rem;
  }

  .framework-nav::-webkit-scrollbar {
    display: block;
    height: 4px;
  }

  .framework-nav::-webkit-scrollbar-track {
    background: transparent;
  }

  .framework-nav::-webkit-scrollbar-thumb {
    background: rgba(20, 78, 114, 0.15);
    border-radius: 10px;
  }

  [data-bs-theme="dark"] .framework-nav::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.15);
  }

  .framework-nav-group,
  .framework-nav-toggle {
    width: auto;
    flex-shrink: 0;
    min-width: auto;
    padding: 0.5rem 0.85rem;
  }

  .nav-divider {
    height: 1.5rem;
    margin: 0 0.4rem;
  }

  .framework-dropdown {
    position: fixed !important;
    top: auto !important;
    bottom: 0 !important;
    left: 0 !important;
    right: 0 !important;
    width: 100% !important;
    min-width: 100% !important;
    margin: 0 !important;
    border-radius: 24px 24px 0 0 !important;
    box-shadow: 0 -10px 40px rgba(15, 23, 42, 0.2) !important;
    transform: translateY(100%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    visibility: hidden;
    opacity: 0;
    display: block !important; /* Keep block but hide with transform */
  }

  .framework-dropdown.show {
    transform: translateY(0);
    visibility: visible;
    opacity: 1;
  }
}

@media (max-width: 767.98px) {
  .framework-nav-area {
    flex-direction: column;
    align-items: stretch;
    gap: 0.45rem;
  }

  .framework-tools {
    width: 100%;
    justify-content: flex-start;
    border-left: none;
    padding-left: 0;
  }

  .framework-tools .nav-divider {
    display: none;
  }

  /* Pintasan keyboard tidak berlaku di perangkat sentuh */
  .gsearch-trigger-kbd {
    display: none;
  }

  .gsearch-trigger {
    flex: 1 1 auto;
    justify-content: center;
  }
}

/* Trakteer Floating Button Styles */
.trakteer-fab {
  position: fixed;
  bottom: 2.5rem;
  right: 2.5rem;
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none !important;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.trakteer-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.95rem;
  border-radius: 999px;
  background: linear-gradient(135deg, #FF5E5E 0%, #FF2E63 100%);
  color: white !important;
  font-weight: 800;
  font-size: 0.8rem;
  letter-spacing: 0.01em;
  box-shadow: 0 8px 20px rgba(255, 46, 99, 0.35);
  position: relative;
  z-index: 2;
  border: 1.5px solid rgba(255, 255, 255, 0.2);
}

.trakteer-content i {
  font-size: 1rem;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.trakteer-fab:hover {
  transform: scale(1.08) translateY(-8px) rotate(2deg);
}

.trakteer-fab:active {
  transform: scale(0.95) translateY(0);
}

.trakteer-pulse {
  position: absolute;
  width: 110%;
  height: 110%;
  border-radius: 999px;
  background: rgba(255, 46, 99, 0.3);
  z-index: 1;
  animation: trakteer-ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes trakteer-ping {
  0% {
    transform: scale(1);
    opacity: 0.8;
  }
  75%, 100% {
    transform: scale(1.8);
    opacity: 0;
  }
}

@media (max-width: 767.98px) {
  .trakteer-fab {
    bottom: 1.5rem;
    right: 1.5rem;
  }
  .trakteer-content span {
    display: none;
  }
  .trakteer-content {
    padding: 1rem;
    aspect-ratio: 1/1;
    border-radius: 50%;
  }
  .trakteer-content i {
    margin: 0;
    font-size: 1.2rem;
  }
  .trakteer-pulse {
    width: 100%;
    height: 100%;
  }
}
/* Theme Toggle FAB Styles */
.theme-toggle-fab {
  position: fixed;
  bottom: 6.8rem;
  right: 2.5rem;
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.theme-fab-content {
  width: 3.2rem;
  height: 3.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--shell);
  border: 2px solid rgba(20, 78, 114, 0.1);
  color: var(--active);
  font-size: 1.2rem;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);
  transition: all 0.3s ease;
}

[data-bs-theme="dark"] .theme-fab-content {
  background: #1e293b;
  border-color: rgba(255, 255, 255, 0.1);
  color: #48cae4;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
}

.theme-toggle-fab:hover {
  transform: scale(1.1) translateY(-5px);
}

.theme-toggle-fab:hover .theme-fab-content {
  border-color: var(--active);
  box-shadow: 0 15px 30px rgba(15, 23, 42, 0.18);
}

[data-bs-theme="dark"] .theme-toggle-fab:hover .theme-fab-content {
  border-color: #48cae4;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.6);
}

.theme-toggle-fab:active {
  transform: scale(0.9);
}

@media (max-width: 767.98px) {
  .theme-toggle-fab {
    bottom: 5.5rem;
    right: 1.5rem;
  }
  .theme-fab-content {
    width: 2.8rem;
    height: 2.8rem;
    font-size: 1rem;
  }
}

/* Sidebar kiri di layar lebar, header atas di layar sempit */
@media (min-width: 992px) {
  .framework-shell{padding:0}
  .framework-shell .container-xl{display:grid;grid-template-columns:272px minmax(0,1fr);gap:0;align-items:start;max-width:none !important;width:100%;margin:0;padding:0}
  .framework-header{position:sticky;top:0;height:100vh;max-height:100vh;overflow-y:auto;margin:0;padding:1.1rem .9rem;border-radius:0;border-left:0;border-top:0;border-bottom:0}
  .framework-header-inner{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:.9rem;height:100%}
  .framework-brand{min-width:0;padding:.2rem .35rem .9rem;border-bottom:1px solid rgba(20,78,114,.14)}
  .framework-nav-area{flex-direction:column;align-items:stretch;flex:1}
  .framework-nav{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:.15rem}
  .framework-nav-toggle{flex-direction:row;justify-content:flex-start;min-height:2.75rem;min-width:0;font-size:.9rem;padding:.55rem .7rem;width:100%;text-align:left;border-radius:10px}
  .framework-dropdown{position:static;box-shadow:none;border:0;background:transparent;padding:.1rem 0 .45rem 1rem}
  .framework-tools{margin-top:auto;padding-top:.9rem;border-top:1px solid rgba(20,78,114,.14);display:flex;flex-direction:column;gap:.5rem}
  .gsearch-trigger{width:100%;justify-content:center}
  .framework-page{padding:1.4rem clamp(1rem,2.5vw,2.4rem) 2rem;min-width:0;width:100%}
  .site-footer{grid-column:2;margin:0 clamp(1rem,2.5vw,2.4rem) 1.4rem}
}

.sidebar-toggle{display:flex;align-items:center;gap:.5rem;width:100%;justify-content:center;padding:.55rem;border:1px solid rgba(20,78,114,.18);border-radius:10px;background:transparent;color:var(--muted);font-weight:700;font-size:.82rem;cursor:pointer;margin-bottom:.5rem}
@media (min-width: 992px) {
  .sidebar-minimized .framework-shell .container-xl,.framework-shell.sidebar-minimized .container-xl{grid-template-columns:76px minmax(0,1fr)}
  .framework-shell.sidebar-minimized .framework-brand-copy,
  .framework-shell.sidebar-minimized .framework-nav-toggle span,
  .framework-shell.sidebar-minimized .framework-dropdown,
  .framework-shell.sidebar-minimized .gsearch-trigger-text,
  .framework-shell.sidebar-minimized .gsearch-trigger-kbd,
  .framework-shell.sidebar-minimized .sidebar-toggle span,
  .framework-shell.sidebar-minimized .nav-chevron{display:none}
  .framework-shell.sidebar-minimized .framework-nav-toggle{justify-content:center;padding:.55rem 0}
  .framework-shell.sidebar-minimized .framework-brand{justify-content:center}
}

/* Sidebar accordion: submenu membuka inline, bukan popup */
@media (min-width: 992px) {
  .framework-brand{flex:none}
  .framework-nav-group{width:100%}
  .framework-nav-toggle .nav-label{flex:1}
  .nav-chevron{font-size:.65rem;opacity:.55;transition:transform .2s ease}
  .framework-nav-group.show .nav-chevron{transform:rotate(180deg)}
  .framework-dropdown{display:none}
  .framework-dropdown.show{display:flex;flex-direction:column;gap:.1rem;position:static;opacity:1;visibility:visible;transform:none;box-shadow:none;border:0;background:transparent;padding:.15rem 0 .5rem 1.15rem;margin-left:.85rem;border-left:1px solid rgba(20,78,114,.16)}
  .framework-dropdown .dropdown-item{display:flex;align-items:center;gap:.55rem;padding:.42rem .6rem;border-radius:8px;font-size:.85rem;line-height:1.3;white-space:normal}
  .framework-dropdown .dropdown-item.is-active{font-weight:700}
  .framework-nav{overflow-y:auto;padding-right:.15rem}
}

/* Submenu sidebar: inline, menu bawah bergeser, bukan popup */
@media (min-width: 992px) {
  .framework-nav .framework-dropdown{position:static !important;inset:auto !important;float:none !important;box-shadow:none !important}
  .framework-nav .framework-dropdown:not(.show){display:none !important}
  .framework-nav .framework-dropdown.show{display:flex !important;flex-direction:column}
}

/* Dark mode menyeluruh: permukaan terang dipaksa gelap, teks terang */
[data-bs-theme="dark"] .sej-card,[data-bs-theme="dark"] .sej-bar,[data-bs-theme="dark"] .sej-callout,
[data-bs-theme="dark"] .guide-article,[data-bs-theme="dark"] .sources-panel,[data-bs-theme="dark"] .guides-hero,
[data-bs-theme="dark"] .lab-choice,[data-bs-theme="dark"] .lab-review-choice-card,[data-bs-theme="dark"] .lab-verdict,
[data-bs-theme="dark"] .card,[data-bs-theme="dark"] .panel,[data-bs-theme="dark"] .metric-card{
  background:rgba(30,41,59,.92) !important;color:#e0e6ed !important;border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] .sej-card *,[data-bs-theme="dark"] .guide-article *,[data-bs-theme="dark"] .sources-panel *,
[data-bs-theme="dark"] .lab-choice *,[data-bs-theme="dark"] .lab-review-choice-card *{color:inherit}
[data-bs-theme="dark"] .sej-chip{background:rgba(72,202,228,.16) !important;color:#a5e3f5 !important}
[data-bs-theme="dark"] input,[data-bs-theme="dark"] select,[data-bs-theme="dark"] textarea{
  background:#0f172a !important;color:#e0e6ed !important;border-color:rgba(148,163,184,.4) !important}
[data-bs-theme="dark"] table{color:#e0e6ed}
[data-bs-theme="dark"] th,[data-bs-theme="dark"] td{border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] code,[data-bs-theme="dark"] pre{background:#0f172a !important;color:#a5e3f5 !important}
[data-bs-theme="dark"] a{color:#7dd3fc}
[data-bs-theme="dark"] .framework-header{background:rgba(15,23,42,.95)}
[data-bs-theme="dark"] .framework-dropdown .dropdown-item{color:#cbd5e1}
[data-bs-theme="dark"] .framework-dropdown .dropdown-item:hover{background:rgba(72,202,228,.14);color:#fff}
[data-bs-theme="dark"] .sidebar-toggle{border-color:rgba(148,163,184,.35);color:#cbd5e1}
[data-bs-theme="dark"] .site-footer{color:#a0aec0}

/* Dark mode halaman depan */
[data-bs-theme="dark"] .frx-description,[data-bs-theme="dark"] .frx-card,[data-bs-theme="dark"] .frx-desc-item{
  background:rgba(30,41,59,.92) !important;color:#e0e6ed !important;border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] .frx-description *,[data-bs-theme="dark"] .frx-card *{color:inherit}
[data-bs-theme="dark"] .frx-desc-text,[data-bs-theme="dark"] .frx-desc-item-text,[data-bs-theme="dark"] .frx-card-info{color:#a0aec0 !important}
[data-bs-theme="dark"] .frx-disclaimer{background:rgba(120,72,20,.35) !important;color:#fde68a !important;border-color:rgba(245,158,11,.4) !important}
[data-bs-theme="dark"] .frx-disclaimer *{color:inherit}
[data-bs-theme="dark"] .frx-guide-card{background:rgba(20,78,114,.45) !important}

/* Submenu sidebar tidak boleh lebih lebar dari sidebar */
@media (min-width: 992px) {
  .framework-nav .framework-dropdown{min-width:0 !important;width:auto !important;max-width:100% !important;box-sizing:border-box;border-radius:0 !important;background:transparent !important;visibility:visible !important;opacity:1 !important}
  .framework-nav .framework-dropdown .dropdown-item{white-space:normal !important;overflow-wrap:anywhere;min-width:0}
  .framework-nav .framework-dropdown .dropdown-item span{min-width:0}
  .framework-nav-toggle{min-width:0 !important}
  .framework-nav-toggle .nav-label{overflow-wrap:anywhere}
}

[data-bs-theme="dark"] .frx-disclaimer,[data-bs-theme="dark"] .frx-disclaimer-copy,[data-bs-theme="dark"] .frx-disclaimer p{color:#fde68a !important}
[data-bs-theme="dark"] .frx-disclaimer strong{color:#fbbf24 !important}

/* Pembungkus grup melebar mengikuti submenu, satu permukaan */
@media (min-width: 992px) {
  .framework-nav-group{border-radius:12px}
  .framework-nav-group.show{background:rgba(20,78,114,.08);padding-bottom:.35rem}
  .framework-nav-group.show .framework-nav-toggle{background:transparent}
  .framework-nav .framework-dropdown{border:0 !important;margin-left:0;padding:.1rem .35rem .2rem 1rem}
  [data-bs-theme="dark"] .framework-nav-group.show{background:rgba(72,202,228,.10)}
}

[data-bs-theme="dark"] .frx-desc-title,[data-bs-theme="dark"] .frx-desc-item-title,[data-bs-theme="dark"] .frx-card-label,[data-bs-theme="dark"] h1,[data-bs-theme="dark"] h2,[data-bs-theme="dark"] h3{color:#e0e6ed !important}

/* Sapu dark mode semua menu: tidak ada latar terang, tidak ada teks abu gelap */
[data-bs-theme="dark"] .guides-page,[data-bs-theme="dark"] .guides-content{color:#e0e6ed}
[data-bs-theme="dark"] .guides-hero,[data-bs-theme="dark"] .guide-article,[data-bs-theme="dark"] .trust-panel,
[data-bs-theme="dark"] .step-card,[data-bs-theme="dark"] .comparison-table,[data-bs-theme="dark"] .sources-panel{
  background:rgba(30,41,59,.92) !important;color:#e0e6ed !important;border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] .guides-page p,[data-bs-theme="dark"] .guides-page li,[data-bs-theme="dark"] .lead{color:#cbd5e1 !important}
[data-bs-theme="dark"] .section-kicker,[data-bs-theme="dark"] .eyebrow,[data-bs-theme="dark"] .editorial-meta{color:#7dd3fc !important}
[data-bs-theme="dark"] .article-number{color:#48cae4 !important}
[data-bs-theme="dark"] .table-row{border-color:rgba(148,163,184,.25) !important;color:#e0e6ed}
[data-bs-theme="dark"] .table-head{background:rgba(72,202,228,.12) !important}
[data-bs-theme="dark"] .source-note,[data-bs-theme="dark"] .source-links{color:#a0aec0 !important}
[data-bs-theme="dark"] .sej-page p,[data-bs-theme="dark"] .sej-page li{color:#cbd5e1}

[data-bs-theme="dark"] .timeline div{background:rgba(120,72,20,.30) !important;border-color:rgba(245,158,11,.35) !important}
[data-bs-theme="dark"] .timeline strong{color:#fbbf24 !important}
[data-bs-theme="dark"] .timeline span{color:#fde68a !important}
[data-bs-theme="dark"] blockquote{background:rgba(15,118,110,.25) !important;color:#99f6e4 !important}
[data-bs-theme="dark"] .source-links a{background:rgba(30,41,59,.92) !important;color:#7dd3fc !important;border-color:rgba(148,163,184,.35) !important}
[data-bs-theme="dark"] .step-card strong{color:#e0e6ed !important}
[data-bs-theme="dark"] .step-card span{color:#a0aec0 !important}

/* Dark mode kontak, tentang, privasi, intelijen */
[data-bs-theme="dark"] .about-card,[data-bs-theme="dark"] .feature-item,[data-bs-theme="dark"] .creator-profile,
[data-bs-theme="dark"] .contact-card,[data-bs-theme="dark"] .privacy-card,[data-bs-theme="dark"] .info-card{
  background:rgba(30,41,59,.92) !important;color:#e0e6ed !important;border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] .text-dark{color:#e0e6ed !important}
[data-bs-theme="dark"] .text-muted{color:#a0aec0 !important}
[data-bs-theme="dark"] .bg-light,[data-bs-theme="dark"] .bg-white,[data-bs-theme="dark"] .bg-light-gradient{background:rgba(30,41,59,.92) !important;color:#e0e6ed !important}
[data-bs-theme="dark"] .table{--bs-table-bg:transparent;--bs-table-color:#e0e6ed;--bs-table-striped-bg:rgba(148,163,184,.08);--bs-table-hover-bg:rgba(72,202,228,.10)}
[data-bs-theme="dark"] .table td,[data-bs-theme="dark"] .table th{background:transparent !important;color:#e0e6ed !important}
[data-bs-theme="dark"] .badge{background:rgba(72,202,228,.18) !important;color:#a5e3f5 !important}

[data-bs-theme="dark"] .contact-panel{background:rgba(30,41,59,.92) !important;color:#e0e6ed !important;border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] .contact-panel *{color:inherit}
[data-bs-theme="dark"] .contact-panel a{color:#7dd3fc !important}

/* Sapu akhir dark mode: teks dan permukaan */
[data-bs-theme="dark"] body,[data-bs-theme="dark"] .framework-page{color:#e0e6ed}
[data-bs-theme="dark"] p,[data-bs-theme="dark"] li,[data-bs-theme="dark"] span,[data-bs-theme="dark"] label,
[data-bs-theme="dark"] td,[data-bs-theme="dark"] th,[data-bs-theme="dark"] small{color:inherit}
[data-bs-theme="dark"] .framework-page :is(p,li,td,th,label,small){color:#cbd5e1}
[data-bs-theme="dark"] .framework-page :is(h1,h2,h3,h4,h5,h6,strong,b){color:#f1f5f9}
[data-bs-theme="dark"] .framework-page a{color:#7dd3fc}
[data-bs-theme="dark"] .framework-page :is(section,article,aside){border-color:rgba(148,163,184,.25)}
/* Dark mode sisa audit 2026-12-22: tempel di akhir <style> App.vue.
   Plus ganti background:#fff jadi #1e293b pada aturan
   [data-bs-theme="dark"] .sej-modal-shell di 11 file (lihat AUDIT.md). */
[data-bs-theme="dark"] .sej-modal-shell{background:#1e293b !important;color:#f8fafc !important}
[data-bs-theme="dark"] .cve-row-item,[data-bs-theme="dark"] .policy-section,
[data-bs-theme="dark"] .custom-tooltip,[data-bs-theme="dark"] .pg-weights,
[data-bs-theme="dark"] .pg-signals,[data-bs-theme="dark"] .pg-hours,
[data-bs-theme="dark"] .orj-family,[data-bs-theme="dark"] .padg-family,
[data-bs-theme="dark"] .padg-hotspot{
  background:rgba(30,41,59,.92) !important;color:#e0e6ed !important;border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] .cve-row-item:hover{background:rgba(51,65,85,.92) !important}
[data-bs-theme="dark"] .cve-row-item.selected{background:rgba(20,78,114,.45) !important}
[data-bs-theme="dark"] .policy-section h2{color:#e0e6ed !important}
[data-bs-theme="dark"] .policy-section p,[data-bs-theme="dark"] .policy-section li{color:#cbd5e1 !important}
[data-bs-theme="dark"] .badge-tag,[data-bs-theme="dark"] .info-pill,
[data-bs-theme="dark"] .ioc-tag,[data-bs-theme="dark"] .pojk-modal-req-btn,
[data-bs-theme="dark"] .pg-unit button,[data-bs-theme="dark"] .pg-reseed{
  background:rgba(72,202,228,.16) !important;color:#a5e3f5 !important;border-color:rgba(148,163,184,.35) !important}
[data-bs-theme="dark"] .info-pill.danger{background:rgba(185,28,28,.25) !important;color:#fca5a5 !important}
[data-bs-theme="dark"] .row-detail-pane td,[data-bs-theme="dark"] tr.row-expanded,
[data-bs-theme="dark"] .table-custom tbody tr:hover{background:rgba(51,65,85,.55) !important}
[data-bs-theme="dark"] .re-close-btn:hover{background:rgba(148,163,184,.2) !important}


[data-bs-theme="dark"] .editorial-note{background:rgba(30,41,59,.6) !important;border-color:rgba(148,163,184,.25) !important}
[data-bs-theme="dark"] .editorial-note h4{color:#f1f5f9 !important}
[data-bs-theme="dark"] .creator-profile{padding:1.4rem !important;border-radius:20px}
[data-bs-theme="dark"] .contact-links{margin-bottom:.4rem}
.contact-links{padding-bottom:.2rem}

@media (min-width: 992px) {
  .framework-shell.sidebar-minimized .framework-dropdown{display:none !important}
  .framework-shell.sidebar-minimized .framework-nav-group.show{background:transparent;padding-bottom:0}
}
</style>
