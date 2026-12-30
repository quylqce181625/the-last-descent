import { GAMES_CATALOG } from './data/gamesCatalog.js';

const SAVE_KEY = 'chuyen_thang_cuoi_save_v1';

const PORTAL_STRINGS = {
  vi: {
    brandSub: 'CỔNG GAME WEB 3D',
    navHome: 'Trang chủ',
    navMenu: 'Menu Game',
    navStats: 'Thành tích',
    navGuide: 'Công cụ & Phím tắt',
    searchPlaceholder: 'Tìm game...',
    heroPill: 'ĐANG PHÁT HÀNH MIỄN PHÍ • CHƠI NGAY KHÔNG CẦN CÀI ĐẶT',
    heroTitle: 'CHUYẾN THANG CUỐI — THE LAST DESCENT',
    heroDesc:
      'Vận hành chiếc thang máy cuối cùng từ Tầng 50 xuống Tầng Trệt trong tòa tháp bị phong tỏa. Đón người sống sót, soi Gương 3D, Camera Nhìn Đêm, Đèn UV, Sóng ECG & chặn đứng 18 thực thể dị thường!',
    tag1: 'Kinh dị 3D',
    tag2: '18 Thực thể',
    tag3: '3 Chế độ chơi',
    tag4: '5 Kết thúc',
    tag5: 'Song ngữ VI / EN',
    heroPlayBtn: 'CHƠI NGAY TRONG WEB',
    heroInspectBtn: 'VÀO TRẠM KIỂM DUYỆT',
    heroOpenDirect: '⛶ MỞ TOÀN MÀN HÌNH',
    menuEyebrow: 'THƯ VIỆN TRÒ CHƠI',
    menuTitle: 'MENU GAME',
    catAll: 'Tất cả',
    catAction: 'Hành động 3D',
    catHorror: 'Kinh dị 3D',
    catDetective: 'Kiểm duyệt',
    catSurvival: 'Sinh tồn',
    catUpcoming: 'Sắp ra mắt',
    playNow: '▶ CHƠI NGAY',
    openDirectTitle: 'Mở game ở tab toàn màn hình',
    comingSoonBtn: '🔒 SẮP RA MẮT',
    noGamesFound: 'Không tìm thấy game phù hợp với từ khóa của bạn.',
    statsEyebrow: 'ĐỒNG BỘ TỰ ĐỘNG TỪ TRÌNH DUYỆT',
    statsTitle: 'HỒ SƠ THÀNH TÍCH CỦA BẠN',
    shareBtn: '🔗 SAO CHÉP LINK CHIA SẺ',
    statEndings: 'KẾT THÚC ĐÃ MỞ',
    statDossier: 'HỒ SƠ THỰC THỂ',
    statRank: 'HẠNG KIỂM DUYỆT',
    statEndless: 'KỶ LỤC VÔ TẬN',
    statMedals: 'DANH HIỆU & BĂNG GHI',
    guideEyebrow: 'CẨM NANG SINH TỒN',
    guideTitle: 'CÔNG CỤ SOI DỊ THƯỜNG & PHÍM TẮT',
    footerNote: 'Cổng game web 3D chạy trực tiếp trên trình duyệt (Three.js + Web Audio API).',
    footerDirect: 'Chơi toàn màn hình',
    backToHub: 'Về Menu Game',
    btnControls: 'Phím tắt',
    btnReload: 'Tải lại',
    btnShareShort: 'Chia sẻ',
    btnOpenTab: 'Tab mới',
    btnFullscreen: 'Toàn màn hình',
    kClose: 'Đóng cửa / Từ chối / Phanh',
    kAdmit: 'Cho vào (Kiểm duyệt)',
    kUV: 'Đèn UV',
    kMirror: 'Gương 3D',
    kCctv: 'Cam Sau',
    kZoom: 'Soi gần',
    kEmp: 'Xung Điện',
    kScreen: 'Thẩm vấn / ECG / Gọi phòng',
    kBreaker: 'Sửa điện',
    kDossier: 'Sổ tay',
    toastCopied: 'Đã sao chép link chơi game vào clipboard!',
    toolkit: [
      {
        icon: '◈',
        key: 'G',
        title: 'Gương An Ninh 3D Thời Gian Thực',
        desc: 'Gắn bên phải cabin — vạch trần Bóng Gương Lệch (mất bóng / mặt quỷ mắt đỏ) và Bóng Rối Trẻ Em.'
      },
      {
        icon: '▣',
        key: 'C',
        title: 'Camera Nhìn Đêm Phía Sau (CAM-REAR)',
        desc: 'Chiếu từ cuối hành lang nhìn ngược sau gáy khách — cách duy nhất phát hiện Kẻ Hai Mặt (ENT-17)!'
      },
      {
        icon: '✦',
        key: 'F',
        title: 'Đèn Soi Tia Cực Tím (UV Beam)',
        desc: 'Làm phát sáng ký sinh trùng và dấu chìm trên Thẻ Cư Dân — nhưng cẩn thận sẽ kích động Kẻ Sợ Sáng!'
      },
      {
        icon: '⚡',
        key: 'Q',
        title: 'Xung Điện Cửa (Door EMP Shock)',
        desc: 'Vũ khí cứu thua khẩn cấp đẩy lùi & làm choáng quái vật đang lao tới hoặc đang cạy cửa thép.'
      },
      {
        icon: '💓',
        key: '1 - 4',
        title: 'Thẩm Vấn, Sóng ECG & Gọi Xác Nhận Phòng',
        desc: 'Trong Chế Độ Kiểm Duyệt (không đếm giờ): hỏi tên/mật khẩu, đo sóng tim ECG và gọi về căn hộ [4] vạch trần kẻ giả mạo.'
      },
      {
        icon: '🛡️',
        key: 'CREW',
        title: 'Kỹ Năng Đồng Hành Của Người Sống Sót',
        desc: 'Cứu Bảo vệ (chặn 1 đòn tử thần), Kỹ sư (sửa điện x2 nhanh), Y tá (ổn định tinh thần) & Phóng viên (mách manh mối)!'
      }
    ]
  },
  en: {
    brandSub: '3D WEB GAME HUB',
    navHome: 'Home',
    navMenu: 'Game Menu',
    navStats: 'Progress',
    navGuide: 'Toolkit & Keys',
    searchPlaceholder: 'Search games...',
    heroPill: 'FREE TO PLAY • INSTANT BROWSER 3D',
    heroTitle: 'THE LAST DESCENT — CHUYẾN THANG CUỐI',
    heroDesc:
      'Operate the last working elevator from Floor 50 down to the lobby during a lockdown. Admit real survivors, check your 3D Mirror, Rear Night-Vision CCTV, UV Beam, live ECG & stop 18 anomalies!',
    tag1: '3D Horror',
    tag2: '18 Anomalies',
    tag3: '3 Game Modes',
    tag4: '5 Endings',
    tag5: 'Bilingual VI / EN',
    heroPlayBtn: 'PLAY NOW IN PORTAL',
    heroInspectBtn: 'LAUNCH INSPECTION MODE',
    heroOpenDirect: '⛶ FULL TAB PLAY',
    menuEyebrow: 'ARCADE LIBRARY',
    menuTitle: 'GAME MENU',
    catAll: 'All',
    catAction: '3D Action',
    catHorror: '3D Horror',
    catDetective: 'Inspection',
    catSurvival: 'Survival',
    catUpcoming: 'Coming Soon',
    playNow: '▶ PLAY NOW',
    openDirectTitle: 'Open game in full browser tab',
    comingSoonBtn: '🔒 COMING SOON',
    noGamesFound: 'No games match your search filter.',
    statsEyebrow: 'LIVE SYNCED FROM BROWSER SAVE',
    statsTitle: 'YOUR OPERATOR PROFILE',
    shareBtn: '🔗 COPY SHARE LINK',
    statEndings: 'ENDINGS UNLOCKED',
    statDossier: 'ENTITY DOSSIER',
    statRank: 'INSPECTION RANK',
    statEndless: 'ENDLESS HIGH SCORE',
    statMedals: 'MEDALS & TAPES',
    guideEyebrow: 'SURVIVAL BRIEFING',
    guideTitle: 'ANOMALY TOOLKIT & SHORTCUTS',
    footerNote: 'Browser-native 3D web game hub powered by Three.js & Web Audio API.',
    footerDirect: 'Open Full Tab',
    backToHub: 'Back to Game Menu',
    btnControls: 'Controls',
    btnReload: 'Restart',
    btnShareShort: 'Share',
    btnOpenTab: 'Full Tab',
    btnFullscreen: 'Fullscreen',
    kClose: 'Close / Deny / Brake',
    kAdmit: 'Admit (Inspection)',
    kUV: 'UV Lamp',
    kMirror: '3D Mirror',
    kCctv: 'Rear CCTV',
    kZoom: 'Zoom In',
    kEmp: 'Door EMP',
    kScreen: 'Ask / ECG / Call Room',
    kBreaker: 'Reset Breaker',
    kDossier: 'Dossier',
    toastCopied: 'Game link copied to clipboard!',
    toolkit: [
      {
        icon: '◈',
        key: 'G',
        title: 'Live 3D Cabin Mirror',
        desc: 'Mounted upper-right — exposes Mirror Mimics (no reflection / crimson demon grin) and Shadow Puppets.'
      },
      {
        icon: '▣',
        key: 'C',
        title: 'Rear Night-Vision CCTV (CAM-REAR)',
        desc: 'Views behind the visitor from down the hall — the ONLY way to catch The Back-Face (ENT-17)!'
      },
      {
        icon: '✦',
        key: 'F',
        title: 'Volumetric UV Lamp',
        desc: 'Reveals bioluminescent parasites and ID card watermarks — careful, it enrages Strobe Stalkers!'
      },
      {
        icon: '⚡',
        key: 'Q',
        title: 'Door EMP Shockwave',
        desc: 'Clutch emergency blast knocking back charging threats and severing Door Pry claws.'
      },
      {
        icon: '💓',
        key: '1 - 4',
        title: 'Interrogation, Live ECG & Call Room',
        desc: 'In timer-free Inspection Mode: verify Name/Codeword, scan live ECG heartbeat, and phone apartments [4].'
      },
      {
        icon: '🛡️',
        key: 'CREW',
        title: 'Rescued Survivor Crew Perks',
        desc: 'Guards block 1 fatal breach, Techs double breaker speed, Nurses halve morale loss, and Reporters whisper clues!'
      }
    ]
  }
};

