// Clean, non-duplicated Game Portal Catalog — 1 entry per distinct game!

export const GAMES_CATALOG = [
  {
    id: 'the-last-descent',
    aliases: ['last-descent-full', 'last-descent-inspection', 'last-descent-story', 'last-descent-endless'],
    playable: true,
    featured: true,
    appendLang: true,
    version: 'v2.2',
    engine: 'Three.js WebGL • Web Audio',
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
    features: {
      vi: [
        '3 chế độ chơi trọn vẹn: Cốt Truyện 50 Tầng, Kiểm Duyệt An Ninh (không đếm giờ) và Vô Tận 99 Tầng.',
        '18 thực thể dị thường riêng biệt kèm Sổ Tay, 8 Danh Hiệu và 6 Băng Ghi Âm cốt truyện.',
        'Hệ thống soi 3D thời gian thực: Gương cabin [G], Camera nhìn đêm phía sau [C], Đèn UV [F], Soi gần [V] và Xung Điện [Q].',
        'Kỹ năng đồng hành người sống sót (Crew Perks), đánh dấu hồ sơ nghi vấn [!] và 5 Kết thúc (gồm Tầng hầm B1 bí mật).'
      ],
      en: [
        '3 complete game modes: 50-Floor Story Reflex, timer-free Security Inspection, and 99-Floor Endless Abyss.',
        '18 unique anomalies tracked in a persistent Entity Dossier, 8 Medals, and 6 Incident Lore Tapes.',
        'Real-time 3D tools: Live Cabin Mirror [G], Rear Night-Vision CCTV [C], UV Lamp [F], Zoom [V], and Door EMP [Q].',
        'Rescued Survivor Crew Perks, clickable clipboard suspicion markers [!], and 5 Endings including Secret Floor B1.'
      ]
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
        ['B / M', 'Sổ Tay / Tắt-Bật tiếng']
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
        ['B / M', 'Dossier / Mute Audio']
      ]
    }
  },
  {
    id: 'shinobi-wuthering-3d',
    aliases: [],
    playable: true,
    featured: true,
    appendLang: false,
    version: 'v1.9',
    engine: 'Three.js WebGL • Delta Ops',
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
    features: {
      vi: [
        '6 Nhẫn Giả Anime 3D với bộ kỹ năng Q/E/R, Mạch Forte Trọng Kích và lối chơi hoàn toàn khác biệt.',
        'Cơ chế Đàn Đao Vòng Vàng (Golden Parry) phá giáp Boss, Né Hoàn Hảo làm chậm thời gian và phản kích tức thì.',
        'Hệ thống Rèn Vũ Khí +5, 5 Bộ Trang Bị, Echo triệu hồi và kho Chiến lợi phẩm Rút Quân (Extraction).',
        'Chiến Dịch 7 Chương kèm Boss đa pha, Bảng Xếp Hạng Delta Ops Rank và Phòng Tập Dojo thử combo.'
      ],
      en: [
        '6 distinct 3D Anime Shinobi fighters featuring Q/E/R skill kits and charged Forte Heavy Attacks.',
        'Golden Ring Parry boss stagger mechanics, Perfect Dodge slow-mo counters, and fluid 360° melee combos.',
        '+5 Weapon Forging, 5 Gear Sets, summonable Echoes, and high-stakes Extraction Loot Stash progression.',
        '7-Chapter Campaign with multi-phase bosses, Delta Ops Rank ladder, and free-play Dojo Sandbox.'
      ]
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
    version: 'Concept • 35%',
    engine: 'Three.js First-Person',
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
    },
    roadmap: {
      progress: 35,
      milestones: {
        vi: [
          'Thiết kế hành lang hầm ngầm B1 dạng vòng lặp kiểu Exit 8 với đèn natri & cửa thép phong tỏa.',
          'Hơn 30 dị thường môi trường & thực thể theo dõi tương tác trực tiếp bằng đèn pin UV.',
          'Kết nối cốt truyện trực tiếp với hồ sơ Băng Ghi Âm TAPE-06 từ Chuyến Thang Cuối.'
        ],
        en: [
          'Exit-8 inspired subterranean B1 containment corridor loop with sodium-vapor lighting.',
          '30+ subtle environmental anomalies and stalking entities reactive to your UV beam.',
          'Direct narrative sequel tied to Incident Tape TAPE-06 from The Last Descent.'
        ]
      }
    }
  },
  {
    id: 'cam-shift-09',
    aliases: ['coming-night-shift'],
    playable: false,
    featured: false,
    appendLang: true,
    version: 'Prototype • 20%',
    engine: 'Three.js Multi-Feed CCTV',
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
    },
    roadmap: {
      progress: 20,
      milestones: {
        vi: [
          'Hệ thống 6 phòng camera trực tiếp (Sảnh, Cầu thang, Trục thang #04, Hành lang Tầng 13...).',
          'Cơ chế phân loại và gửi báo cáo dị thường (Xê dịch đồ vật, Xâm nhập, Mất tín hiệu, Bóng người).',
          'Chế độ Ca Trực từ 00:00 → 06:00 với mức áp lực và nhiễu tín hiệu tăng dần.'
        ],
        en: [
          '6 live surveillance camera rooms (Lobby, North Stairwell, Lift Shaft #04, Floor 13 Hall...).',
          'Anomaly classification & incident reporting (Object Displacement, Intruder, Distortion, Shadow).',
          '00:00 → 06:00 Night Shift mode with escalating signal interference and multi-room pressure.'
        ]
      }
    }
  }
];
