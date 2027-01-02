import { GAMES_CATALOG } from './data/gamesCatalog.js';
import { CHANGELOG_ENTRIES } from './data/changelog.js';

const DESCENT_SAVE_KEY = 'chuyen_thang_cuoi_save_v1';
const B1_SAVE_KEY = 'k_games_sector_b1_v1';
const RECENT_KEY = 'project_t_recent_v1';
const THEME_KEY = 'k_games_theme_v2';

const LIFT_MAPS = [
  {
    id: 'tower',
    icon: '🏢',
    mult: 'x1.0',
    accent: 'var(--red)',
    clearMedal: null,
    url: './play.html?mode=story&map=tower',
    name: { vi: 'Tháp Chung Cư #04', en: 'Tower Block #04' },
    mechanic: { vi: 'Cốt truyện cổ điển • 50 Tầng', en: 'Classic Descent • 50 Floors' }
  },
  {
    id: 'hospital',
    icon: '🏥',
    mult: 'x1.25',
    accent: 'var(--cyan)',
    clearMedal: 'hospital_clear',
    url: './play.html?mode=story&map=hospital',
    name: { vi: 'Bệnh Viện Khu C', en: 'Hospital Ward C' },
    mechanic: { vi: '☣ Rò rỉ O₂ & Quạt Xả Khí [X]', en: '☣ Bio-Spore O₂ & Purge [X]' }
  },
  {
    id: 'reactor',
    icon: '☢',
    mult: 'x1.40',
    accent: 'var(--amber)',
    clearMedal: 'reactor_clear',
    url: './play.html?mode=story&map=reactor',
    name: { vi: 'Hầm Lò Phản Ứng B3', en: 'Reactor Core B3' },
    mechanic: { vi: '🌡 Hơi nóng & Nhiệt FLIR [T]', en: '🌡 Dense Steam & FLIR [T]' }
  }
];