// State
let lang = 'vi';
let activeCat = 'all';
let searchQuery = '';
let currentLaunchUrl = './play.html';
let currentGame = null;
let playerOpen = false;

function loadGameSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {};
}

const initSave = loadGameSave();
if (initSave.lang === 'en' || initSave.lang === 'vi') {
  lang = initSave.lang;
}

// DOM refs
const gamesGrid = document.getElementById('games-grid');
const gamesEmpty = document.getElementById('games-empty');
const toolkitGrid = document.getElementById('toolkit-grid');
const searchInput = document.getElementById('game-search');
const langBtn = document.getElementById('portal-lang-btn');
const toastEl = document.getElementById('portal-toast');

const arcadeStage = document.getElementById('arcade-stage');
const arcadeTitle = document.getElementById('arcade-game-title');
const arcadeDrawer = document.getElementById('arcade-controls-drawer');
const arcadeDirectLink = document.getElementById('arcade-direct-link');
const gameIframe = document.getElementById('game-iframe');

function pick(obj) {
  if (!obj) return '';
  return obj[lang] ?? obj.vi ?? obj.en ?? '';
}

function t(key) {
  return PORTAL_STRINGS[lang]?.[key] ?? PORTAL_STRINGS.vi[key] ?? key;
}

let toastTimeout = null;
function showPortalToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

