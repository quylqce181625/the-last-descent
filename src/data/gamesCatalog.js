// Scalable Game Portal Catalog — add future web games right here!

export const GAMES_CATALOG = [
  {
    id: 'last-descent-full',
    playable: true,
    featured: true,
    launchUrl: './play.html',
    category: ['horror', 'detective', 'survival'],
    badge: { vi: 'BẢN ĐẦY ĐỦ • 3D', en: 'FULL GAME • 3D' },
    badgeTone: 'red',
    cover: './og-cover.png',
    accent: '#e63946',
    title: {
      vi: 'CHUYẾN THANG CUỐI (Bản Đầy Đủ)',
      en: 'THE LAST DESCENT (Full Game)'
    },
    subtitle: {
      vi: 'Trọn bộ 3 chế độ • 18 Thực thể • 5 Kết thúc • Sổ tay & Nhật ký',
      en: 'All 3 Modes • 18 Anomalies • 5 Endings • Dossier & Lore Tapes'
    },
    desc: {
      vi: 'Mở màn hình chính đầy đủ của game kinh dị thang máy 3D góc nhìn thứ nhất — chọn độ khó Thường / Khó / Ác Mộng, khám phá Sổ Tay 18 Thực Thể, 8 Danh Hiệu và 6 Băng Ghi Âm bí mật.',
      en: 'Launch the full 3D first-person horror elevator menu — choose Normal / Hard / Nightmare difficulty, browse 18 Entity Dossier profiles, 8 Medals, and 6 Incident Tapes.'
    },
    tags: {
      vi: ['Kinh dị 3D', 'Góc nhìn thứ nhất', 'Miễn phí'],
      en: ['3D Horror', 'First-Person', 'Free']
    }
  },
  {
    id: 'shinobi-wuthering-3d',
    playable: true,
    featured: true,
    appendLang: false,
    launchUrl: './games/shinobi-wuthering-3d/index.html',
    category: ['action', 'survival'],
    badge: { vi: 'MỚI • HÀNH ĐỘNG 3D', en: 'NEW • 3D ACTION' },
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
      vi: 'Game hành động Roguelite Anime 3D góc nhìn thứ 3 phong cách Wuthering Waves: chọn 6 Nhẫn Giả, Đàn Đao Vòng Vàng (Parry), Né Hoàn Hảo, Rèn Vũ Khí +5, đánh Tay Không hoặc Vũ Khí và chinh phục 7 Chương Chiến Dịch + Phòng Tập Dojo!',
      en: 'Third-person 3D anime action roguelite inspired by Wuthering Waves: choose from 6 Shinobi heroes, execute Golden Parries & Perfect Dodges, forge weapons up to +5, and conquer a 7-Chapter Extraction Campaign + Dojo Sandbox!'
    },
    tags: {
      vi: ['Hành động 3D', 'Anime Roguelite', 'Chiến dịch 7 Chương'],
      en: ['3D Action', 'Anime Roguelite', '7-Chapter Campaign']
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
    id: 'last-descent-inspection',
    playable: true,
    featured: false,
    launchUrl: './play.html?mode=inspection',
    category: ['horror', 'detective'],
    badge: { vi: 'PHỔ BIẾN • KHÔNG ĐẾM GIỜ', en: 'POPULAR • NO TIMER' },
    badgeTone: 'cyan',
    cover: './og-cover.png',
    accent: '#3ad1c9',
    title: {
      vi: 'Trạm Kiểm Duyệt An Ninh (Tầng 30)',
      en: 'Security Inspection Shift (Floor 30)'
    },
    subtitle: {
      vi: 'Vào thẳng Chế Độ Kiểm Duyệt • Đối chiếu hồ sơ & đóng dấu',
      en: 'Direct Launch • Verify IDs, ECG Vitals & Stamp Verdicts'
    },
    desc: {
      vi: 'Khách dừng trước vạch vàng chờ bạn thẩm tra không áp lực đồng hồ: soi Ảnh Thẻ, Sổ Tòa Nhà, Gương 3D, Camera Nhìn Đêm phía sau, Sóng ECG, Gọi Phòng [4] rồi đóng dấu ĐÃ DUYỆT hoặc TỪ CHỐI!',
      en: 'Visitors halt at the yellow checkpoint line with no timer bar: inspect ID Photos, Registry, 3D Mirror, Rear Night-Vision CCTV, live ECG, Call Room [4], and stamp APPROVED or DENIED!'
    },
    tags: {
      vi: ['Trinh thám', 'Suy luận', 'Kiểm duyệt'],
      en: ['Detective', 'Deduction', 'Checkpoint']
    }
  },
  {
    id: 'last-descent-story',
    playable: true,
    featured: false,
    launchUrl: './play.html?mode=story',
    category: ['horror', 'survival'],
    badge: { vi: 'CỐT TRUYỆN • 5 KẾT THÚC', en: 'STORY • 5 ENDINGS' },
    badgeTone: 'amber',
    cover: './og-cover.png',
    accent: '#f4a261',
    title: {
      vi: 'Cốt Truyện Phản Xạ (Tầng 50 → 1)',
      en: 'Story Reflex Descent (Floor 50 → 1)'
    },
    subtitle: {
      vi: 'Vào thẳng Tầng 50 • Phản xạ sinh tồn & mở khóa Tầng B1',
      en: 'Direct Launch • Split-Second Survival & Secret Floor B1'
    },
    desc: {
      vi: 'Trải nghiệm căng thẳng kiểu The Last Elevator nâng cấp 3D: đèn pin lia trần tìm Kẻ Bò Trần, Xung Điện [Q], Đứt Cáp Phanh Gấp, Quái Cạy Cửa và mở khóa Kết thúc Bí mật Tầng B1.',
      en: 'High-adrenaline 3D evolution of The Last Elevator: sweep your flashlight for Ceiling Crawlers, fire Door EMP [Q], survive Cable Snaps & Door Prying, and unlock Secret Floor B1.'
    },
    tags: {
      vi: ['Phản xạ', '5 Kết thúc', 'Cốt truyện'],
      en: ['Reflex', '5 Endings', 'Story']
    }
  },
  {
    id: 'last-descent-endless',
    playable: true,
    featured: false,
    launchUrl: './play.html?mode=endless',
    category: ['horror', 'survival'],
    badge: { vi: 'HARDCORE • 99 TẦNG', en: 'HARDCORE • 99 FLOORS' },
    badgeTone: 'purple',
    cover: './og-cover.png',
    accent: '#b35cff',
    title: {
      vi: 'Thử Thách Vô Tận (Tầng 99)',
      en: 'Endless Abyss Mode (Floor 99)'
    },
    subtitle: {
      vi: 'Vào thẳng Tầng 99 • Phá kỷ lục điểm số',
      en: 'Direct Launch • 99-Floor High-Score Gauntlet'
    },
    desc: {
      vi: 'Chuyến thang ác mộng từ Tầng 99 với mật độ thực thể dày đặc, sự cố chồng chéo liên hoàn, nâng cấp Roguelite tại Tầng An Toàn và hệ thống nhân điểm Combo Chuỗi x3.',
      en: 'A brutal 99-floor descent packed with overlapping malfunctions, apex anomalies, Safe Floor Roguelite upgrades, and up to 3x Streak Combo scoring.'
    },
    tags: {
      vi: ['Vô tận', 'Điểm cao', 'Khó'],
      en: ['Endless', 'High Score', 'Hardcore']
    }
  },
  {
    id: 'coming-sector-b1',
    playable: false,
    featured: false,
    launchUrl: '',
    category: ['upcoming', 'horror'],
    badge: { vi: 'SẮP RA MẮT', en: 'COMING SOON' },
    badgeTone: 'muted',
    cover: '',
    accent: '#4b5563',
    title: {
      vi: 'Hành Lang Tầng B1 (Ngoại Truyện)',
      en: 'Sub-Basement B1 (Spin-Off)'
    },
    subtitle: {
      vi: 'Kinh dị tìm dị thường 3D • Đang lên ý tưởng',
      en: '3D Anomaly Loop Horror • In Concept'
    },
    desc: {
      vi: 'Phần tiếp theo lấy bối cảnh ngay sau Kết thúc Bí mật Tầng B1 của Chuyến Thang Cuối — bước ra khỏi thang máy và tự mình băng qua dãy hành lang lặp vô tận.',
      en: 'A direct follow-up set right after The Last Descent\'s Secret B1 Ending — step out of Lift #04 and survive an endless looping containment corridor.'
    },
    tags: {
      vi: ['Sắp ra mắt', 'Kinh dị 3D'],
      en: ['Coming Soon', '3D Horror']
    }
  },
  {
    id: 'coming-night-shift',
    playable: false,
    featured: false,
    launchUrl: '',
    category: ['upcoming', 'detective'],
    badge: { vi: 'SẮP RA MẮT', en: 'COMING SOON' },
    badgeTone: 'muted',
    cover: '',
    accent: '#4b5563',
    title: {
      vi: 'Ca Trực Camera #09',
      en: 'CCTV Night Shift #09'
    },
    subtitle: {
      vi: 'Giám sát đa camera kinh dị • Đang phát triển',
      en: 'Multi-Camera Anomaly Watch • In Development'
    },
    desc: {
      vi: 'Ngồi trong phòng điều khiển an ninh theo dõi 8 camera cùng lúc, phát hiện và báo cáo các dị thường xuất hiện trong đêm trước khi hệ thống bị xâm chiếm.',
      en: 'Monitor 8 live security feeds overnight, spotting and reporting creeping anomalies before the building is completely overrun.'
    },
    tags: {
      vi: ['Sắp ra mắt', 'Giám sát CCTV'],
      en: ['Coming Soon', 'CCTV Horror']
    }
  }
];
