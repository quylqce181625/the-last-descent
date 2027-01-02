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
    id: 'sector-b1',
    aliases: ['coming-sector-b1', 'sub-basement-b1'],
    playable: true,
    featured: true,
    appendLang: true,
    version: 'Alpha v0.1 • 65%',
    engine: 'Three.js First-Person 3D • Web Audio',
    launchUrl: './games/sector-b1/index.html',
    category: ['playable', 'horror'],
    badge: { vi: '● ALPHA v0.1 • 65% • CHƠI NGAY', en: '● ALPHA v0.1 • 65% • PLAYABLE' },
    badgeTone: 'amber',
    cover: './art-sector-b1.png',
    accent: '#f4a261',
    title: {
      vi: 'HÀNH LANG TẦNG B1',
      en: 'SUB-BASEMENT B1'
    },
    subtitle: {
      vi: 'Alpha v0.1 (65%) • Vòng lặp B1-8 → B1-0 • WASD + UV & 10 Dị Thường',
      en: 'Alpha v0.1 (65%) • B1-8 → B1-0 Loop • WASD + UV Lamp & 10 Anomalies'
    },
    desc: {
      vi: 'Bản chơi thử Alpha v0.1 ngoại truyện trực tiếp sau Kết thúc Bí mật Tầng B1 của Thang Máy Số 04! Bước qua vòng lặp 8 hành lang hầm ngầm (B1-8 → B1-0), soi Đèn Pin UV [F] phát hiện 10 dị thường môi trường và thoát lên mặt đất.',
      en: 'Playable Alpha v0.1 direct sequel to Lift No. 04\'s Secret Floor B1 Ending! Navigate the 8-corridor subterranean containment loop (B1-8 → B1-0), sweep your UV Lamp [F] to spot 10 environmental anomalies, and reach the surface exit.'
    },
    tags: {
      vi: ['Alpha v0.1', 'Kinh dị 3D', '10 Dị thường', 'Đèn Pin UV'],
      en: ['Alpha v0.1', '3D Horror', '10 Anomalies', 'UV Lamp']
    },
    features: {
      vi: [
        'Không gian hầm ngầm 3D đồng bộ phong cách với Thang Máy Số 04: bê tông ẩm, đèn natri nhấp nháy, cửa thép Thang #04 phía sau & cửa phong tỏa cuối hành lang.',
        'Vòng lặp 8 hành lang B1-8 → B1-0 kiểu Exit 8: đi thẳng nếu an toàn, quay ngay về Thang #04 nếu phát hiện dị thường — sai 1 nhịp kéo về B1-8!',
        '10 dị thường môi trường đầu tiên (biển tầng B1-666 ngược, chữ máu & dấu chân UV [F], đèn đỏ máu, Kẻ Đứng Cuối Hành Lang, CCTV theo dõi, bàn tay đập kính, rò rỉ bào tử xanh...).',
        'Hỗ trợ xoay chuột FPS, kéo chuột, phím Q-E & nút cảm ứng Mobile + Hồ sơ Dị thường 0/10 đồng bộ tiến độ trên K Games (35% → 65%).'
      ],
      en: [
        '3D subterranean corridor matching Lift No. 04\'s visual DNA: wet concrete, flickering sodium-vapor lamps, Lift #04 steel doors behind & far containment bulkhead ahead.',
        'Exit-8 style 8-corridor loop (B1-8 → B1-0): proceed when clean, turn back to Lift #04 on any anomaly — one mistake resets you to B1-8.',
        '10 crafted environmental anomalies (upside-down B1-666 sign, UV wall graffiti & footprints, crimson flood, Hallway Watcher, stalking CCTV, window hands, bio-spore leak, strobe shadow).',
        'Supports FPS pointer lock, click-drag, Q/E turning & Mobile touch controls + 0/10 Anomaly Log synced to K Games (35% → 65%).'
      ]
    },
    quickModes: [
      {
        id: 'sector-b1-play',
        url: './games/sector-b1/index.html',
        icon: '🚪',
        label: { vi: 'Vào B1-8', en: 'Enter B1-8' }
      },
      {
        id: 'sector-b1-log',
        url: './games/sector-b1/index.html?openLog=1',
        icon: '📖',
        label: { vi: 'Sổ Dị Thường (10)', en: 'Anomaly Log (10)' }
      }
    ],
    controls: {
      vi: [
        ['W A S D', 'Di chuyển trong hành lang'],
        ['Shift', 'Chạy nhanh'],
        ['Chuột / Q E', 'Xoay góc nhìn 3D'],
        ['F', 'Bật/Tắt Đèn Pin UV soi dấu vết ẩn'],
        ['L', 'Bật/Tắt Đèn Pin thường'],
        ['H', 'Mở Hồ Sơ Dị Thường (0/10)'],
        ['M / ESC', 'Tắt tiếng / Tạm dừng']
      ],
      en: [
        ['W A S D', 'Walk down the corridor'],
        ['Shift', 'Sprint'],
        ['Mouse / Q E', 'Look around 3D'],
        ['F', 'Toggle UV Lamp for hidden clues'],
        ['L', 'Toggle Flashlight'],
        ['H', 'Open Anomaly Dossier (0/10)'],
        ['M / ESC', 'Mute / Pause']
      ]
    },
    roadmap: {
      progress: 65,
      milestones: {
        vi: [
          '✓ ĐÃ XONG: Hành lang hầm ngầm B1 3D, vòng lặp B1-8 → B1-0, di chuyển WASD + Đèn Pin UV [F].',
          '✓ ĐÃ XONG: 10 dị thường môi trường đầu tiên, âm thanh Web Audio & Hồ sơ 0/10.',
          '⏳ SẮP TỚI: Mở rộng lên 25+ dị thường, sự kiện truy đuổi & kết thúc ẩn TAPE-06.'
        ],
        en: [
          '✓ DONE: 3D subterranean B1 corridor, B1-8 → B1-0 loop, WASD movement & UV Lamp [F].',
          '✓ DONE: First 10 environmental anomalies, Web Audio cues & 0/10 Anomaly Log.',
          '⏳ NEXT: Expand to 25+ anomalies, chase encounters & secret TAPE-06 ending.'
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