const PORTAL_STRINGS = {
  vi: {
    brandSub: 'CỔNG GAME WEB 3D',
    navMenu: 'Menu Game',
    navStats: 'Thành tích',
    navChangelog: 'Nhật ký',
    navGuide: 'Hướng dẫn',
    themeDark: '🌙 Tối',
    themeContrast: '◐ Tương phản',
    toastThemeDark: 'Đã chuyển sang giao diện Tối (Dark).',
    toastThemeContrast: 'Đã bật giao diện Tương phản cao (High Contrast).',
    searchPlaceholder: 'Tìm game...',
    menuEyebrow: 'THƯ VIỆN GAME 3D TRÌNH DUYỆT • MIỄN PHÍ',
    menuTitle: 'MENU GAME',
    catAll: 'Tất cả (3)',
    catPlayable: 'Chơi ngay (2)',
    catHorror: 'Kinh dị',
    catUpcoming: 'Sắp ra mắt (1)',
    recentLabel: 'CHƠI GẦN ĐÂY:',
    recentResume: '▶ Tiếp tục ngay',
    upcomingHead: 'DỰ ÁN SẮP RA MẮT',
    playNow: '▶ CHƠI NGAY',
    openTab: '↗ Tab mới',
    detailsBtn: 'ℹ Chi tiết',
    roadmapBtn: '📋 Lộ trình',
    quickModeLabel: 'VÀO NHANH:',
    highlightLabel: 'ĐIỂM NỔI BẬT:',
    comingSoonBtn: '🔒 ĐANG PHÁT TRIỂN',
    noGamesFound: 'Không tìm thấy game phù hợp với từ khóa của bạn.',
    statsEyebrow: 'ĐỒNG BỘ TỰ ĐỘNG TỪ TRÌNH DUYỆT',
    statsTitle: 'HỒ SƠ THÀNH TÍCH',
    shareBtn: '🔗 Chia sẻ cổng game',
    shareGameBtn: '🔗 Sao chép link game',
    statProgressDescent: 'Tiến độ sưu tập Thang Máy Số 04 (Kết thúc + Thực thể + Danh hiệu + Băng ghi)',
    statEndings: 'KẾT THÚC ĐÃ MỞ',
    statDossier: 'HỒ SƠ THỰC THỂ',
    statRank: 'HẠNG KIỂM DUYỆT',
    statEndless: 'KỶ LỤC VÔ TẬN',
    statMedals: 'DANH HIỆU & BĂNG GHI',
    mapStatsHead: 'THỐNG KÊ THEO BẢN ĐỒ — THANG MÁY SỐ 04',
    mapStatsHint: 'Theo dõi kỷ lục & tỷ lệ qua màn riêng từng khu vực',
    mapCleared: '✓ ĐÃ QUA MÀN',
    mapUnlockedLegacy: '✓ ĐÃ CHINH PHỤC',
    mapNotCleared: 'CHƯA PHÁ ĐẢO',
    mapClearRate: 'TỶ LỆ QUA MÀN',
    mapRunsUnit: 'lượt',
    mapBestScore: 'KỶ LỤC ĐIỂM',
    mapBestRank: 'HẠNG CAO NHẤT',
    mapBestFloor: 'TẦNG SÂU NHẤT',
    mapPlayBtn: '▶ Chơi bản đồ này',
    changelogEyebrow: 'LỊCH SỬ PHIÊN BẢN & NÂNG CẤP',
    changelogTitle: 'NHẬT KÝ CẬP NHẬT (CHANGELOG)',
    clAll: 'Tất cả',
    clPlatform: 'Cổng K Games',
    clGame: 'Game 3D',
    b1StatsTitle: '🚪 HÀNH LANG TẦNG B1 (ALPHA v0.1 • 65%)',
    b1StatsSub: 'Tiến độ vòng lặp B1-8 → B1-0 đồng bộ trực tiếp từ bản chơi thử Alpha',
    b1Clears: 'LẦN THOÁT B1-0',
    b1BestTime: 'KỶ LỤC NHANH NHẤT',
    b1Anoms: 'DỊ THƯỜNG ĐÃ GHI',
    b1Deepest: 'TẦNG SÂU NHẤT',
    b1PlayNow: '▶ Chơi Alpha B1',
    detailFeaturesHead: 'TÍNH NĂNG CHÍNH',
    detailControlsHead: 'PHÍM ĐIỀU KHIỂN NHANH',
    detailRoadmapHead: 'LỘ TRÌNH PHÁT TRIỂN',
    detailProgress: 'Tiến độ dự kiến',
    guideEyebrow: 'CẨM NANG & PHÍM TẮT',
    guideTitle: 'HƯỚNG DẪN CHƠI NHANH',
    guideTabDescent: '🏢 Thang Máy Số 04',
    guideTabB1: '🚪 Hành Lang Tầng B1',
    footerNote: 'Cổng game web 3D chạy trực tiếp trên trình duyệt (Three.js + Web Audio API).',
    footerDescent: 'Thang Máy Số 04',
    footerB1: 'Hành Lang Tầng B1',
    backToHub: 'Về Menu Game',
    btnControls: 'Phím tắt',
    btnReload: 'Tải lại',
    btnShareShort: 'Chia sẻ',
    btnOpenTab: 'Tab mới',
    btnFullscreen: 'Toàn màn hình',
    loadingGame: 'Đang khởi động engine 3D...',
    toastCopied: 'Đã sao chép link vào clipboard!',
    guides: {
      'lift-04': [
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
          desc: 'Làm phát sáng ký sinh trùng và dấu chìm trên Thẻ Cư Dân — cẩn thận sẽ kích động Kẻ Sợ Sáng!'
        },
        {
          icon: '⚡',
          key: 'Q',
          title: 'Xung Điện Cửa (Door EMP Shock)',
          desc: 'Vũ khí cứu thua khẩn cấp đẩy lùi & làm choáng quái vật đang lao tới hoặc đang cạy cửa thép.'
        },
        {
          icon: '☣',
          key: 'X',
          title: 'Bệnh Viện Khu C — Xả Khí Lọc O₂',
          desc: 'Bào tử độc rò rỉ khi mở cửa khiến O₂ tụt dần. Bấm [X] (-12% Điện) xả khí khẩn cấp — coi chừng kích động Kẻ Săn Âm Thanh!'
        },
        {
          icon: '🌡',
          key: 'T',
          title: 'Hầm Lò B3 — Camera Nhiệt FLIR',
          desc: 'Nhìn xuyên hơi nóng dày đặc: Người thật 36.8°C vàng ấm, Quái lạnh băng tím xanh 13.9°C hoặc sốt đỏ rực 44.6°C!'
        }
      ],
      'sector-b1': [
        {
          icon: '🚶',
          key: 'W A S D',
          title: 'Di Chuyển & Xoay Góc Nhìn 3D',
          desc: 'Dùng W A S D (Shift chạy nhanh), bấm vào màn hình xoay chuột FPS hoặc dùng Q-E / nút chạm Mobile để quan sát toàn cảnh hành lang.'
        },
        {
          icon: '✦',
          key: 'F',
          title: 'Đèn Pin UV Soi Dấu Vết Ẩn',
          desc: 'Bật [F] quét dọc tường bê tông bên trái & mặt sàn ẩm ướt để phát hiện chữ máu "ĐỪNG QUAY LẠI" và dấu chân phát quang!'
        },
        {
          icon: '🚪',
          key: 'B1-8 → B1-0',
          title: 'Luật Vòng Lặp 8 Hành Lang',
          desc: 'Hành lang bình thường → đi thẳng qua cửa thép cuối. Có bất kỳ dị thường nào → quay ngay về cửa Thang Máy #04 phía sau!'
        },
        {
          icon: '👁',
          key: '10 LOẠI',
          title: '10 Dị Thường Môi Trường Alpha',
          desc: 'Biển tầng B1-666 lộn ngược, đèn natri đỏ máu, Kẻ Đứng Cuối Hành Lang, CCTV đỏ tự xoay, bàn tay đập kính, rò rỉ bào tử xanh...'
        },
        {
          icon: '🔦',
          key: 'L',
          title: 'Đèn Pin Thường & Âm Thanh Cảnh Báo',
          desc: 'Lắng nghe tiếng gõ kính, đèn chớp tắt hoặc tắt đèn pin [L] để quan sát ánh sáng bất thường dọc đường hầm B1.'
        },
        {
          icon: '📖',
          key: 'H',
          title: 'Hồ Sơ Dị Thường (0 / 10)',
          desc: 'Bấm [H] xem danh sách 10 dị thường đã khám phá — tự động lưu kỷ lục thoát hiểm B1-0 đồng bộ lên cổng K Games.'
        }
      ]
    }
  },
  en: {
    brandSub: '3D WEB GAME PORTAL',
    navMenu: 'Game Menu',
    navStats: 'Progress',
    navChangelog: 'Changelog',
    navGuide: 'Guide',
    themeDark: '🌙 Dark',
    themeContrast: '◐ Contrast',
    toastThemeDark: 'Switched to Dark theme.',
    toastThemeContrast: 'High Contrast theme enabled.',
    searchPlaceholder: 'Search games...',
    menuEyebrow: 'BROWSER 3D GAME LIBRARY • FREE TO PLAY',
    menuTitle: 'GAME MENU',
    catAll: 'All (3)',
    catPlayable: 'Playable (2)',
    catHorror: 'Horror',
    catUpcoming: 'Coming Soon (1)',
    recentLabel: 'RECENTLY PLAYED:',
    recentResume: '▶ Resume Now',
    upcomingHead: 'UPCOMING PROJECTS',
    playNow: '▶ PLAY NOW',
    openTab: '↗ New Tab',
    detailsBtn: 'ℹ Details',
    roadmapBtn: '📋 Roadmap',
    quickModeLabel: 'QUICK MODES:',
    highlightLabel: 'HIGHLIGHTS:',
    comingSoonBtn: '🔒 IN DEVELOPMENT',
    noGamesFound: 'No games match your search filter.',
    statsEyebrow: 'LIVE SYNCED FROM BROWSER SAVE',
    statsTitle: 'PLAYER PROFILE',
    shareBtn: '🔗 Share Portal',
    shareGameBtn: '🔗 Copy Game Link',
    statProgressDescent: 'Lift No. 04 Collection Completion (Endings + Dossier + Medals + Tapes)',
    statEndings: 'ENDINGS UNLOCKED',
    statDossier: 'ENTITY DOSSIER',
    statRank: 'INSPECTION RANK',
    statEndless: 'ENDLESS HIGH SCORE',
    statMedals: 'MEDALS & TAPES',
    mapStatsHead: 'PER-MAP RECORDS — LIFT NO. 04',
    mapStatsHint: 'Individual best scores & clear rates for each sector',
    mapCleared: '✓ CLEARED',
    mapUnlockedLegacy: '✓ CONQUERED',
    mapNotCleared: 'NOT CLEARED',
    mapClearRate: 'CLEAR RATE',
    mapRunsUnit: 'runs',
    mapBestScore: 'BEST SCORE',
    mapBestRank: 'BEST RANK',
    mapBestFloor: 'DEEPEST FLOOR',
    mapPlayBtn: '▶ Play This Map',
    changelogEyebrow: 'RELEASE HISTORY & PLATFORM UPDATES',
    changelogTitle: 'CHANGELOG',
    clAll: 'All',
    clPlatform: 'K Games Portal',
    clGame: '3D Games',
    b1StatsTitle: '🚪 SUB-BASEMENT B1 (ALPHA v0.1 • 65%)',
    b1StatsSub: 'Live B1-8 → B1-0 loop progress synced from the Alpha build',
    b1Clears: 'B1-0 ESCAPES',
    b1BestTime: 'BEST TIME',
    b1Anoms: 'ANOMALIES LOGGED',
    b1Deepest: 'BEST SECTOR',
    b1PlayNow: '▶ Play Alpha B1',
    detailFeaturesHead: 'KEY FEATURES',
    detailControlsHead: 'QUICK CONTROLS',
    detailRoadmapHead: 'DEVELOPMENT ROADMAP',
    detailProgress: 'Estimated Progress',
    guideEyebrow: 'BRIEFING & CONTROLS',
    guideTitle: 'QUICK PLAY GUIDE',
    guideTabDescent: '🏢 Lift No. 04',
    guideTabB1: '🚪 Sub-Basement B1',
    footerNote: 'Browser-native 3D web game hub powered by Three.js & Web Audio API.',
    footerDescent: 'Lift No. 04',
    footerB1: 'Sub-Basement B1',
    backToHub: 'Back to Game Menu',
    btnControls: 'Controls',
    btnReload: 'Restart',
    btnShareShort: 'Share',
    btnOpenTab: 'New Tab',
    btnFullscreen: 'Fullscreen',
    loadingGame: 'Initializing 3D engine...',
    toastCopied: 'Link copied to clipboard!',
    guides: {
      'lift-04': [
        {
          icon: '◈',
          key: 'G',
          title: 'Live 3D Cabin Mirror',
          desc: 'Mounted upper-right — exposes Mirror Mimics (missing reflection / red grin) and Shadow Puppets.'
        },
        {
          icon: '▣',
          key: 'C',
          title: 'Rear Night-Vision CCTV (CAM-REAR)',
          desc: 'Views behind visitors from down the hall — the ONLY way to catch The Back-Face (ENT-17)!'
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
          icon: '☣',
          key: 'X',
          title: 'Hospital Ward C — Bio-Vent Purge',
          desc: 'Toxic spores drain O₂ while doors stay open. Press [X] (-12% Power) to purge cabin air — careful around Sound Hunters!'
        },
        {
          icon: '🌡',
          key: 'T',
          title: 'Reactor B3 — FLIR Thermal Visor',
          desc: 'Pierces thick reactor steam: Real humans glow 36.8°C amber, anomalies read ice-cold 13.9°C violet or 44.6°C crimson!'
        }
      ],
      'sector-b1': [
        {
          icon: '🚶',
          key: 'W A S D',
          title: '3D Movement & Camera Look',
          desc: 'Use W A S D (Shift to sprint), click for FPS mouse look, or drag / use Q-E / Mobile touch pad to scan the hallway.'
        },
        {
          icon: '✦',
          key: 'F',
          title: 'UV Lamp for Hidden Clues',
          desc: 'Toggle [F] and sweep the left concrete wall & wet floor to reveal bioluminescent graffiti and glowing footprints!'
        },
        {
          icon: '🚪',
          key: 'B1-8 → B1-0',
          title: '8-Corridor Loop Rules',
          desc: 'Clean corridor → walk through the far bulkhead door. Spot ANY anomaly → immediately turn back to Lift #04 behind you!'
        },
        {
          icon: '👁',
          key: '10 TYPES',
          title: '10 Alpha Environmental Anomalies',
          desc: 'Upside-down B1-666 sign, crimson floodlights, Hallway Watcher, stalking red CCTV, window hands, bio-spore pipe leak & more.'
        },
        {
          icon: '🔦',
          key: 'L',
          title: 'Flashlight & Audio Cues',
          desc: 'Listen for hollow glass knocks, strobe zaps, or toggle Flashlight [L] to spot subtle lighting anomalies in the tunnel.'
        },
        {
          icon: '📖',
          key: 'H',
          title: 'Anomaly Dossier (0 / 10)',
          desc: 'Press [H] anytime to inspect discovered anomalies — escape records sync live with K Games Player Profile.'
        }
      ]
    }
  }
};