function refreshSyncedStats() {
  const save = loadGameSave();
  const endings = (save.endings || []).filter((e) => ['true', 'survivor', 'cold', 'secret', 'bad'].includes(e)).length;
  const dossierCount = Object.keys(save.dossier || {}).length;
  const medalsCount = (save.medals || []).length;
  const logsCount = (save.loreLogs || []).length;

  document.getElementById('p-stat-endings').textContent = `${endings} / 5`;
  document.getElementById('p-stat-dossier').textContent = `${dossierCount} / 18`;
  document.getElementById('p-stat-rank').textContent = save.bestInspectionRank || '-';
  document.getElementById('p-stat-endless').textContent = String(save.bestEndlessScore || 0);
  document.getElementById('p-stat-medals').textContent = `${medalsCount}/8 • ${logsCount}/6`;
}

function renderToolkit() {
  const list = PORTAL_STRINGS[lang].toolkit;
  toolkitGrid.innerHTML = '';
  list.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'tool-card';
    card.innerHTML = `
      <div class="tool-head">
        <span class="tool-icon">${item.icon}</span>
        <kbd>${item.key}</kbd>
      </div>
      <h3>${item.title}</h3>
      <p>${item.desc}</p>
    `;
    toolkitGrid.appendChild(card);
  });
}

