// K Games Catalog — 1 entry per distinct game!

export const GAMES_CATALOG = [
  {
    id: 'lift-04',
    aliases: ['the-last-descent', 'last-descent-full', 'last-descent-inspection', 'last-descent-story', 'last-descent-endless'],
    playable: true,
    featured: true,
    appendLang: true,
    version: 'v4.1 • 3D',
    engine: 'Three.js WebGL 3D • Web Audio',
    launchUrl: './play.html',
    category: ['playable', 'horror'],
    badge: { vi: '● MỚI v4.1 • ĐỒ HỌA 3D', en: '● NEW v4.1 • POLISHED 3D' },
    badgeTone: 'red',
    cover: './art-last-descent.png',
    accent: '#e63946',
    title: {
      vi: 'THANG MÁY SỐ 04',
      en: 'LIFT NO. 04'
    },
    subtitle: {
      vi: 'Đồ họa 3D cải tiến • 3 Bản đồ • 20 Thực thể • HUD 720p & Mobile',
      en: 'Polished 3D Horror • 3 Maps • 20 Anomalies • Clean 720p & Mobile HUD'
    },
    desc: {
      vi: 'Game kinh dị tâm lý 3D vận hành Thang Máy Số 04 qua 3 bản đồ: Tháp #04, Bệnh Viện Khu C (☣ Xả Khí [X]) và Hầm Lò B3 (🌡 Nhiệt FLIR [T]). Nhân vật 3D có biểu cảm hoảng loạn, ánh sáng viền 3D sắc nét, gương & camera sau thực tế cùng giao diện gọn mượt trên cả PC 720p lẫn Mobile!',
      en: 'Polished 3D psychological horror operating Lift No. 04 across 3 maps: Tower #04, Hospital Ward C (☣ Bio-Purge [X]), and Reactor B3 (🌡 FLIR Thermal [T]). Expressive 3D rigs, rim lighting, live 3D mirror & rear CCTV, and a decluttered HUD built for 720p PC & Mobile!'
    },
    tags: {
      vi: ['Kinh dị 3D', '3 Bản đồ', '20 Thực thể', 'PC & Mobile'],
      en: ['3D Horror', '3 Maps', '20 Entities', 'PC & Mobile']
    },
    features: {
      vi: [
        'Đồ họa 3D nâng cấp v4.1: nhân vật 3D khuôn mặt cong sắc nét có biểu cảm hoảng loạn & 3 dáng bước đi, ánh sáng viền hành lang nổi bật, gương 3D [G] và Camera Nhìn Đêm [C].',
        'Giao diện HUD tối giản thoáng mắt cho màn hình 720p & cảm ứng Mobile: mục tiêu ca trực ẩn gọn vào nút [O], bảng kiểm tra gấp gọn bằng [TAB], điều khiển chạm 2 hàng.',
        '3 bản đồ 3D tách biệt: Tháp Chung Cư #04, Bệnh Viện Cách Ly Khu C (☣ Xả Khí [X]) và Hầm Lò B3 (🌡 Camera Nhiệt FLIR [T]) đối đầu 20 thực thể + Đột Kích Tầng 10!',
        '3 Nhiệm Vụ Ca Trực mỗi lượt, Pin Dự Phòng [H], hơi thở sương mịn người sống, mắt quái khi mất điện, bấm 4 nút vách thang 3D & 5 Kết thúc.'
      ],
      en: [
        'Polished v4.1 3D visuals: curved 3D faces with live panic expressions & 3 walking gaits, rim-lit corridor depth, live 3D Mirror [G], and Night-Vision Rear CCTV [C].',
        'Decluttered HUD tuned for 720p PC & Mobile touch: on-demand Shift Contracts popover [O], collapsible Inspection Clipboard [TAB], and thumb-friendly mobile controls.',
        '3 distinct 3D maps: Tower Block #04, Quarantine Hospital Ward C (☣ Bio-Purge [X]), and Reactor Core B3 (🌡 FLIR Thermal [T]) against 20 anomalies + Floor 10 Apex Breach!',
        '3 live Shift Contracts per run, Reserve Battery [H], soft breath mist, blackout eyes, clickable 3D elevator wall buttons & 5 Endings.'
      ]
    },
    quickModes: [
      {
        id: 'last-descent-story',
        url: './play.html?mode=story&map=tower',
        icon: '🏢',
        label: { vi: 'Tháp #04', en: 'Tower #04' }
      },
      {
        id: 'last-descent-hospital',
        url: './play.html?mode=story&map=hospital',
        icon: '🏥',
        label: { vi: 'Bệnh Viện C', en: 'Hospital C' }
      },
      {
        id: 'last-descent-reactor',
        url: './play.html?mode=story&map=reactor',
        icon: '☢',
        label: { vi: 'Hầm Lò B3', en: 'Reactor B3' }
      },
      {
        id: 'last-descent-inspection',
        url: './play.html?mode=inspection&map=tower',
        icon: '📋',
        label: { vi: 'Kiểm Duyệt', en: 'Inspection' }
      },
      {
        id: 'last-descent-endless',
        url: './play.html?mode=endless&map=tower',
        icon: '♾',
        label: { vi: 'Vô Tận 99T', en: 'Endless' }
      }
    ],
    controls: {
      vi: [
        ['SPACE / D', 'Đóng cửa / Từ chối / Phanh'],
        ['A', 'Cho vào (Kiểm duyệt)'],
        ['F', 'Đèn UV soi ký sinh'],
        ['G / C', 'Gương 3D / Cam Nhìn Đêm'],
        ['X', '☣ Xả Khí Lọc O₂ (Bệnh Viện C)'],
        ['T', '🌡 Camera Nhiệt FLIR (Hầm Lò B3)'],
        ['Q / H', 'Xung Điện [Q] / Pin Dự Phòng [H]'],
        ['1 - 4', 'Thẩm vấn / ECG / Gọi phòng'],
        ['V / RMB', 'Soi gần'],
        ['R / B / M', 'Sửa điện / Sổ Tay / Tắt tiếng']
      ],
      en: [
        ['SPACE / D', 'Close / Deny / Brake'],
        ['A', 'Admit (Inspection)'],
        ['F', 'UV Lamp'],
        ['G / C', '3D Mirror / Rear CCTV'],
        ['X', '☣ Bio-Purge O₂ (Hospital C)'],
        ['T', '🌡 FLIR Thermal (Reactor B3)'],
        ['Q / H', 'Door EMP [Q] / Reserve Cell [H]'],
        ['1 - 4', 'Ask / ECG / Call Room'],
        ['V / RMB', 'Zoom In'],
        ['R / B / M', 'Breaker / Dossier / Mute']
      ]
    }
  },
  {
    id: 'project-a',
    aliases: ['shinobi-wuthering-3d'],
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
      vi: 'PROJECT A',
      en: 'PROJECT A'
    },
    subtitle: {
      vi: 'Chiến Dịch 7 Chương • Hành Động 3D • Đàn Đao, Rèn Vũ Khí & Rút Quân',
      en: '7-Chapter Campaign • Third-Person 3D Action • Parry, Forge & Extraction'
    },
    desc: {
      vi: 'Game hành động Roguelite 3D góc nhìn thứ 3 tốc độ cao: chọn 6 Chiến Binh nguyên tố, tung Đàn Đao Vòng Vàng (Parry), Né Hoàn Hảo, kích hoạt Mạch Forte & Echo, Rèn Vũ Khí +5 và chinh phục 7 Chương Chiến Dịch + Phòng Tập!',
      en: 'High-speed third-person 3D action roguelite: choose from 6 elemental fighters, execute Golden Parries & Perfect Dodges, unleash Forte & Echo skills, forge weapons to +5, and conquer a 7-Chapter Extraction Campaign!'
    },
    tags: {
      vi: ['Hành động 3D', 'Roguelite', '6 Chiến Binh', '7 Chương'],
      en: ['3D Action', 'Roguelite', '6 Fighters', '7 Chapters']
    },
    features: {
      vi: [
        '6 Chiến Binh 3D với bộ kỹ năng Cộng Hưởng Q/E/R, Mạch Forte Trọng Kích và lối đánh hoàn toàn khác biệt.',
        'Cơ chế Đàn Đao Vòng Vàng (Golden Parry) phá giáp Boss, Né Hoàn Hảo làm chậm thời gian và phản kích tức thì.',
        'Hệ thống Rèn Vũ Khí +5, 5 Bộ Trang Bị, Tinh Thể Dư Âm (Echo) và kho Chiến lợi phẩm Rút Quân (Extraction).',
        'Chiến Dịch 7 Chương kèm Boss đa pha, Bảng Xếp Hạng Delta Ops Rank và Phòng Tập thử combo.'
      ],
      en: [
        '6 distinct 3D elemental fighters featuring Q/E/R Resonance skill kits and charged Forte Heavy Attacks.',
        'Golden Ring Parry boss stagger mechanics, Perfect Dodge slow-mo counters, and fluid 360° melee combos.',
        '+5 Weapon Forging, 5 Gear Sets, summonable Echoes, and high-stakes Extraction Loot Stash progression.',
        '7-Chapter Campaign with multi-phase bosses, Delta Ops Rank ladder, and free-play Training Arena.'
      ]
    },
    highlights: {
      vi: ['⚔ Đàn Đao Parry', '🔥 Rèn Vũ Khí +5', '🏯 7 Chương Chiến Dịch'],
      en: ['⚔ Golden Parry', '🔥 Weapon Forge +5', '🏯 7-Chapter Campaign']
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
      vi: 'Kinh dị tìm dị thường 3D • Ngoại truyện Thang Máy Số 04',
      en: '3D Anomaly Corridor Horror • Lift No. 04 Spin-Off'
    },
    desc: {
      vi: 'Lấy bối cảnh ngay sau Kết thúc Bí mật Tầng B1 — bước ra khỏi Thang Máy Số 04 và tìm lối thoát khỏi dãy hành lang hầm ngầm lặp vô tận.',
      en: 'Set directly after the Secret Floor B1 Ending — step out of Lift No. 04 and escape an endless looping subterranean containment corridor.'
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
          'Kết nối cốt truyện trực tiếp với hồ sơ Băng Ghi Âm TAPE-06 từ Thang Máy Số 04.'
        ],
        en: [
          'Exit-8 inspired subterranean B1 containment corridor loop with sodium-vapor lighting.',
          '30+ subtle environmental anomalies and stalking entities reactive to your UV beam.',
          'Direct narrative sequel tied to Incident Tape TAPE-06 from Lift No. 04.'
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