let lang = 'vi';
let theme = 'dark';
let activeCat = 'all';
let activeChangelogScope = 'all';
let activeGuide = 'lift-04';
let searchQuery = '';
let currentGame = null;
let currentLaunchUrl = './play.html';
let playerOpen = false;
let detailOpenGame = null;
let sessionSeconds = 0;
let sessionInterval = null;

try {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'high-contrast' || savedTheme === 'dark') {
    theme = savedTheme;
  }
} catch {
  // ignore
}

function readJsonStorage(key, fallback = {}) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return fallback;
}

const initSave = readJsonStorage(DESCENT_SAVE_KEY, {});
if (initSave.lang === 'en' || initSave.lang === 'vi') {
  lang = initSave.lang;
}

// DOM References
const playableGroup = document.getElementById('playable-group');
const playableGrid = document.getElementById('playable-grid');
const upcomingGroup = document.getElementById('upcoming-group');
const upcomingGrid = document.getElementById('upcoming-grid');
const gamesEmpty = document.getElementById('games-empty');
const recentBar = document.getElementById('recent-bar');
const recentTitle = document.getElementById('recent-title');
const recentResumeBtn = document.getElementById('recent-resume-btn');
const statsStrip = document.getElementById('stats-strip');
const mapStatsGrid = document.getElementById('map-stats-grid');
const b1StatsCard = document.getElementById('b1-stats-card');
const changelogList = document.getElementById('changelog-list');
const progressLabel = document.getElementById('profile-progress-label');
const progressPct = document.getElementById('profile-progress-pct');
const progressFill = document.getElementById('profile-progress-fill');
const toolkitGrid = document.getElementById('toolkit-grid');
const searchInput = document.getElementById('game-search');
const themeBtn = document.getElementById('portal-theme-btn');
const langBtn = document.getElementById('portal-lang-btn');
const toastEl = document.getElementById('portal-toast');

