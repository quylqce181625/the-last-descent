// Clean, non-duplicated Game Portal Catalog — 1 entry per distinct game!

export const GAMES_CATALOG = [
  {
    id: 'the-last-descent',
    aliases: ['last-descent-full', 'last-descent-inspection', 'last-descent-story', 'last-descent-endless'],
    playable: true,
    featured: true,
    appendLang: true,
    launchUrl: './play.html',
    category: ['playable', 'horror'],
    badge: { vi: '● CHƠI NGAY • KINH DỊ 3D', en: '● PLAYABLE • 3D HORROR' },
    badgeTone: 'red',
    cover: './art-last-descent.png',
    accent: '#e63946',
    title: {
      vi: 'CHUYẾN THANG CUỐI',
      en: 'THE LAST DESCENT'
    },
    subtitle: {
      vi: 'Kinh dị 3D góc nhìn thứ nhất • 18 Thực thể • 5 Kết thúc • VI/EN',
      en: '3D First-Person Horror • 18 Anomalies • 5 Endings • VI/EN'
    },
    desc: {
      vi: 'Vận hành chiếc thang máy cuối cùng từ Tầng 50 xuống Tầng Trệt trong tòa tháp bị phong tỏa. Soi Gương 3D, Camera Nhìn Đêm phía sau, Đèn UV, Sóng tim ECG & chặn đứng 18 thực thể dị thường!',
      en: 'Operate the last working elevator from Floor 50 down to the lobby during a lockdown. Inspect via 3D Mirror, Rear Night-Vision CCTV, UV Lamp, live ECG & stop 18 anomalies!'
    },
    tags: {
      vi: ['Kinh dị 3D', 'Thang máy', 'Kiểm duyệt', 'Three.js'],
      en: ['3D Horror', 'Elevator', 'Inspection', 'Three.js']
    },
    quickModes: [
      {
        id: 'last-descent-story',
        url: './play.html?mode=story',
        icon: '🏢',
        label: { vi: 'Cốt Truyện 50T', en: 'Story (50F)' }
      },
      {
        id: 'last-descent-inspection',
        url: './play.html?mode=inspection',
        icon: '📋',
        label: { vi: 'Kiểm Duyệt', en: 'Inspection' }
      },
      {
        id: 'last-descent-endless',
        url: './play.html?mode=endless',
        icon: '♾',
        label: { vi: 'Vô Tận 99T', en: 'Endless (99F)' }
      }
    ],
    controls: {
      vi: [
        ['SPACE / D', 'Đóng cửa / Từ chối / Phanh'],
        ['A', 'Cho vào (Kiểm duyệt)'],
        ['F', 'Đèn UV soi ký sinh'],
        ['G', 'Soi Gương 3D'],
        ['C', 'Camera Nhìn Đêm phía sau'],
        ['V / RMB', 'Soi gần'],
        ['Q', 'Xung Điện Cửa (EMP)'],
        ['1 - 4', 'Thẩm vấn / ECG / Gọi phòng'],
        ['R', 'Sửa cầu dao điện'],
        ['B', 'Mở Sổ Tay 18 Thực Thể']
      ],
      en: [
        ['SPACE / D', 'Close / Deny / Brake'],
        ['A', 'Admit (Inspection)'],
        ['F', 'UV Lamp'],
        ['G', '3D Mirror'],
        ['C', 'Rear Night-Vision CCTV'],
        ['V / RMB', 'Zoom In'],
        ['Q', 'Door EMP Shock'],
        ['1 - 4', 'Ask / ECG / Call Room'],
        ['R', 'Reset Breaker'],
        ['B', 'Entity Dossier']
      ]
    }
  },
  {
    id: 'shinobi-wuthering-3d',
    aliases: [],
    playable: true,
    featured: true,
    appendLang: false,
    launchUrl: './games/shinobi-wuthering-3d/index.html',
    category: ['playable', 'action'],
    badge: { vi: '● MỚI • HÀNH ĐỘNG 3D', en: '● NEW • 3D ACTION' },
    badgeTone: 'gold',
    cover: './shinobi-cover.png',
    accent: '#eab308',
    title: {
      vi: 'SHINOBI WUTHERING 3D',
      en: 'SHINOBI WUTHERING 3D'
    },
    subtitle: {
      vi: 'Chiến Dịch 7 Chương • Góc nhìn thứ 3 • Đàn Đao, Rèn Vũ Khí & Rút Quân',
      en: '7-Chapter Campaign • Third-Person 3D • Parry, Weapon Forge & Extraction'
    },
    desc: {
      vi: 'Game hành động Roguelite Anime 3D góc nhìn thứ 3 phong cách Wuthering Waves: chọn 6 Nhẫn Giả, Đàn Đao Vòng Vàng (Parry), Né Hoàn Hảo, Rèn Vũ Khí +5 và chinh phục 7 Chương Chiến Dịch + Phòng Tập Dojo!',
      en: 'Third-person 3D anime action roguelite inspired by Wuthering Waves: choose from 6 Shinobi heroes, execute Golden Parries & Perfect Dodges, forge weapons up to +5, and conquer a 7-Chapter Extraction Campaign + Dojo!'
    },
    tags: {
      vi: ['Hành động 3D', 'Anime Roguelite', '6 Nhẫn Giả', '7 Chương'],
      en: ['3D Action', 'Anime Roguelite', '6 Heroes', '7 Chapters']
    },
    highlights: {
      vi: ['⚔ Đàn Đao Parry', '🔥 Rèn Vũ Khí +5', '🏯 7 Chương & Dojo'],
      en: ['⚔ Golden Parry', '🔥 Weapon Forge +5', '🏯 7 Chapters & Dojo']
    },
    controls: {
      vi: [
        ['WASD', 'Di chuyển 360°'],
        ['Chuột Trái / J', 'Đánh thường / Giữ Trọng Kích'],
        ['Chuột Phải / Shift', 'Lướt Né Hoàn Hảo'],
        ['Q', 'Kỹ năng 1 (Nhân vật)'],
        ['E', 'Kỹ năng 2 (Vũ khí)'],
        ['R', 'Tuyệt kỹ Vũ khí (KN3)'],
        ['G', 'Mở Hòm / Nhặt Vũ khí / Rút quân'],
        ['H', 'Tiêm Cấp Tốc'],
        ['C / V', 'Đổi Camera 3D / Xoay chuột'],
        ['Tab / Esc', 'Build & Menu']
      ],
      en: [
        ['WASD', '360° Movement'],
        ['LMB / J', 'Attack / Hold Forte Heavy'],
        ['RMB / Shift', 'Perfect Dodge'],
        ['Q', 'Character Skill 1'],
        ['E', 'Weapon Skill 2'],
        ['R', 'Weapon Ultimate (Skill 3)'],
        ['G', 'Loot / Pickup / Extract'],
        ['H', 'Emergency Med-Stim'],
        ['C / V', '3D Camera / Mouse Look'],
        ['Tab / Esc', 'Build & Pause']
      ]
    }
  },
  {
    id: 'sector-b1',
    aliases: ['coming-sector-b1'],
    playable: false,
    featured: false,
    appendLang: true,
    launchUrl: '',
    category: ['upcoming', 'horror'],
    badge: { vi: 'SẮP RA MẮT', en: 'COMING SOON' },
    badgeTone: 'amber',
    cover: './art-sector-b1.png',
    accent: '#f4a261',
    title: {
      vi: 'Hành Lang Tầng B1',
      en: 'Sub-Basement B1'
    },
    subtitle: {
      vi: 'Kinh dị tìm dị thường 3D • Ngoại truyện Chuyến Thang Cuối',
      en: '3D Anomaly Corridor Horror • The Last Descent Spin-Off'
    },
    desc: {
      vi: 'Lấy bối cảnh ngay sau Kết thúc Bí mật Tầng B1 — bước ra khỏi Thang #04 và tìm lối thoát khỏi dãy hành lang hầm ngầm lặp vô tận.',
      en: 'Set directly after the Secret Floor B1 Ending — step out of Lift #04 and escape an endless looping subterranean containment corridor.'
    },
    tags: {
      vi: ['Kinh dị 3D', 'Dị thường', 'Ngoại truyện'],
      en: ['3D Horror', 'Anomaly', 'Spin-Off']
    }
  },
  {
    id: 'cam-shift-09',
    aliases: ['coming-night-shift'],
    playable: false,
    featured: false,
    appendLang: true,
    launchUrl: '',
    category: ['upcoming', 'horror'],
    badge: { vi: 'SẮP RA MẮT', en: 'COMING SOON' },
    badgeTone: 'green',
    cover: './art-cam09.png',
    accent: '#38e58c',
    title: {
      vi: 'Ca Trực Camera #09',
      en: 'CCTV Night Shift #09'
    },
    subtitle: {
      vi: 'Giám sát đa camera nhìn đêm • Trinh thám kinh dị',
      en: 'Multi-Feed Night-Vision Watch • Horror Detective'
    },
    desc: {
      vi: 'Theo dõi đồng thời 4–8 màn hình an ninh suốt ca đêm, phát hiện và báo cáo các dị thường trước khi toàn bộ tòa nhà bị xâm chiếm.',
      en: 'Monitor multiple live security cameras overnight, spotting and reporting creeping anomalies before containment collapses.'
    },
    tags: {
      vi: ['CCTV', 'Quan sát', 'Trinh thám'],
      en: ['CCTV', 'Observation', 'Detective']
    }
  }
];