function renderGamesGrid() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = GAMES_CATALOG.filter((g) => {
    const catOk = activeCat === 'all' || g.category.includes(activeCat);
    if (!catOk) return false;
    if (!q) return true;
    const hay = `${g.title.vi} ${g.title.en} ${g.desc.vi} ${g.desc.en} ${g.tags.vi.join(' ')} ${g.tags.en.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  gamesGrid.innerHTML = '';
  gamesEmpty.classList.toggle('hidden', filtered.length > 0);

  filtered.forEach((g) => {
    const card = document.createElement('article');
    card.className = `game-card ${g.playable ? 'playable' : 'locked'}`;
    card.style.setProperty('--card-accent', g.accent);

    const thumbStyle = g.cover ? `style="background-image:url('${g.cover}')"` : '';
    const thumbCls = g.cover ? 'card-thumb' : 'card-thumb placeholder';
    const tagsHtml = (g.tags[lang] || []).map((tg) => `<span class="card-tag">${tg}</span>`).join('');

    card.innerHTML = `
      <div class="${thumbCls}" ${thumbStyle}>
        <span class="card-badge badge-${g.badgeTone}">${pick(g.badge)}</span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${pick(g.title)}</h3>
        <div class="card-sub">${pick(g.subtitle)}</div>
        <p class="card-desc">${pick(g.desc)}</p>
        <div class="card-tags">${tagsHtml}</div>
        <div class="card-foot">
          <button class="card-play-btn" ${g.playable ? '' : 'disabled'}>
            ${g.playable ? t('playNow') : t('comingSoonBtn')}
          </button>
          ${g.playable ? `<a class="card-direct-btn" href="${g.launchUrl}" target="_blank" rel="noopener" title="${t('openDirectTitle')}">↗</a>` : ''}
        </div>
      </div>
    `;

    if (g.playable) {
      card.querySelector('.card-play-btn').addEventListener('click', () => {
        openArcadePlayer(g);
      });
    }
    gamesGrid.appendChild(card);
  });
}

function applyPortalLocalization() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-p]').forEach((el) => {
    const key = el.getAttribute('data-p');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-p-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-p-placeholder')));
  });
  langBtn.textContent = lang === 'vi' ? 'VI ▸ EN' : 'EN ▸ VI';
  renderGamesGrid();
  renderToolkit();
  refreshSyncedStats();
  if (playerOpen && currentGame) {
    arcadeTitle.textContent = pick(currentGame.title);
    renderArcadeControls(currentGame);
  }
}

// ==================== EMBEDDED ARCADE PLAYER ====================
function buildLaunchSrc(gameObj) {
  const url = gameObj.launchUrl;
  if (gameObj.appendLang === false) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}lang=${lang}`;
}

function renderArcadeControls(gameObj) {
  const list = gameObj?.controls?.[lang] || gameObj?.controls?.vi;
  if (Array.isArray(list) && list.length > 0) {
    arcadeDrawer.innerHTML = list
      .map(([k, desc]) => `<span><kbd>${k}</kbd> <em>${desc}</em></span>`)
      .join('');
    return;
  }
  arcadeDrawer.innerHTML = `
    <span><kbd>SPACE</kbd> / <kbd>D</kbd> <em>${t('kClose')}</em></span>
    <span><kbd>A</kbd> <em>${t('kAdmit')}</em></span>
    <span><kbd>F</kbd> <em>${t('kUV')}</em></span>
    <span><kbd>G</kbd> <em>${t('kMirror')}</em></span>
    <span><kbd>C</kbd> <em>${t('kCctv')}</em></span>
    <span><kbd>V</kbd> / <kbd>RMB</kbd> <em>${t('kZoom')}</em></span>
    <span><kbd>Q</kbd> <em>${t('kEmp')}</em></span>
    <span><kbd>1</kbd>-<kbd>4</kbd> <em>${t('kScreen')}</em></span>
    <span><kbd>R</kbd> <em>${t('kBreaker')}</em></span>
    <span><kbd>B</kbd> <em>${t('kDossier')}</em></span>
  `;
}

function openArcadePlayer(gameOrUrl, fallbackTitle) {
  const gameObj = typeof gameOrUrl === 'string'
    ? (GAMES_CATALOG.find((g) => g.launchUrl === gameOrUrl) || { id: '', launchUrl: gameOrUrl, title: { vi: fallbackTitle || '', en: fallbackTitle || '' } })
    : gameOrUrl;
  currentGame = gameObj;
  currentLaunchUrl = buildLaunchSrc(gameObj);
  arcadeTitle.textContent = pick(gameObj.title) || fallbackTitle || '';
  if (arcadeDirectLink) arcadeDirectLink.href = currentLaunchUrl;
  renderArcadeControls(gameObj);
  arcadeDrawer.classList.add('hidden');

  arcadeStage.classList.remove('hidden');
  arcadeStage.setAttribute('aria-hidden', 'false');
  document.body.classList.add('player-open');
  playerOpen = true;

  gameIframe.title = arcadeTitle.textContent;
  gameIframe.src = currentLaunchUrl;
  gameIframe.onload = () => {
    try {
      gameIframe.focus();
      gameIframe.contentWindow?.focus();
    } catch {
      // ignore cross-frame focus restrictions
    }
  };
}

function closeArcadePlayer() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  arcadeStage.classList.add('hidden');
  arcadeStage.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('player-open');
  playerOpen = false;
  currentGame = null;
  gameIframe.src = 'about:blank';
  // Re-sync any newly unlocked endings, dossier profiles, medals, or high scores!
  refreshSyncedStats();
}