const detailModal = document.getElementById('detail-modal');
const detailBackdrop = document.getElementById('detail-backdrop');
const detailCloseBtn = document.getElementById('detail-close-btn');
const detailCover = document.getElementById('detail-cover');
const detailBadges = document.getElementById('detail-badges');
const detailTitle = document.getElementById('detail-title');
const detailSub = document.getElementById('detail-sub');
const detailDesc = document.getElementById('detail-desc');
const detailSectionBox = document.getElementById('detail-section-box');
const detailControlsBox = document.getElementById('detail-controls-box');
const detailActions = document.getElementById('detail-actions');

const arcadeStage = document.getElementById('arcade-stage');
const arcadeTitle = document.getElementById('arcade-game-title');
const arcadeTimer = document.getElementById('arcade-timer');
const arcadeSwitcher = document.getElementById('arcade-game-switch');
const arcadeDrawer = document.getElementById('arcade-controls-drawer');
const arcadeDirectLink = document.getElementById('arcade-direct-link');
const arcadeLoader = document.getElementById('arcade-loader');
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

// ==================== RECENTLY PLAYED BAR ====================
function saveRecentPlay(gameObj, overrideUrl, displayLabel) {
  try {
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify({
        gameId: gameObj.id,
        overrideUrl: overrideUrl || '',
        displayLabel: displayLabel || '',
        ts: Date.now()
      })
    );
  } catch {
    // ignore
  }
  renderRecentBar();
}

function renderRecentBar() {
  const rec = readJsonStorage(RECENT_KEY, null);
  if (!rec || !rec.gameId) {
    recentBar.classList.add('hidden');
    return;
  }
  const g = GAMES_CATALOG.find(
    (x) => x.playable && (x.id === rec.gameId || (Array.isArray(x.aliases) && x.aliases.includes(rec.gameId)))
  );
  if (!g) {
    recentBar.classList.add('hidden');
    return;
  }
  const label = rec.gameId === g.id && rec.displayLabel ? rec.displayLabel : pick(g.title);
  recentTitle.textContent = label;
  recentBar.classList.remove('hidden');
  recentResumeBtn.onclick = () => openArcadePlayer(g, rec.overrideUrl, label);
}

// ==================== LIVE SYNCED STATS ====================
function renderSyncedStats() {
  const save = readJsonStorage(DESCENT_SAVE_KEY, {});
  const endings = (save.endings || []).filter((e) => ['true', 'survivor', 'cold', 'secret', 'bad'].includes(e)).length;
  const dossierCount = Object.keys(save.dossier || {}).length;
  const medalsCount = (save.medals || []).length;
  const logsCount = (save.loreLogs || []).length;
  const totalCollected = endings + dossierCount + medalsCount + logsCount;
  const totalPossible = 5 + 20 + 11 + 6;
  const pct = Math.min(100, Math.round((totalCollected / totalPossible) * 100));
  const fillColor = 'var(--red)';
  progressLabel.textContent = t('statProgressDescent');
  const cards = [
    { label: t('statEndings'), val: `${endings} / 5`, cls: '' },
    { label: t('statDossier'), val: `${dossierCount} / 20`, cls: '' },
    { label: t('statRank'), val: save.bestInspectionRank || '-', cls: 'accent-amber' },
    { label: t('statEndless'), val: String(save.bestEndlessScore || 0), cls: '' },
    { label: t('statMedals'), val: `${medalsCount}/11 • ${logsCount}/6`, cls: 'accent-green' }
  ];

  progressPct.textContent = `${pct}%`;
  progressFill.style.width = `${pct}%`;
  progressFill.style.background = `linear-gradient(90deg, ${fillColor}, var(--cyan))`;

  statsStrip.innerHTML = cards
    .map(
      (c) => `
      <div class="p-stat-card">
        <span class="p-stat-label">${c.label}</span>
        <strong class="p-stat-val ${c.cls}">${c.val}</strong>
      </div>`
    )
    .join('');

  renderMapStats(save);
  renderB1AlphaStats();
}

