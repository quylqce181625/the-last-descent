import { GAMES_CATALOG } from './data/gamesCatalog.js';

const SAVE_KEY = 'chuyen_thang_cuoi_save_v1';

const PORTAL_STRINGS = {
  vi: {
    brandSub: 'CỔNG GAME WEB 3D',
    navMenu: 'Menu Game',
    navStats: 'Thành tích',
    navGuide: 'Hướng dẫn',
    searchPlaceholder: 'Tìm game...',
    menuEyebrow: 'THƯ VIỆN GAME 3D TRÌNH DUYỆT • MIỄN PHÍ',
    menuTitle: 'MENU GAME',
    catAll: 'Tất cả (4)',
    catPlayable: 'Chơi ngay (2)',
    catHorror: 'Kinh dị 3D',
    catAction: 'Hành động 3D',
    catUpcoming: 'Sắp ra mắt (2)',
    upcomingHead: 'DỰ ÁN SẮP RA MẮT',
    playNow: '▶ CHƠI NGAY',
    openTab: '↗ Tab mới',
    quickModeLabel: 'VÀO NHANH:',
    highlightLabel: 'ĐIỂM NỔI BẬT:',
    comingSoonBtn: '🔒 ĐANG PHÁT TRIỂN',
    noGamesFound: 'Không tìm thấy game phù hợp với từ khóa của bạn.',
    statsEyebrow: 'ĐỒNG BỘ TỰ ĐỘNG TỪ TRÌNH DUYỆT',
    statsTitle: 'HỒ SƠ THÀNH TÍCH — CHUYẾN THANG CUỐI',
    shareBtn: '🔗 SAO CHÉP LINK CHIA SẺ',
    statEndings: 'KẾT THÚC ĐÃ MỞ',
    statDossier: 'HỒ SƠ THỰC THỂ',
    statRank: 'HẠNG KIỂM DUYỆT',
    statEndless: 'KỶ LỤC VÔ TẬN',
    statMedals: 'DANH HIỆU & BĂNG GHI',
    guideEyebrow: 'CẨM NANG & PHÍM TẮT',
    guideTitle: 'HƯỚNG DẪN CHƠI NHANH',
    guideTabDescent: '🏢 Chuyến Thang Cuối',
    guideTabShinobi: '⚔ Shinobi Wuthering 3D',
    footerNote: 'Cổng game web 3D chạy trực tiếp trên trình duyệt (Three.js + Web Audio API).',
    footerDescent: 'Chuyến Thang Cuối',
    footerShinobi: 'Shinobi Wuthering 3D',
    backToHub: 'Về Menu Game',
    btnControls: 'Phím tắt',
    btnReload: 'Tải lại',
    btnShareShort: 'Chia sẻ',
    btnOpenTab: 'Tab mới',
    btnFullscreen: 'Toàn màn hình',
    toastCopied: 'Đã sao chép link chơi game vào clipboard!',
    guides: {
      'the-last-descent': [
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
          icon: '💓',
          key: '1 - 4',
          title: 'Thẩm Vấn, Sóng ECG & Gọi Phòng',
          desc: 'Trong Chế Độ Kiểm Duyệt (không đếm giờ): hỏi tên/mật khẩu, đo sóng tim ECG và gọi về căn hộ [4].'
        },
        {
          icon: '🛡️',
          key: 'CREW',
          title: 'Kỹ Năng Đồng Hành Người Sống Sót',
          desc: 'Cứu Bảo vệ (chặn 1 đòn tử thần), Kỹ sư (sửa điện x2), Y tá (giữ tinh thần) & Phóng viên (mách manh mối)!'
        }
      ],
      'shinobi-wuthering-3d': [
        {
          icon: '⚔',
          key: 'LMB / J',
          title: 'Combo Đánh Thường & Trọng Kích Forte',
          desc: 'Chuỗi đòn liên hoàn mượt mà; giữ chuột trái / phím J khi đầy thanh Forte để tung đòn Trọng Kích phá giáp.'
        },
        {
          icon: '✨',
          key: 'RMB / SHIFT',
          title: 'Lướt Né Hoàn Hảo & Đàn Đao Vòng Vàng',
          desc: 'Lướt né đúng khoảnh khắc hoặc tung đòn khi vòng vàng xuất hiện để kích hoạt Parry phản công chí mạng!'
        },
        {
          icon: '⚡',
          key: 'Q / E / R',
          title: 'Bộ 3 Kỹ Năng Nhẫn Giả & Tuyệt Kỹ Vũ Khí',
          desc: 'Q thi triển Kỹ năng Nhân vật, E dùng Kỹ năng Vũ khí, R bùng nổ Tuyệt kỹ Vũ khí (KN3) dọn chiến trường.'
        },
        {
          icon: '🔥',
          key: 'G',
          title: 'Mở Hòm Tiếp Tế, Rèn Vũ Khí +5 & Rút Quân',
          desc: 'Thu thập trang bị từ Hòm Vàng, cường hóa vũ khí lên +5 và tương tác điểm Rút Quân sau khi diệt Boss.'
        },
        {
          icon: '🎥',
          key: 'C / V',
          title: 'Camera 3D Wuthering & Khóa Góc Nhìn',
          desc: 'Đổi chế độ Camera góc nhìn thứ 3 mượt mà, xoay chuột 360° linh hoạt trong mọi chương chiến dịch.'
        },
        {
          icon: '🏯',
          key: 'TAB',
          title: '6 Nhẫn Giả, 7 Chương & Phòng Tập Dojo',
          desc: 'Tự do chuyển đổi giữa 6 Nhẫn Giả khác biệt lối đánh, tùy biến Build và thử nghiệm combo tại Dojo!'
        }
      ]
    }
  },
  en: {
    brandSub: '3D WEB GAME PORTAL',
    navMenu: 'Game Menu',
    navStats: 'Progress',
    navGuide: 'Guide',
    searchPlaceholder: 'Search games...',
    menuEyebrow: 'BROWSER 3D GAME LIBRARY • FREE TO PLAY',
    menuTitle: 'GAME MENU',
    catAll: 'All (4)',
    catPlayable: 'Playable (2)',
    catHorror: '3D Horror',
    catAction: '3D Action',
    catUpcoming: 'Coming Soon (2)',
    upcomingHead: 'UPCOMING PROJECTS',
    playNow: '▶ PLAY NOW',
    openTab: '↗ New Tab',
    quickModeLabel: 'QUICK MODES:',
    highlightLabel: 'HIGHLIGHTS:',
    comingSoonBtn: '🔒 IN DEVELOPMENT',
    noGamesFound: 'No games match your search filter.',
    statsEyebrow: 'LIVE SYNCED FROM BROWSER SAVE',
    statsTitle: 'OPERATOR PROFILE — THE LAST DESCENT',
    shareBtn: '🔗 COPY SHARE LINK',
    statEndings: 'ENDINGS UNLOCKED',
    statDossier: 'ENTITY DOSSIER',
    statRank: 'INSPECTION RANK',
    statEndless: 'ENDLESS HIGH SCORE',
    statMedals: 'MEDALS & TAPES',
    guideEyebrow: 'BRIEFING & CONTROLS',
    guideTitle: 'QUICK PLAY GUIDE',
    guideTabDescent: '🏢 The Last Descent',
    guideTabShinobi: '⚔ Shinobi Wuthering 3D',
    footerNote: 'Browser-native 3D web game hub powered by Three.js & Web Audio API.',
    footerDescent: 'The Last Descent',
    footerShinobi: 'Shinobi Wuthering 3D',
    backToHub: 'Back to Game Menu',
    btnControls: 'Controls',
    btnReload: 'Restart',
    btnShareShort: 'Share',
    btnOpenTab: 'New Tab',
    btnFullscreen: 'Fullscreen',
    toastCopied: 'Game link copied to clipboard!',
    guides: {
      'the-last-descent': [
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
      ],
      'shinobi-wuthering-3d': [
        {
          icon: '⚔',
          key: 'LMB / J',
          title: 'Combo Strikes & Forte Heavy Attack',
          desc: 'Chain melee combos and hold LMB / J when your Forte gauge is charged to unleash armor-breaking heavies.'
        },
        {
          icon: '✨',
          key: 'RMB / SHIFT',
          title: 'Perfect Dodge & Golden Ring Parry',
          desc: 'Time dodges or counter-strike golden rings to trigger devastating parries and stagger bosses.'
        },
        {
          icon: '⚡',
          key: 'Q / E / R',
          title: 'Shinobi Skills & Weapon Ultimate',
          desc: 'Trigger Character Skill [Q], Weapon Skill [E], and unleash your Weapon Ultimate [R] to clear waves.'
        },
        {
          icon: '🔥',
          key: 'G',
          title: 'Supply Crates, +5 Forge & Extraction',
          desc: 'Open Golden Crates, upgrade weapons up to +5, and interact with Extraction beacons after defeating bosses.'
        },
        {
          icon: '🎥',
          key: 'C / V',
          title: 'Third-Person 3D Camera & Mouse Look',
          desc: 'Switch 3D camera angles smoothly and rotate 360° across every campaign arena.'
        },
        {
          icon: '🏯',
          key: 'TAB',
          title: '6 Shinobi Heroes, 7 Chapters & Dojo',
          desc: 'Master 6 distinct Shinobi fighters, customize builds, and practice combos in the Dojo sandbox!'
        }
      ]
    }
  }
};