async function copyShareLink() {
  const baseUrl = window.location.href.split('#')[0].split('?')[0];
  const url = playerOpen && currentGame?.id ? `${baseUrl}?game=${encodeURIComponent(currentGame.id)}` : baseUrl;
  try {
    await navigator.clipboard.writeText(url);
    showPortalToast(t('toastCopied'));
  } catch {
    showPortalToast(url);
  }
}

// ==================== EVENTS ====================
langBtn.addEventListener('click', () => {
  lang = lang === 'vi' ? 'en' : 'vi';
  try {
    const save = loadGameSave();
    save.lang = lang;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore
  }
  applyPortalLocalization();
});

document.querySelectorAll('.filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCat = btn.getAttribute('data-cat');
    document.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
    renderGamesGrid();
  });
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderGamesGrid();
});

document.getElementById('hero-play-btn').addEventListener('click', () => {
  const g = GAMES_CATALOG.find((x) => x.id === 'last-descent-full') || GAMES_CATALOG[0];
  openArcadePlayer(g);
});

document.getElementById('hero-inspect-btn').addEventListener('click', () => {
  const g = GAMES_CATALOG.find((x) => x.id === 'last-descent-inspection') || GAMES_CATALOG[1];
  openArcadePlayer(g);
});

document.getElementById('share-portal-btn').addEventListener('click', copyShareLink);
document.getElementById('arcade-share-btn').addEventListener('click', copyShareLink);
document.getElementById('arcade-back-btn').addEventListener('click', closeArcadePlayer);

document.getElementById('arcade-controls-btn').addEventListener('click', () => {
  arcadeDrawer.classList.toggle('hidden');
});

document.getElementById('arcade-reload-btn').addEventListener('click', () => {
  gameIframe.src = currentGame ? buildLaunchSrc(currentGame) : currentLaunchUrl;
});

document.getElementById('arcade-fs-btn').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    arcadeStage.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

// Prevent stray Space scrolling on parent window while Arcade Player is open
window.addEventListener('keydown', (e) => {
  if (playerOpen && e.code === 'Space') {
    e.preventDefault();
  }
});

// Refresh stats automatically when returning focus from full-tab play
window.addEventListener('focus', refreshSyncedStats);

// Initial render
applyPortalLocalization();

// Deep-link auto-launch support (?game=shinobi-wuthering-3d)
try {
  const deepGameId = new URLSearchParams(window.location.search).get('game');
  if (deepGameId) {
    const targetGame = GAMES_CATALOG.find((g) => g.id === deepGameId && g.playable);
    if (targetGame) openArcadePlayer(targetGame);
  }
} catch {
  // ignore malformed URL params
}