function formatSecShort(sec) {
  if (!Number.isFinite(Number(sec)) || Number(sec) <= 0) return '--:--';
  const s = Math.floor(Number(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function renderB1AlphaStats() {
  if (!b1StatsCard) return;
  const b1 = readJsonStorage(B1_SAVE_KEY, {});
  const clears = Number(b1.clears) || 0;
  const discovered = Array.isArray(b1.discovered) ? b1.discovered.length : 0;
  const bestLoop = Number.isFinite(Number(b1.bestLoopReached)) ? `B1-${b1.bestLoopReached}` : 'B1-8';
  const bestTime = formatSecShort(b1.bestTimeSec);
  const b1Game = GAMES_CATALOG.find((g) => g.id === 'sector-b1');

  b1StatsCard.innerHTML = `
    <div class="b1-stats-left">
      <div class="b1-stats-title">${t('b1StatsTitle')}</div>
      <div class="b1-stats-sub">${t('b1StatsSub')}</div>
    </div>
    <div class="b1-stats-metrics">
      <div class="b1-m"><span>${t('b1Clears')}</span><strong class="accent-green">${clears}</strong></div>
      <div class="b1-m"><span>${t('b1BestTime')}</span><strong>${bestTime}</strong></div>
      <div class="b1-m"><span>${t('b1Anoms')}</span><strong class="accent-amber">${discovered} / 10</strong></div>
      <div class="b1-m"><span>${t('b1Deepest')}</span><strong>${bestLoop}</strong></div>
    </div>
    <button class="b1-play-btn" type="button">${t('b1PlayNow')}</button>
  `;
  b1StatsCard.querySelector('.b1-play-btn').addEventListener('click', () => {
    if (b1Game) openArcadePlayer(b1Game);
  });
}

// ==================== v2.0 PER-MAP RECORDS & CLEAR RATES ====================
function renderMapStats(save) {
  if (!mapStatsGrid) return;
  const mapStats = save.mapStats && typeof save.mapStats === 'object' ? save.mapStats : {};
  const medals = Array.isArray(save.medals) ? save.medals : [];
  const endings = Array.isArray(save.endings) ? save.endings : [];
  const liftGame = GAMES_CATALOG.find((g) => g.id === 'lift-04');

  mapStatsGrid.innerHTML = '';
  LIFT_MAPS.forEach((m) => {
    const raw = mapStats[m.id] || {};
    const runs = Number(raw.runs) || 0;
    const clears = Number(raw.clears) || 0;
    const bestScore = Number(raw.bestScore) || 0;
    const bestRank = raw.bestRank || '-';
    const bestFloor = runs > 0 && Number.isFinite(Number(raw.bestFloor)) ? `F${raw.bestFloor}` : '-';
    const clearRate = runs > 0 ? Math.round((clears / runs) * 100) : 0;

    const legacyCleared =
      (m.clearMedal && medals.includes(m.clearMedal)) ||
      (m.id === 'tower' && endings.some((e) => ['true', 'survivor', 'cold', 'secret'].includes(e)));
    const isCleared = clears > 0 || legacyCleared;
    const statusLabel =
      clears > 0 ? t('mapCleared') : legacyCleared ? t('mapUnlockedLegacy') : t('mapNotCleared');

    const card = document.createElement('article');
    card.className = `map-stat-card ${isCleared ? 'is-cleared' : ''}`;
    card.style.setProperty('--map-accent', m.accent);
    card.innerHTML = `
      <div class="map-stat-top">
        <div class="map-stat-title-wrap">
          <span class="map-stat-icon" aria-hidden="true">${m.icon}</span>
          <div>
            <h4 class="map-stat-name">${pick(m.name)}</h4>
            <div class="map-stat-mech">${pick(m.mechanic)}</div>
          </div>
        </div>
        <span class="map-mult-pill">${m.mult}</span>
      </div>

      <div class="map-status-row">
        <span class="map-status-badge ${isCleared ? 'cleared' : ''}">${statusLabel}</span>
        <span class="map-rate-text">${t('mapClearRate')}: <strong>${clearRate}%</strong> <em>(${clears}/${runs} ${t('mapRunsUnit')})</em></span>
      </div>

      <div class="progress-track map-rate-track">
        <div class="progress-fill" style="width:${runs > 0 ? clearRate : isCleared ? 100 : 0}%; background:${m.accent}"></div>
      </div>

      <div class="map-metrics-grid">
        <div class="map-metric">
          <span>${t('mapBestScore')}</span>
          <strong>${bestScore.toLocaleString()}</strong>
        </div>
        <div class="map-metric">
          <span>${t('mapBestRank')}</span>
          <strong class="accent-amber">${bestRank}</strong>
        </div>
        <div class="map-metric">
          <span>${t('mapBestFloor')}</span>
          <strong>${bestFloor}</strong>
        </div>
      </div>

      <button class="map-play-btn" type="button">${t('mapPlayBtn')}</button>
    `;

    card.querySelector('.map-play-btn').addEventListener('click', () => {
      if (liftGame) {
        openArcadePlayer(liftGame, m.url, `${pick(liftGame.title)} — ${pick(m.name)}`);
      }
    });
    mapStatsGrid.appendChild(card);
  });
}

// ==================== v2.0 PLATFORM & GAME CHANGELOG ====================
function renderChangelog() {
  if (!changelogList) return;
  const items = CHANGELOG_ENTRIES.filter(
    (entry) => activeChangelogScope === 'all' || entry.scope === activeChangelogScope
  );
  changelogList.innerHTML = items
    .map((entry) => {
      const bullets = (pick(entry.highlights) || []).map((b) => `<li>${b}</li>`).join('');
      return `
        <article class="changelog-card">
          <div class="cl-head">
            <div class="cl-meta">
              <span class="cl-ver tone-${entry.tone}">${entry.version}</span>
              <span class="cl-scope-badge">${pick(entry.badge)}</span>
            </div>
            <time class="cl-date" datetime="${entry.date}">${entry.date}</time>
          </div>
          <h3 class="cl-title">${pick(entry.title)}</h3>
          <ul class="cl-bullets">${bullets}</ul>
        </article>
      `;
    })
    .join('');
}

// ==================== v2.0 DARK / HIGH-CONTRAST THEME ====================
function applyTheme(nextTheme, announce = false) {
  theme = nextTheme === 'high-contrast' ? 'high-contrast' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
  if (themeBtn) {
    const isHC = theme === 'high-contrast';
    themeBtn.textContent = isHC ? t('themeContrast') : t('themeDark');
    themeBtn.setAttribute('aria-pressed', String(isHC));
    themeBtn.classList.toggle('is-contrast', isHC);
  }
  if (announce) {
    showPortalToast(theme === 'high-contrast' ? t('toastThemeContrast') : t('toastThemeDark'));
  }
}

// ==================== TOOLKIT / QUICK GUIDE ====================
function renderToolkit() {
  const list = PORTAL_STRINGS[lang].guides[activeGuide] || PORTAL_STRINGS[lang].guides['lift-04'];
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

function buildLaunchSrc(gameObj, overrideUrl) {
  const url = overrideUrl || gameObj.launchUrl;
  if (gameObj.appendLang === false) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}lang=${lang}`;
}

function renderArcadeControls(gameObj) {
  const list = gameObj?.controls?.[lang] || gameObj?.controls?.vi || [];
  arcadeDrawer.innerHTML = list
    .map(([k, desc]) => `<span><kbd>${k}</kbd> <em>${desc}</em></span>`)
    .join('');
}

function populateArcadeSwitcher() {
  if (!arcadeSwitcher) return;
  const options = [];
  GAMES_CATALOG.filter((g) => g.playable).forEach((g) => {
    options.push({
      val: `${g.id}::`,
      label: pick(g.title)
    });
    if (Array.isArray(g.quickModes)) {
      g.quickModes.forEach((m) => {
        options.push({
          val: `${g.id}::${m.url}`,
          label: `↳ ${pick(m.label)}`
        });
      });
    }
  });
  arcadeSwitcher.innerHTML = options.map((o) => `<option value="${o.val}">${o.label}</option>`).join('');
}

// ==================== GAME DETAIL & ROADMAP MODAL ====================
function openDetailModal(g) {
  detailOpenGame = g;
  detailCover.style.backgroundImage = `url('${g.cover}')`;
  detailBadges.innerHTML = `
    <span class="card-badge badge-${g.badgeTone}">${pick(g.badge)}</span>
    ${g.version ? `<span class="meta-pill">${g.version}</span>` : ''}
    ${g.engine ? `<span class="meta-pill">${g.engine}</span>` : ''}
  `;
  detailTitle.textContent = pick(g.title);
  detailSub.textContent = pick(g.subtitle);
  detailDesc.textContent = pick(g.desc);

  if (g.playable && g.features) {
    const items = (pick(g.features) || []).map((f) => `<li>${f}</li>`).join('');
    detailSectionBox.innerHTML = `
      <h3 class="detail-box-head">${t('detailFeaturesHead')}</h3>
      <ul class="detail-list">${items}</ul>
    `;
  } else if (g.roadmap) {
    const items = (pick(g.roadmap.milestones) || []).map((m) => `<li>${m}</li>`).join('');
    detailSectionBox.innerHTML = `
      <div class="roadmap-head">
        <h3 class="detail-box-head">${t('detailRoadmapHead')}</h3>
        <span class="roadmap-pct">${t('detailProgress')}: ${g.roadmap.progress}%</span>
      </div>
      <div class="progress-track roadmap-track">
        <div class="progress-fill" style="width:${g.roadmap.progress}%; background:${g.accent}"></div>
      </div>
      <ul class="detail-list">${items}</ul>
    `;
  } else {
    detailSectionBox.innerHTML = '';
  }

  if (g.playable && g.controls) {
    const list = g.controls[lang] || g.controls.vi || [];
    detailControlsBox.classList.remove('hidden');
    detailControlsBox.innerHTML = `
      <h3 class="detail-box-head">${t('detailControlsHead')}</h3>
      <div class="detail-controls-grid">
        ${list.map(([k, d]) => `<div><kbd>${k}</kbd> <span>${d}</span></div>`).join('')}
      </div>
    `;
  } else {
    detailControlsBox.classList.add('hidden');
    detailControlsBox.innerHTML = '';
  }

  if (g.playable) {
    const directHref = buildLaunchSrc(g);
    detailActions.innerHTML = `
      <button id="detail-play-btn" class="p-btn p-btn-play" style="--card-accent:${g.accent}">${t('playNow')}</button>
      <a href="${directHref}" target="_blank" rel="noopener" class="p-btn p-btn-ghost">${t('openTab')}</a>
      <button id="detail-share-btn" class="p-btn p-btn-ghost">${t('shareGameBtn')}</button>
    `;
    detailActions.querySelector('#detail-play-btn').addEventListener('click', () => {
      closeDetailModal();
      openArcadePlayer(g);
    });
    detailActions.querySelector('#detail-share-btn').addEventListener('click', () => copyShareLink(g.id));
  } else {
    detailActions.innerHTML = `<span class="upcoming-lock">${t('comingSoonBtn')}</span>`;
  }

  detailModal.classList.remove('hidden');
  detailModal.setAttribute('aria-hidden', 'false');
}

function closeDetailModal() {
  detailOpenGame = null;
  detailModal.classList.add('hidden');
  detailModal.setAttribute('aria-hidden', 'true');
}

// ==================== GAME MENU RENDERER ====================
function attachCardSpotlight(cardEl) {
  cardEl.addEventListener('mousemove', (e) => {
    const rect = cardEl.getBoundingClientRect();
    cardEl.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    cardEl.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });
}

function renderGamesMenu() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = GAMES_CATALOG.filter((g) => {
    const catOk = activeCat === 'all' || g.category.includes(activeCat);
    if (!catOk) return false;
    if (!q) return true;
    const hay = `${g.title.vi} ${g.title.en} ${g.subtitle.vi} ${g.subtitle.en} ${g.desc.vi} ${g.desc.en} ${g.tags.vi.join(' ')} ${g.tags.en.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  playableGrid.innerHTML = '';
  upcomingGrid.innerHTML = '';
  gamesEmpty.classList.toggle('hidden', filtered.length > 0);

  const playableGames = filtered.filter((g) => g.playable);
  const upcomingGames = filtered.filter((g) => !g.playable);

  playableGroup.classList.toggle('hidden', playableGames.length === 0);
  playableGrid.classList.toggle('single-col', playableGames.length === 1);

  playableGames.forEach((g) => {
    const card = document.createElement('article');
    card.className = 'flagship-card';
    card.style.setProperty('--card-accent', g.accent);

    const tagsHtml = (g.tags[lang] || []).map((tg) => `<span class="card-tag">${tg}</span>`).join('');
    const directHref = buildLaunchSrc(g);

    let subRowHtml = '';
    if (Array.isArray(g.quickModes) && g.quickModes.length > 0) {
      const chips = g.quickModes
        .map((m, idx) => `<button class="mode-chip" data-mode-idx="${idx}">${m.icon} ${pick(m.label)}</button>`)
        .join('');
      subRowHtml = `
        <div class="card-subbar">
          <span class="subbar-label">${t('quickModeLabel')}</span>
          <div class="subbar-items">${chips}</div>
        </div>
      `;
    } else if (g.highlights) {
      const pills = (pick(g.highlights) || [])
        .map((h) => `<span class="feature-pill">${h}</span>`)
        .join('');
      subRowHtml = `
        <div class="card-subbar">
          <span class="subbar-label">${t('highlightLabel')}</span>
          <div class="subbar-items">${pills}</div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="flagship-thumb" style="background-image:url('${g.cover}')">
        <span class="card-badge badge-${g.badgeTone}">${pick(g.badge)}</span>
        <span class="version-chip">${g.version || ''}</span>
        <div class="thumb-play-circle" aria-label="Play">▶</div>
      </div>
      <div class="flagship-body">
        <h2 class="flagship-title">${pick(g.title)}</h2>
        <div class="flagship-sub">${pick(g.subtitle)}</div>
        <p class="flagship-desc">${pick(g.desc)}</p>
        <div class="card-tags">${tagsHtml}</div>
        ${subRowHtml}
        <div class="flagship-actions">
          <button class="p-btn p-btn-play" data-play-main="1">${t('playNow')}</button>
          <button class="p-btn p-btn-ghost" data-open-detail="1">${t('detailsBtn')}</button>
          <a href="${directHref}" target="_blank" rel="noopener" class="p-btn p-btn-ghost">${t('openTab')}</a>
        </div>
      </div>
    `;

    attachCardSpotlight(card);
    card.querySelector('.flagship-thumb').addEventListener('click', () => openArcadePlayer(g));
    card.querySelector('[data-play-main]').addEventListener('click', () => openArcadePlayer(g));
    card.querySelector('[data-open-detail]').addEventListener('click', () => openDetailModal(g));
    card.querySelectorAll('.mode-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = g.quickModes[Number(btn.getAttribute('data-mode-idx'))];
        openArcadePlayer(g, m.url, `${pick(g.title)} — ${pick(m.label)}`);
      });
    });

    playableGrid.appendChild(card);
  });

  upcomingGroup.classList.toggle('hidden', upcomingGames.length === 0);
  upcomingGames.forEach((g) => {
    const card = document.createElement('article');
    card.className = 'upcoming-card';
    card.style.setProperty('--card-accent', g.accent);
    const tagsHtml = (g.tags[lang] || []).map((tg) => `<span class="card-tag">${tg}</span>`).join('');

    card.innerHTML = `
      <div class="upcoming-thumb" style="background-image:url('${g.cover}')">
        <span class="card-badge badge-${g.badgeTone}">${pick(g.badge)}</span>
      </div>
      <div class="upcoming-body">
        <h3 class="upcoming-title">${pick(g.title)}</h3>
        <div class="upcoming-sub">${pick(g.subtitle)}</div>
        <p class="upcoming-desc">${pick(g.desc)}</p>
        <div class="upcoming-foot">
          <div class="card-tags">${tagsHtml}</div>
          <button class="roadmap-chip" data-open-detail="1">${t('roadmapBtn')}</button>
        </div>
      </div>
    `;
    card.addEventListener('click', () => openDetailModal(g));
    upcomingGrid.appendChild(card);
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
  applyTheme(theme, false);
  populateArcadeSwitcher();
  renderRecentBar();
  renderGamesMenu();
  renderToolkit();
  renderSyncedStats();
  renderChangelog();
  if (detailOpenGame) openDetailModal(detailOpenGame);
  if (playerOpen && currentGame) {
    renderArcadeControls(currentGame);
  }
}

// ==================== EMBEDDED ARCADE PLAYER ====================
function startSessionTimer() {
  clearInterval(sessionInterval);
  sessionSeconds = 0;
  arcadeTimer.textContent = '00:00';
  sessionInterval = setInterval(() => {
    sessionSeconds += 1;
    const m = String(Math.floor(sessionSeconds / 60)).padStart(2, '0');
    const s = String(sessionSeconds % 60).padStart(2, '0');
    arcadeTimer.textContent = `${m}:${s}`;
  }, 1000);
}

function stopSessionTimer() {
  clearInterval(sessionInterval);
  sessionInterval = null;
}

function openArcadePlayer(gameObj, overrideUrl = '', overrideTitle = '') {
  currentGame = gameObj;
  currentLaunchUrl = buildLaunchSrc(gameObj, overrideUrl);
  const titleText = overrideTitle || pick(gameObj.title);
  arcadeTitle.textContent = titleText;
  if (arcadeDirectLink) arcadeDirectLink.href = currentLaunchUrl;
  if (arcadeSwitcher) {
    arcadeSwitcher.value = `${gameObj.id}::${overrideUrl || ''}`;
  }
  renderArcadeControls(gameObj);
  arcadeDrawer.classList.add('hidden');
  saveRecentPlay(gameObj, overrideUrl, titleText);

  arcadeStage.classList.remove('hidden');
  arcadeStage.setAttribute('aria-hidden', 'false');
  document.body.classList.add('player-open');
  playerOpen = true;
  startSessionTimer();

  arcadeLoader.classList.remove('hidden');
  gameIframe.title = titleText;
  gameIframe.src = currentLaunchUrl;
  gameIframe.onload = () => {
    arcadeLoader.classList.add('hidden');
    try {
      gameIframe.focus();
      gameIframe.contentWindow?.focus();
    } catch {
      // ignore focus restrictions
    }
  };
}

function closeArcadePlayer() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  stopSessionTimer();
  arcadeStage.classList.add('hidden');
  arcadeStage.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('player-open');
  playerOpen = false;
  currentGame = null;
  arcadeLoader.classList.add('hidden');
  gameIframe.src = 'about:blank';
  renderSyncedStats();
}

async function copyShareLink(forcedGameId = '') {
  const baseUrl = window.location.href.split('#')[0].split('?')[0];
  const gid = forcedGameId || (playerOpen && currentGame?.id ? currentGame.id : '');
  const url = gid ? `${baseUrl}?game=${encodeURIComponent(gid)}` : baseUrl;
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
    const save = readJsonStorage(DESCENT_SAVE_KEY, {});
    save.lang = lang;
    localStorage.setItem(DESCENT_SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore
  }
  applyPortalLocalization();
});

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    applyTheme(theme === 'high-contrast' ? 'dark' : 'high-contrast', true);
  });
}