let lang = 'vi';
let activeCat = 'all';
let activeGuide = 'the-last-descent';
let searchQuery = '';
let currentGame = null;
let currentLaunchUrl = './play.html';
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

const playableGroup = document.getElementById('playable-group');
const playableGrid = document.getElementById('playable-grid');
const upcomingGroup = document.getElementById('upcoming-group');
const upcomingGrid = document.getElementById('upcoming-grid');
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
  const list = PORTAL_STRINGS[lang].guides[activeGuide] || PORTAL_STRINGS[lang].guides['the-last-descent'];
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
          <a href="${directHref}" target="_blank" rel="noopener" class="p-btn p-btn-ghost">${t('openTab')}</a>
        </div>
      </div>
    `;

    card.querySelector('.flagship-thumb').addEventListener('click', () => openArcadePlayer(g));
    card.querySelector('[data-play-main]').addEventListener('click', () => openArcadePlayer(g));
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
          <span class="upcoming-lock">${t('comingSoonBtn')}</span>
        </div>
      </div>
    `;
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
  renderGamesMenu();
  renderToolkit();
  refreshSyncedStats();
  if (playerOpen && currentGame) {
    renderArcadeControls(currentGame);
  }
}

// ==================== EMBEDDED ARCADE PLAYER ====================
function openArcadePlayer(gameObj, overrideUrl = '', overrideTitle = '') {
  currentGame = gameObj;
  currentLaunchUrl = buildLaunchSrc(gameObj, overrideUrl);
  const titleText = overrideTitle || pick(gameObj.title);
  arcadeTitle.textContent = titleText;
  if (arcadeDirectLink) arcadeDirectLink.href = currentLaunchUrl;
  renderArcadeControls(gameObj);
  arcadeDrawer.classList.add('hidden');

  arcadeStage.classList.remove('hidden');
  arcadeStage.setAttribute('aria-hidden', 'false');
  document.body.classList.add('player-open');
  playerOpen = true;

  gameIframe.title = titleText;
  gameIframe.src = currentLaunchUrl;
  gameIframe.onload = () => {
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
  arcadeStage.classList.add('hidden');
  arcadeStage.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('player-open');
  playerOpen = false;
  currentGame = null;
  gameIframe.src = 'about:blank';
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

document.querySelectorAll('#filter-bar .filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCat = btn.getAttribute('data-cat');
    document.querySelectorAll('#filter-bar .filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
    renderGamesMenu();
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

document.getElementById('share-portal-btn').addEventListener('click', copyShareLink);
document.getElementById('arcade-share-btn').addEventListener('click', copyShareLink);
document.getElementById('arcade-back-btn').addEventListener('click', closeArcadePlayer);

document.getElementById('arcade-controls-btn').addEventListener('click', () => {
  arcadeDrawer.classList.toggle('hidden');
});

document.getElementById('arcade-reload-btn').addEventListener('click', () => {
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
  if (playerOpen && e.code === 'Space') {
    e.preventDefault();
  }
});

window.addEventListener('focus', refreshSyncedStats);

// Initial render
applyPortalLocalization();

// Deep-link auto-launch support (?game=shinobi-wuthering-3d or ?game=the-last-descent or legacy mode IDs)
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