document.querySelectorAll('#filter-bar .filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCat = btn.getAttribute('data-cat');
    document.querySelectorAll('#filter-bar .filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
    renderGamesMenu();
  });
});

document.querySelectorAll('#changelog-filter-bar .filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeChangelogScope = btn.getAttribute('data-cl-scope');
    document.querySelectorAll('#changelog-filter-bar .filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
    renderChangelog();
  });
});

document.querySelectorAll('#guide-tabs .filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeGuide = btn.getAttribute('data-guide');
    document.querySelectorAll('#guide-tabs .filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
    renderToolkit();
  });
});

searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderGamesMenu();
});

detailBackdrop.addEventListener('click', closeDetailModal);
detailCloseBtn.addEventListener('click', closeDetailModal);

document.getElementById('share-portal-btn').addEventListener('click', () => copyShareLink());
document.getElementById('arcade-share-btn').addEventListener('click', () => copyShareLink());
document.getElementById('arcade-back-btn').addEventListener('click', closeArcadePlayer);

arcadeSwitcher.addEventListener('change', (e) => {
  const [gid, modeUrl] = e.target.value.split('::');
  const g = GAMES_CATALOG.find((x) => x.id === gid && x.playable);
  if (!g) return;
  let label = pick(g.title);
  if (modeUrl && Array.isArray(g.quickModes)) {
    const m = g.quickModes.find((qm) => qm.url === modeUrl);
    if (m) label = `${pick(g.title)} — ${pick(m.label)}`;
  }
  openArcadePlayer(g, modeUrl || '', label);
});

document.getElementById('arcade-controls-btn').addEventListener('click', () => {
  arcadeDrawer.classList.toggle('hidden');
});

document.getElementById('arcade-reload-btn').addEventListener('click', () => {
  arcadeLoader.classList.remove('hidden');
  gameIframe.src = currentLaunchUrl;
});

document.getElementById('arcade-fs-btn').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    arcadeStage.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && detailOpenGame) {
    closeDetailModal();
    return;
  }
  if (!playerOpen && !detailOpenGame && e.key === '/' && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
    return;
  }
  if (playerOpen && e.code === 'Space') {
    e.preventDefault();
  }
});

window.addEventListener('focus', renderSyncedStats);
window.addEventListener('storage', (e) => {
  if (e.key === DESCENT_SAVE_KEY || e.key === B1_SAVE_KEY) renderSyncedStats();
  if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'high-contrast')) {
    applyTheme(e.newValue, false);
  }
});

// Support ?q=<query> SEO SearchAction parameter
try {
  const qParam = new URLSearchParams(window.location.search).get('q');
  if (qParam) {
    searchQuery = qParam;
    if (searchInput) searchInput.value = qParam;
  }
} catch {
  // ignore
}

// Initial render
applyPortalLocalization();

// Deep-link auto-launch support (?game=lift-04 or ?game=the-last-descent or mode IDs)
try {
  const deepGameId = new URLSearchParams(window.location.search).get('game');
  if (deepGameId) {
    let launched = false;
    for (const g of GAMES_CATALOG) {
      if (!g.playable) continue;
      if (g.id === deepGameId) {
        openArcadePlayer(g);
        launched = true;
        break;
      }
      if (Array.isArray(g.quickModes)) {
        const mode = g.quickModes.find((m) => m.id === deepGameId);
        if (mode) {
          openArcadePlayer(g, mode.url, `${pick(g.title)} — ${pick(mode.label)}`);
          launched = true;
          break;
        }
      }
      if (!launched && Array.isArray(g.aliases) && g.aliases.includes(deepGameId)) {
        openArcadePlayer(g);
        launched = true;
        break;
      }
    }
  }
} catch {
  // ignore malformed URL params
}
