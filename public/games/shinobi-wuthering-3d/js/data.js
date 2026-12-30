// ==================== GAME DATA: CHARACTERS, UPGRADE PATHS, GLITCH CARDS, STAGES ====================

window.GAME_DATA = {
  // 3 Playable Anime Shinobi Fighters (100% Original IP)
  characters: {
    kaito: {
      id: 'kaito',
      name: 'Kazama Kaito',
      title: 'Thần Phong Kiếm Khách',
      avatar: '⚡',
      primaryColor: '#38bdf8',
      secondaryColor: '#facc15',
      hairColor: '#fde047',
      outfitColor: '#f97316',
      scarfColor: '#1e3a8a',
      weaponType: 'katana',
      desc: 'Tốc độ chớp nhoáng, kết hợp Lôi Độn và Kiếm Khí Xung Kích để áp sát và hất tung liên hoàn.',
      stats: {
        maxHp: 1150,
        atk: 42,
        speed: 5.4,
        critChance: 0.18
      },
      basicPassive: {
        name: 'Lôi Ấn Xích Điện',
        icon: '⚡',
        desc: 'Mỗi nhát đánh thường thứ 3 phóng Tia Lôi Xích nhảy sang tối đa 2 địch (+50% ATK Lôi) và hồi thêm +8% Mạch Forte.'
      },
      skills: {
        skill1: {
          name: 'Lôi Thiết Xung Kích',
          shortName: 'Lôi Thiết',
          icon: '⚡',
          cooldown: 5.5,
          desc: 'Tích tụ Lôi Độn lao xuyên qua kẻ địch với tốc độ siêu thanh, gây choáng và hất tung.'
        },
        ult: {
          name: 'GIẢI PHÓNG: KỲ LÂN THIÊN PHẠT!',
          shortName: 'Kỳ Lân',
          icon: '🐉',
          desc: 'Triệu hồi Lôi Long khổng lồ giáng sấm sét hủy diệt toàn bộ chiến trường.'
        }
      }
    },

    ren: {
      id: 'ren',
      name: 'Kurogane Ren',
      title: 'Huyết Nhãn Ma Kiếm',
      avatar: '🔥',
      primaryColor: '#f43f5e',
      secondaryColor: '#a855f7',
      hairColor: '#1e1b4b',
      outfitColor: '#312e81',
      scarfColor: '#991b1b',
      weaponType: 'uchiha_blade',
      desc: 'Sở hữu Huyết Nhãn và Hắc Viêm Địa Ngục. Sát thương diện rộng cực lớn và khả năng dịch chuyển tàn ảnh.',
      stats: {
        maxHp: 1050,
        atk: 48,
        speed: 5.2,
        critChance: 0.24
      },
      basicPassive: {
        name: 'Hắc Viêm Đốt Cháy',
        icon: '🔥',
        desc: 'Đòn đánh thường khắc Ấn Hắc Viêm thiêu đốt địch; mỗi nhát thứ 3 kích nổ Hắc Viêm diện rộng (+70% ATK Hỏa).'
      },
      skills: {
        skill1: {
          name: 'Hào Hỏa Cầu Diệt Thế',
          shortName: 'Hỏa Cầu',
          icon: '🔥',
          cooldown: 6.0,
          desc: 'Phun đại cầu lửa khổng lồ càn quét phía trước, để lại vùng dung nham thiêu đốt.'
        },
        ult: {
          name: 'GIẢI PHÓNG: THẦN MA PHÁP TƯỚNG!',
          shortName: 'Pháp Tướng',
          icon: '👹',
          desc: 'Hiện thân Chiến Thần Hư Không khổng lồ vung đại kiếm chém đôi không gian.'
        }
      }
    },

    sora: {
      id: 'sora',
      name: 'Minami Sora',
      title: 'Băng Hoa Thánh Nữ',
      avatar: '❄️',
      primaryColor: '#22d3ee',
      secondaryColor: '#818cf8',
      hairColor: '#e0f2fe',
      outfitColor: '#0284c7',
      scarfColor: '#38bdf8',
      weaponType: 'chakram',
      desc: 'Nhu Quyền Bát Quái kết hợp Băng Tinh. Khống chế đóng băng, phản đòn Hồi Thiên và liên kích 64 chưởng.',
      stats: {
        maxHp: 1200,
        atk: 40,
        speed: 5.6,
        critChance: 0.20
      },
      basicPassive: {
        name: 'Hàn Sương Hộ Thể',
        icon: '❄️',
        desc: 'Mỗi nhát đánh thường thứ 3 phóng Băng Châm xuyên thấu làm đóng băng nhẹ địch và tạo Khiên Băng (+4% HP tối đa).'
      },
      skills: {
        skill1: {
          name: 'Hàn Băng Không Chưởng',
          shortName: 'Không Chưởng',
          icon: '❄️',
          cooldown: 5.0,
          desc: 'Tung 3 luồng kình lực băng giá xuyên thấu, đóng băng và đẩy lùi hàng loạt kẻ địch.'
        },
        ult: {
          name: 'GIẢI PHÓNG: LỤC THẬP TỨ CHƯỞNG TUYỆT KHÔNG!',
          shortName: '64 Chưởng',
          icon: '☯️',
          desc: 'Mở trận đồ Băng Tinh toàn sân, dịch chuyển điểm huyệt 64 chưởng liên hoàn.'
        }
      }
    },

    yami: {
      id: 'yami',
      name: 'Hoshino Yami',
      title: 'Nguyệt Ảnh Hư Không',
      avatar: '🌙',
      primaryColor: '#c084fc',
      secondaryColor: '#f472b6',
      hairColor: '#f8fafc',
      outfitColor: '#1e1b4b',
      scarfColor: '#d946ef',
      weaponType: 'twin_daggers',
      desc: 'Sát thủ không gian siêu tốc sử dụng Song Đao Nguyệt Ảnh. Dịch chuyển sau lưng địch, xé vết nứt hư không và bùng nổ chí mạng.',
      stats: {
        maxHp: 1120,
        atk: 50,
        speed: 5.9,
        critChance: 0.28
      },
      basicPassive: {
        name: 'Nguyệt Ảnh Truy Kích',
        icon: '🌙',
        desc: 'Mỗi nhát đánh thường thứ 3 gọi Tàn Ảnh Hư Không chém bồi (+65% ATK Hư Không) và tăng +15% Chí Mạng sau khi Lướt Né.'
      },
      skills: {
        skill1: {
          name: 'Nguyệt Ảnh Thuấn Bộ',
          shortName: 'Thuấn Bộ',
          icon: '🌙',
          cooldown: 4.8,
          desc: 'Dịch chuyển ra sau lưng mục tiêu, chém đôi trăng khuyết tím gây sát thương cao và phá Độ Bền.'
        },
        ult: {
          name: 'GIẢI PHÓNG: TÀN NGUYỆT ĐOẠN HỒN TRẬN!',
          shortName: 'Tàn Nguyệt',
          icon: '🌒',
          desc: 'Giáng trăng khuyết hư không khổng lồ nghiền nát và càn quét toàn bộ chiến trường.'
        }
      }
    },

    raika: {
      id: 'raika',
      name: 'Aoi Raika',
      title: 'Thánh Lôi Thủ Hộ',
      avatar: '🔱',
      primaryColor: '#34d399',
      secondaryColor: '#fde047',
      hairColor: '#fef08a',
      outfitColor: '#064e3b',
      scarfColor: '#10b981',
      weaponType: 'spirit_spear',
      desc: 'Thần Nữ Hộ Mệnh sở hữu Thánh Lôi Trường Thương. Chuyên hồi phục bền bỉ, dựng Kết Giới Thánh Vực tăng +25% ATK và càn quét kẻ địch bằng Thiên Lôi!',
      stats: {
        maxHp: 1380,
        atk: 46,
        speed: 5.5,
        critChance: 0.22
      },
      basicPassive: {
        name: 'Thánh Lôi Phán Quyết',
        icon: '🔱',
        desc: 'Mỗi nhát đánh thường thứ 3 giáng Lôi Tiễn từ trời (+60% ATK Lôi) và hồi ngay +4% HP cho bản thân.'
      },
      skills: {
        skill1: {
          name: 'Thánh Lôi Trường Thương',
          shortName: 'Thánh Thương',
          icon: '🔱',
          cooldown: 5.2,
          desc: 'Đâm tia Thánh Lôi xuyên phá hàng địch, kích Phản Ứng Sấm Sét và hồi 12% HP cho bản thân.'
        },
        ult: {
          name: 'GIẢI PHÓNG: THIÊN LÔI PHỤC SINH TRẬN!',
          shortName: 'Phục Sinh',
          icon: '✨',
          desc: 'Triệu hồi Lôi Quang hồi 45% HP, dựng Kết Giới Thánh Vực và giáng sét hủy diệt toàn chiến trường!'
        }
      }
    },

    akane: {
      id: 'akane',
      name: 'Kurogane Akane',
      title: 'Huyết Long Trọng Kiếm',
      avatar: '🔥',
      primaryColor: '#ef4444',
      secondaryColor: '#f97316',
      hairColor: '#fca5a5',
      outfitColor: '#450a0a',
      scarfColor: '#ef4444',
      weaponType: 'greatsword',
      desc: 'Tiên phong Hạng Nặng sở hữu Xích Long Trọng Kiếm. Phá Độ Bền cực mạnh, dựng Khiên Hỏa Diệm và càn quét Huyết Ngục bằng Xích Long Hủy Diệt!',
      stats: {
        maxHp: 1460,
        atk: 56,
        speed: 5.1,
        critChance: 0.24
      },
      basicPassive: {
        name: 'Huyết Long Chấn Địa',
        icon: '🌋',
        desc: 'Đòn đánh thường phá thêm +40% Độ Bền; mỗi nhát thứ 3 tạo Sóng Địa Chấn Hỏa (+75% ATK Hỏa) và +4% Khiên.'
      },
      skills: {
        skill1: {
          name: 'Huyết Viêm Trảm Địa',
          shortName: 'Trảm Địa',
          icon: '🔥',
          cooldown: 5.4,
          desc: 'Bổ Trọng Kiếm tạo địa chấn Hỏa Ngục phá 42% Độ Bền và dựng Khiên Hỏa Diệm 12% HP.'
        },
        ult: {
          name: 'GIẢI PHÓNG: XÍCH LONG HỦY DIỆT TRẬN!',
          shortName: 'Xích Long',
          icon: '🌋',
          desc: 'Cấp 20% Khiên Hỏa Diệm và giáng Xích Long Hủy Diệt phá Độ Bền cực đại toàn chiến trường!'
        }
      }
    }
  },

  // 7 Resonance Echoes (Nội Tại Vĩnh Viễn + Tự Kích Cộng Hưởng Dư Âm mỗi 9s khi tung Kỹ Năng / Né / Parry!)
  echoes: [
    {
      id: 'echo_samurai',
      name: 'Echo: Thiết Giáp Võ Sĩ',
      icon: '👹',
      cost: 0,
      rarity: '4★',
      desc: '+10% Phòng Thủ vĩnh viễn. Cộng Hưởng (9s): Khi dùng Q/E hoặc Né Hoàn Hảo tự bung sóng xung kích & tạo +12% Khiên Năng Lượng!',
      passiveDesc: '+10% Phòng Thủ • Cộng Hưởng: +12% Khiên'
    },
    {
      id: 'echo_kirigami',
      name: 'Echo: Huyết Vụ Quỷ Kiếm',
      icon: '🗡️',
      cost: 70,
      rarity: '4★',
      desc: '+12% Sát Thương Kỹ Năng vĩnh viễn. Cộng Hưởng (9s): Triệu hồi bóng Quỷ Kiếm chém sóng Huyết Hỏa 360° (+135% ATK Hỏa)!',
      passiveDesc: '+12% ST Kỹ Năng • Cộng Hưởng: Sóng Huyết Trảm'
    },
    {
      id: 'echo_jakuryu',
      name: 'Echo: Xà Ma Độc Long',
      icon: '🐍',
      cost: 140,
      rarity: '5★',
      desc: '+10% Tỉ Lệ Chí Mạng vĩnh viễn. Cộng Hưởng (9s): Phóng Tia Nanh Lôi Xà (+120% ATK Lôi) & tăng +20% Chí Mạng trong 3.5s!',
      passiveDesc: '+10% Chí Mạng • Cộng Hưởng: Nanh Lôi & +20% CM'
    },
    {
      id: 'echo_mukuro',
      name: 'Echo: Hư Không Thiên Đế',
      icon: '☄️',
      cost: 240,
      rarity: '5★',
      desc: '+20% Tấn Công vĩnh viễn. Cộng Hưởng (9s): Giáng Thiên Thạch Hư Không xuống mục tiêu (+165% ATK Glitch diện rộng & hất tung)!',
      passiveDesc: '+20% Tấn Công • Cộng Hưởng: Thiên Thạch Hư Không'
    },
    {
      id: 'echo_tsukuyomi',
      name: 'Echo: Tinh Nguyệt Nữ Đế',
      icon: '🌌',
      cost: 300,
      rarity: '5★',
      desc: '+15% Giảm Hồi Chiêu vĩnh viễn. Cộng Hưởng (9s): Đóng Băng kẻ địch lân cận (1.4s) & rút ngắn ngay 1.2s hồi chiêu Q/E!',
      passiveDesc: '+15% Giảm Hồi Chiêu • Cộng Hưởng: Băng Ngưng & -1.2s CD'
    },
    {
      id: 'echo_kagutsuchi',
      name: 'Echo: Hỗn Mang Nhật Thực Vương',
      icon: '🌑',
      cost: 350,
      rarity: '6★',
      desc: '+10% Toàn Diện (ATK/HP/Tốc/CDR). Cộng Hưởng (9s): Kích nổ Bão Nhật Thực Song Hệ Hỏa + Lôi (+175% ATK & +24 Phá Độ Bền)!',
      passiveDesc: '+10% Toàn Diện • Cộng Hưởng: Bão Nhật Thực Quá Tải'
    },
    {
      id: 'echo_valkyrie',
      name: 'Echo: Huyết Giáp Nguyên Soái',
      icon: '🛡️',
      cost: 400,
      rarity: '6★',
      desc: '+15% ATK, +20% Phá Độ Bền & +15% Khiên Đầu Đợt. Cộng Hưởng (9s): Gọi Hỏa Lực Quỹ Đạo đỏ giáng xuống (+190% ATK & +32 Phá Độ Bền)!',
      passiveDesc: '+15% ATK/+20% Phá Bền • Cộng Hưởng: Hỏa Lực Quỹ Đạo'
    }
  ],

  // 7 Resonance Signature Weapons — Each Weapon Grants Active Skill 2 (E) + Active Skill 3 Ultimate (R)!
  weapons: [
    {
      id: 'wpn_katana_default',
      name: 'Thanh Phong Đao',
      icon: '🗡️',
      cost: 0,
      rarity: '3★',
      bladeColor: '#e2e8f0',
      glowColor: '#38bdf8',
      passiveDesc: '+8% Tốc Độ Đánh',
      desc: 'Thanh đao tiêu chuẩn linh hoạt, sở hữu bộ Kiếm Khí Thanh Phong ổn định.',
      skills: {
        skill2: {
          name: 'Trảm Phong Tam Liên',
          shortName: 'Trảm Phong',
          icon: '💨',
          cooldown: 5.5,
          desc: 'Vung 3 luồng Kiếm Khí Thanh Phong xuyên thấu phía trước, đẩy lùi và phá Độ Bền địch.'
        },
        skill3: {
          name: 'THANH PHONG LOẠN VŨ!',
          shortName: 'Loạn Vũ',
          icon: '🌪️',
          desc: 'Bão Kiếm Thanh Phong càn quét toàn sân, chém liên hoàn và hất tung toàn bộ kẻ địch!'
        }
      }
    },
    {
      id: 'wpn_thunder_edge',
      name: 'Thiên Lôi Tuyệt Ảnh Kiếm',
      icon: '⚡',
      cost: 80,
      rarity: '4★',
      bladeColor: '#38bdf8',
      glowColor: '#22d3ee',
      passiveDesc: '+18% Tấn Công',
      desc: 'Thần kiếm sấm sét phóng Kiếm Khí Lôi khi Đàn Đao/Né, cực mạnh về tốc độ áp sát.',
      skills: {
        skill2: {
          name: 'Lôi Ảnh Thuấn Trảm',
          shortName: 'Lôi Trảm',
          icon: '⚡',
          cooldown: 6.0,
          desc: 'Lao chớp xuyên qua mục tiêu chém tia sét chéo và bắn 3 luồng Kiếm Khí Sấm Sét.'
        },
        skill3: {
          name: 'KỲ LÂN THIÊN LÔI PHẠT!',
          shortName: 'Kỳ Lân',
          icon: '🐉',
          desc: 'Triệu hồi Cửu Thiên Lôi Long giáng sấm sét hủy diệt toàn sân & nạp 50% Mạch Forte!'
        }
      }
    },
    {
      id: 'wpn_crimson_scythe',
      name: 'Huyết Nguyệt Đoạt Hồn Đao',
      icon: '🩸',
      cost: 160,
      rarity: '5★',
      bladeColor: '#f43f5e',
      glowColor: '#e11d48',
      passiveDesc: '+30% Sát Thương Chí Mạng',
      desc: 'Lưỡi hái Huyết Nguyệt chuyên hút máu, kích nổ Huyết Ấn và hồi phục mạnh mẽ.',
      skills: {
        skill2: {
          name: 'Huyết Trảm Đoạt Hồn',
          shortName: 'Đoạt Hồn',
          icon: '🩸',
          cooldown: 6.2,
          desc: 'Quét lưỡi hái Huyết Nguyệt vòng rộng gây thiêu đốt Hỏa và hút ngay 8% Máu tối đa.'
        },
        skill3: {
          name: 'HUYẾT NGUYỆT TÀN SÁT TRẬN!',
          shortName: 'Huyết Trận',
          icon: '🌒',
          desc: 'Kích nổ Huyết Ấn toàn chiến trường, hồi 25% HP & dựng 15% Khiên Máu!'
        }
      }
    },
    {
      id: 'wpn_celestial_jade',
      name: 'Lục Đạo Thần Quyền Khung',
      icon: '💠',
      cost: 240,
      rarity: '5★',
      bladeColor: '#fde047',
      glowColor: '#a855f7',
      passiveDesc: '+25% Sát Thương Kỹ Năng',
      desc: 'Thần binh Lục Đạo chuyên gom quái, rút hồi chiêu KN1 và dựng Thánh Vực hồi phục siêu mạnh.',
      skills: {
        skill2: {
          name: 'Lốc Xoáy Lục Đạo',
          shortName: 'Lốc Xoáy',
          icon: '💠',
          cooldown: 6.5,
          desc: 'Mở Lốc Xoáy Không Gian hút gom toàn bộ địch vào tâm và giảm 1.5s hồi chiêu KN1 (Q).'
        },
        skill3: {
          name: 'LỤC ĐẠO THÁNH VỰC PHỤC SINH!',
          shortName: 'Thánh Vực',
          icon: '✨',
          desc: 'Dựng Thánh Vực 7s (+25% ATK), hồi 40% HP & giáng thần quang hủy diệt toàn sân!'
        }
      }
    },
    {
      id: 'wpn_void_crescent',
      name: 'Tàn Nguyệt Hư Không Song Đao',
      icon: '🌙',
      cost: 300,
      rarity: '5★',
      bladeColor: '#e879f9',
      glowColor: '#a855f7',
      passiveDesc: '+15% Chí Mạng & +15% Tốc Đánh',
      desc: 'Song đao không gian xé vết nứt Hư Không và ngưng đọng thời gian nghiền nát địch.',
      skills: {
        skill2: {
          name: 'Hư Không Đoạn Trảm',
          shortName: 'Đoạn Trảm',
          icon: '🌙',
          cooldown: 5.2,
          desc: 'Phóng 2 Lưỡi Hái Tàn Nguyệt xuyên thấu đồng thời mở Vết Nứt Hư Không rút máu liên tục.'
        },
        skill3: {
          name: 'TÀN NGUYỆT CHẺ ĐÔI KHÔNG GIAN!',
          shortName: 'Chẻ Không',
          icon: '🌌',
          desc: 'Ngưng đọng thời gian kẻ địch 2.5s rồi giáng 6 nhát Hư Không Trảm hủy diệt toàn sân!'
        }
      }
    },
    {
      id: 'wpn_eclipse_halberd',
      name: 'Hỗn Mang Nhật Thực Kích',
      icon: '🔱',
      cost: 360,
      rarity: '6★',
      bladeColor: '#fde047',
      glowColor: '#f59e0b',
      passiveDesc: '+22% Tấn Công & +12% Giảm Hồi Chiêu',
      desc: 'Thần kích song nguyên tố Hỏa - Lôi kích nổ Quá Tải tức thì và giáng Thiên Thạch Nhật Thực.',
      skills: {
        skill2: {
          name: 'Nhật Thực Quét Trời',
          shortName: 'Nhật Thực',
          icon: '🌑',
          cooldown: 5.8,
          desc: 'Quét trường kích vòng Hỏa + Lôi 360° kích Quá Tải tức thì và phá 38% Độ Bền địch.'
        },
        skill3: {
          name: 'NHẬT THỰC THIÊN TAI!',
          shortName: 'Thiên Tai',
          icon: '☀️',
          desc: 'Giáng Thiên Thạch Nhật Thực & Bão Sấm Sét toàn sân, để lại vùng Dung Nham thiêu đốt 5s!'
        }
      }
    },
    {
      id: 'wpn_crimson_greatsword',
      name: 'Xích Long Phá Thiên Đại Kiếm',
      icon: '🗡️',
      cost: 420,
      rarity: '6★',
      bladeColor: '#ef4444',
      glowColor: '#f97316',
      passiveDesc: '+25% Tấn Công & +25% Sát Thương Chí Mạng',
      desc: 'Đại kiếm tối thượng chuyên phá Độ Bền cực đại, dựng Khiên Hỏa Diệm và hủy diệt Boss.',
      skills: {
        skill2: {
          name: 'Long Diễm Phá Giáp',
          shortName: 'Phá Giáp',
          icon: '🔥',
          cooldown: 6.0,
          desc: 'Giáng Đại Kiếm nổ Sóng Hỏa Long phá 55% Độ Bền và dựng Khiên Hỏa Diệm 15% HP.'
        },
        skill3: {
          name: 'XÍCH LONG PHÁ THIÊN DIỆT ĐỊA!',
          shortName: 'Xích Long',
          icon: '🌋',
          desc: 'Cấp 25% Khiên Hỏa Diệm, giáng Xích Long Hủy Diệt gây sát thương cực đại & phá 70% Độ Bền!'
        }
      }
    }
  ],

  // 4 Permanent Meta-Progression Talents (Thiên Phú Vĩnh Viễn)
  talents: [
    {
      id: 'hp',
      name: 'Cường Hóa Sinh Mệnh',
      icon: '💚',
      baseCost: 25,
      costStep: 20,
      maxLevel: 10,
      descPerLv: '+120 Máu Tối Đa vĩnh viễn cho nhân vật mỗi cấp.'
    },
    {
      id: 'atk',
      name: 'Khai Mở Mạch Lực',
      icon: '⚔️',
      baseCost: 30,
      costStep: 25,
      maxLevel: 10,
      descPerLv: '+8% Tấn Công cơ bản vĩnh viễn mỗi cấp.'
    },
    {
      id: 'forte',
      name: 'Tụ Năng Cộng Hưởng',
      icon: '🎵',
      baseCost: 30,
      costStep: 25,
      maxLevel: 10,
      descPerLv: '+12% Tốc độ tích thanh Forte & Năng lượng Hiệp Tấu mỗi cấp.'
    },
    {
      id: 'crit',
      name: 'Nhãn Quan Ám Bộ',
      icon: '🎯',
      baseCost: 35,
      costStep: 30,
      maxLevel: 10,
      descPerLv: '+3% Tỉ lệ Chí Mạng & +10% Sát thương Chí Mạng mỗi cấp.'
    }
  ],

  // 5 Upgrade Paths (Lối Nâng Cấp) & Synergy Bonuses
  paths: {
    fire: {
      id: 'fire',
      name: 'Hỏa Ảnh Lối',
      icon: '🔥',
      color: '#ff4d4d',
      synergies: {
        2: 'Cộng Hưởng (2): Đòn đánh gây Thiêu Đốt (45 sát thương/giây trong 3s).',
        4: 'Cộng Hưởng (4): Kẻ địch đang cháy nổ tung khi bị Hất Tung hoặc hạ gục, gây sát thương lan.',
        6: 'Cộng Hưởng (6): Hoả Thần Giáng Thế — Mỗi 3 giây triệu hồi Thiên Thạch Dung Nham rơi trúng địch!'
      }
    },
    lightning: {
      id: 'lightning',
      name: 'Lôi Thần Lối',
      icon: '⚡',
      color: '#38bdf8',
      synergies: {
        2: 'Cộng Hưởng (2): Đòn đánh có 35% tỉ lệ phóng Sét Liên Hoàn nảy qua 3 mục tiêu.',
        4: 'Cộng Hưởng (4): Tăng 30% Tốc Độ Đánh & Di Chuyển; Lướt/Thế Thân giáng sấm sét.',
        6: 'Cộng Hưởng (6): Lôi Thần Giáp — Quanh người phát ra trường điện từ giật sét liên tục mỗi 0.4s!'
      }
    },
    clone: {
      id: 'clone',
      name: 'Ảnh Phân Thân Lối',
      icon: '🌀',
      color: '#a855f7',
      synergies: {
        2: 'Cộng Hưởng (2): Tự động triệu hồi 1 Ảnh Phân Thân sát cánh chiến đấu cùng bạn.',
        4: 'Cộng Hưởng (4): Tối đa 2 Ảnh Phân Thân; Phân thân gây 75% sát thương và phát nổ khi biến mất.',
        6: 'Cộng Hưởng (6): Đa Trọng Ảnh Phân Thân — Duy trì 3 Phân Thân cường hóa và bắt chước kỹ năng!'
      }
    },
    blade: {
      id: 'blade',
      name: 'Ám Bộ Sát Thuật',
      icon: '🗡️',
      color: '#f43f5e',
      synergies: {
        2: 'Cộng Hưởng (2): +20% Tỉ lệ Chí Mạng & +35% Sát thương lên mục tiêu đang bị Hất Tung trên không.',
        4: 'Cộng Hưởng (4): Mọi đòn đánh thường phóng thêm Kiếm Khí Chân Không tầm xa.',
        6: 'Cộng Hưởng (6): Tử Thần Ám Bộ — Đòn Chí Mạng giảm 0.8s hồi tất cả kỹ năng và kết liễu mục tiêu dưới 15% máu!'
      }
    },
    chakra: {
      id: 'chakra',
      name: 'Thế Thân & Bí Thuật',
      icon: '🪵',
      color: '#fbbf24',
      synergies: {
        2: 'Cộng Hưởng (2): Tăng 45% tốc độ tích Điểm Chakra (●); Thế Thân hồi 8% HP.',
        4: 'Cộng Hưởng (4): Khúc Gỗ Thế Thân biến thành Bom Bùa Nổ cực mạnh làm choáng diện rộng.',
        6: 'Cộng Hưởng (6): Lục Đạo Tiên Nhân — Thi triển Giải Phóng (R) hoàn trả ngay 2 Điểm Chakra và làm mới Kỹ Năng Cộng Hưởng (E)!'
      }
    },
    glitch: {
      id: 'glitch',
      name: 'LỖI ĐỘT BIẾN (GLITCH)',
      icon: '👾',
      color: '#e879f9',
      synergies: {
        1: 'Đột Biến Dị Bản: Bẻ gãy quy luật nhẫn thuật thông thường!'
      }
    }
  },

  // Upgrade Cards Pool
  upgrades: [
    // --- FIRE PATH ---
    {
      id: 'fire_1',
      name: 'Hỏa Độn: Viêm Vũ',
      path: 'fire',
      rarity: 'rare',
      icon: '🔥',
      desc: 'Tăng +22% Sát Thương cơ bản. Đòn đánh thứ 4 và 5 tạo cột lửa hất tung kẻ địch cao hơn.',
      effect: { atkMult: 0.22, firePillarCombo: true }
    },
    {
      id: 'fire_2',
      name: 'Hắc Viêm Địa Ngục',
      path: 'fire',
      rarity: 'epic',
      icon: '🌋',
      desc: 'Kỹ Năng Cộng Hưởng (E) để lại vùng Hắc Viêm trên mặt đất trong 4 giây, đốt cháy và làm chậm kẻ địch 35%.',
      effect: { skillLavaZone: true, burnDmgBonus: 0.5 }
    },
    {
      id: 'fire_3',
      name: 'Bùa Nổ Liên Hoàn',
      path: 'fire',
      rarity: 'epic',
      icon: '🧨',
      desc: 'Mỗi đòn trúng đích thứ 6 gắn Bùa Nổ lên kẻ địch, phát nổ sau 1 giây gây 180% sát thương vùng.',
      effect: { explosiveTagHit: true }
    },
    {
      id: 'fire_4',
      name: 'Long Hỏa Chi Thuật',
      path: 'fire',
      rarity: 'legendary',
      icon: '🐲',
      desc: 'Tăng +35% Sát thương Kỹ năng. Khi thi triển Kỹ năng 1 sẽ bắn kèm 2 Đầu Rồng Lửa truy kích.',
      effect: { skillDmgMult: 0.35, fireDragonS1: true }
    },

    // --- LIGHTNING PATH ---
    {
      id: 'light_1',
      name: 'Lôi Độn: Thiên Điểu Lưu',
      path: 'lightning',
      rarity: 'rare',
      icon: '⚡',
      desc: 'Đòn đánh thường phóng tia sét lan sang 2 kẻ địch lân cận gây 55% sát thương. +15% Tốc đánh.',
      effect: { chainLightning: 2, atkSpeed: 0.15 }
    },
    {
      id: 'light_2',
      name: 'Tia Chớp Vàng Thần Tốc',
      path: 'lightning',
      rarity: 'epic',
      icon: '🌩️',
      desc: 'Giảm 25% thời gian hồi mọi kỹ năng. Sau khi dùng Kỹ năng, đòn đánh kế tiếp dịch chuyển tức thời tới mục tiêu.',
      effect: { cdr: 0.25, flashStrikeAfterSkill: true }
    },
    {
      id: 'light_3',
      name: 'Lôi Ngục Phán Quyết',
      path: 'lightning',
      rarity: 'epic',
      icon: '🔱',
      desc: 'Kẻ địch bị Hất Tung trên không sẽ bị Thiên Lôi giáng xuống đầu mỗi 0.8 giây.',
      effect: { airborneThunder: true }
    },
    {
      id: 'light_4',
      name: 'Lôi Thần Bạo Tẩu',
      path: 'lightning',
      rarity: 'legendary',
      icon: '👑',
      desc: 'Khi Combo đạt trên 15 HITS, bạn tiến vào trạng thái Lôi Hóa: +35% Tốc độ & mọi đòn đánh đều giật sét đôi!',
      effect: { comboOverdrive: true }
    },

    // --- SHADOW CLONE PATH ---
    {
      id: 'clone_1',
      name: 'Ảnh Phân Thân Chi Thuật',
      path: 'clone',
      rarity: 'rare',
      icon: '👥',
      desc: 'Tăng +1 giới hạn Ảnh Phân Thân và hồi ngay 200 HP tối đa. Phân thân chủ động tấn công kẻ địch.',
      effect: { bonusClones: 1, maxHpBonus: 200 }
    },
    {
      id: 'clone_2',
      name: 'Phân Thân Đại Bạo Phát',
      path: 'clone',
      rarity: 'epic',
      icon: '💥',
      desc: 'Ảnh Phân Thân có đòn đánh hất tung và khi hết thời gian hoặc trúng đòn nặng sẽ nổ tung gây 260% sát thương.',
      effect: { cloneExplosion: true }
    },
    {
      id: 'clone_3',
      name: 'Liên Đạn Phân Thân Cuồng Phong',
      path: 'clone',
      rarity: 'epic',
      icon: '🌀',
      desc: 'Khi bạn hất tung kẻ địch bằng thức thứ 4, một Ảnh Phân Thân xuất hiện trên không tung cú đá sấm sét đập xuống!',
      effect: { cloneAirSlam: true }
    },
    {
      id: 'clone_4',
      name: 'Cấm Thuật: Thiên Ảnh Quân Đoàn',
      path: 'clone',
      rarity: 'legendary',
      icon: '🥷',
      desc: 'Tăng thêm +1 Ảnh Phân Thân, tăng 50% sát thương của mọi Phân Thân và cho phép Phân Thân hút máu về cho chủ nhân.',
      effect: { bonusClones: 1, cloneLifesteal: true }
    },

    // --- BLADE / ASSASSIN PATH ---
    {
      id: 'blade_1',
      name: 'Ám Bộ Đoạt Mệnh Kiếm',
      path: 'blade',
      rarity: 'rare',
      icon: '🗡️',
      desc: '+22% Tỉ lệ Chí Mạng và +45% Sát thương Chí Mạng.',
      effect: { critChance: 0.22, critDmg: 0.45 }
    },
    {
      id: 'blade_2',
      name: 'Không Gian Liên Vũ',
      path: 'blade',
      rarity: 'epic',
      icon: '🌙',
      desc: 'Tăng 60% sát thương lên kẻ địch đang bị Hất Tung trên không và giữ chúng lơ lửng lâu hơn.',
      effect: { airborneBonus: 0.6, juggleExtend: true }
    },
    {
      id: 'blade_3',
      name: 'Huyết Nguyệt Kiếm Khí',
      path: 'blade',
      rarity: 'epic',
      icon: '🩸',
      desc: 'Đòn đánh thường phóng ra lưỡi liềm kiếm khí tầm xa xuyên thấu kẻ địch và hồi 2% máu mỗi phát chí mạng.',
      effect: { slashWave: true, critVamp: 0.02 }
    },
    {
      id: 'blade_4',
      name: 'Thần Tốc Bạt Đạo Thuật',
      path: 'blade',
      rarity: 'legendary',
      icon: '⚔️',
      desc: 'Tăng +40% Sát thương toàn diện. Đòn đánh sau khi Thế Thân hoặc Kỹ năng chắc chắn 100% Chí Mạng gấp 2.5 lần!',
      effect: { atkMult: 0.4, guaranteedAmbushCrit: true }
    },

    // --- CHAKRA / SUBSTITUTION PATH ---
    {
      id: 'chakra_1',
      name: 'Tiên Nhân Chakra Chú',
      path: 'chakra',
      rarity: 'rare',
      icon: '✨',
      desc: 'Nhận ngay 2 Điểm Chakra (●) khi bắt đầu mỗi đợt và tăng 40% lượng Chakra nhận được khi dùng chiêu trúng đích.',
      effect: { startOrbs: 2, chakraGainMult: 0.4 }
    },
    {
      id: 'chakra_2',
      name: 'Thế Thân Khói Độc & Bùa Nổ',
      path: 'chakra',
      rarity: 'epic',
      icon: '🪵',
      desc: 'Sử dụng Thế Thân không tốn Điểm Chakra (chỉ hồi chiêu 4s) và để lại Khúc Gỗ Bùa Nổ hất tung toàn bộ địch quanh đó!',
      effect: { freeSubstitution: true, explodingLog: true }
    },
    {
      id: 'chakra_3',
      name: 'Bách Hào Thánh Ấn',
      path: 'chakra',
      rarity: 'epic',
      icon: '💠',
      desc: 'Tăng +350 Máu tối đa. Mỗi khi tiêu hao hoặc nhận 1 Điểm Chakra, bạn nhận Lá Chắn bằng 12% Máu tối đa.',
      effect: { maxHpBonus: 350, chakraShield: true }
    },
    {
      id: 'chakra_4',
      name: 'Bí Thuật Cực Hạn (Awakened Ult)',
      path: 'chakra',
      rarity: 'legendary',
      icon: '🌟',
      desc: 'Giải Phóng (R) gây thêm +75% sát thương, mở rộng phạm vi toàn màn hình và hoàn trả ngay 2 Điểm Chakra sau khi dùng!',
      effect: { ultDmgMult: 0.75, ultRefundOrbs: 2 }
    },

    // --- 👾 GLITCH / MUTATION CARDS (THẺ LỖI ĐỘT BIẾN CỰC HIẾM) ---
    {
      id: 'glitch_multicast',
      name: '[LỖI: ĐA TRỌNG ĐỒNG THI TRIỂN]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '👾',
      desc: 'ĐỘT BIẾN KỸ NĂNG: Mỗi khi bạn dùng Kỹ Năng Cộng Hưởng (E), các Ảnh Phân Thân sẽ tự động tung chiêu đó cùng lúc!',
      effect: { glitchCloneSkillCast: true, bonusClones: 1 }
    },
    {
      id: 'glitch_kamui',
      name: '[LỖI: THẦN UY HỐ ĐEN HƯ KHÔNG]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '🌌',
      desc: 'ĐỘT BIẾN KHÔNG GIAN: Đòn đánh thứ 5 và Kỹ Năng Cộng Hưởng (E) xoắn vặn không gian, tạo Hố Đen Hư Không hút toàn bộ kẻ địch trên màn hình vào 1 điểm!',
      effect: { glitchKamuiVortex: true }
    },
    {
      id: 'glitch_timestop',
      name: '[LỖI: THẾ THÂN NGƯNG ĐỌNG THỜI GIAN]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '⏳',
      desc: 'ĐỘT BIẾN THỜI GIAN: Khi bấm Thế Thân (Shift/Chuột Phải), toàn bộ kẻ địch bị ĐÓNG BĂNG THỜI GIAN trong 2.5 giây và bạn chém phản kích toàn sân!',
      effect: { glitchTimeStopSub: true }
    },
    {
      id: 'glitch_overclock',
      name: '[LỖI: VÔ HẠN ẤN CHÚ (OVERCLOCK)]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '⚡',
      desc: 'ĐỘT BIẾN HỆ THỐNG: Giảm 55% thời gian hồi Kỹ Năng Cộng Hưởng (E)! Hạ gục kẻ địch lập tức xóa hồi chiêu Kỹ Năng (E).',
      effect: { cdr: 0.55, resetS1OnKill: true }
    },
    {
      id: 'glitch_susanoo_armor',
      name: '[LỖI: HỘ THỂ THẦN MA PHÁP TƯỚNG]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '👺',
      desc: 'ĐỘT BIẾN BÁ THỂ: Khung xương Thần Ma bao bọc vĩnh viễn quanh bạn, giảm 35% sát thương nhận vào, miễn nhiễm khống chế nhẹ và tự động chém sóng kiếm mỗi 1.8 giây!',
      effect: { glitchSusanooAura: true, dmgReduction: 0.35 }
    },
    {
      id: 'glitch_autoparry',
      name: '[LỖI: MA TRẬN ĐÀN ĐAO TỰ ĐỘNG]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '⭕',
      desc: 'ĐỘT BIẾN PHẢN XẠ: Bất kỳ kẻ địch nào trên sân mở Vòng Vàng Đàn Đao sẽ lập tức bị Tia Chớp Vàng tự động Đàn Đao (Auto-Parry) và giật sét 250% sát thương!',
      effect: { glitchAutoParry: true }
    },
    {
      id: 'glitch_concerto',
      name: '[LỖI: CỘNG HƯỞNG ĐỘC TÔN VÔ CỰC]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '🎵',
      desc: 'ĐỘT BIẾN CỘNG HƯỞNG: Tăng +75% tốc độ tích Mạch Forte & Cộng Hưởng Độc Tôn, giúp kích nổ Buff Độc Tôn liên tục!',
      effect: { glitchInfiniteConcerto: true }
    },
    {
      id: 'glitch_plunge',
      name: '[LỖI: THIÊN THẠCH TRỌNG KÍCH]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '☄️',
      desc: 'ĐỘT BIẾN TRỌNG KÍCH: Trọng Kích (Giữ Chuột Trái) giáng Thiên Thạch gây +100% sát thương, hút toàn bộ quái vào tâm và để lại vùng Lửa Điện!',
      effect: { glitchMeteorPlunge: true }
    },
    {
      id: 'glitch_void_execute',
      name: '[LỖI 1.1: HƯ KHÔNG TRẢM SÁT]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '💀',
      desc: 'ĐỘT BIẾN KẾT LIỄU: Đòn Tuyệt Kỹ Kết Liễu (khi Boss vỡ Độ Bền) gây gấp đôi sát thương (200%), hồi 20% Máu tối đa và phá 50% Độ Bền địch xung quanh!',
      effect: { glitchVoidExecute: true }
    },
    {
      id: 'glitch_quad_phantom',
      name: '[LỖI 1.1: TÀN ẢNH ĐỘC TÔN]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '👥',
      desc: 'ĐỘT BIẾN TÀN ẢNH: Mỗi khi đầy Cộng Hưởng Độc Tôn, tự triệu hồi Tàn Ảnh Cộng Hưởng chiến đấu 4.5s (+65% sát thương) và hồi +10% HP!',
      effect: { glitchQuadPhantom: true }
    },
    {
      id: 'glitch_elemental_storm',
      name: '[LỖI 1.4: BÃO TỐ NGUYÊN TỐ]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '⛈️',
      desc: 'ĐỘT BIẾN PHẢN ỨNG: Mọi Phản Ứng Nguyên Tố gây gấp đôi sát thương (+100%) và phóng Sét Giật lan sang tối đa 3 kẻ địch!',
      effect: { glitchElementalStorm: true }
    },
    {
      id: 'glitch_forte_cascade',
      name: '[LỖI 1.4: DÒNG CHẢY FORTE]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '🌊',
      desc: 'ĐỘT BIẾN FORTE: Thi triển Kỹ Năng (E) hoặc Né Hoàn Hảo hồi ngay +45% Thanh Forte và giảm 1.5s hồi chiêu E!',
      effect: { glitchForteCascade: true }
    },
    {
      id: 'glitch_eclipse_revive',
      name: '[LỖI 1.4: NHẬT THỰC TÁI SINH]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '🐦‍🔥',
      desc: 'BẤT TỬ NHẬT THỰC (1 lần/lượt): Khi nhân vật gục ngã, lập tức Phục Sinh 60% HP và nổ 280% DMG toàn màn hình!',
      effect: { glitchEclipseRevive: true }
    },
    {
      id: 'glitch_crimson_overdrive',
      name: '[LỖI 1.5: HUYẾT CHIẾN CUỒNG NỘ]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '🩸',
      desc: 'ĐỘT BIẾN HUYẾT CHIẾN: Khi HP dưới 50% hoặc đang có Khiên, tăng vọt +40% Tấn Công và +25% Tốc Độ Đánh!',
      effect: { glitchCrimsonOverdrive: true }
    },
    {
      id: 'glitch_armor_shred',
      name: '[LỖI 1.5: PHÁ GIÁP TUYỆT ĐỐI]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '🔨',
      desc: 'ĐỘT BIẾN XUYÊN PHÁ: Tốc độ Phá Độ Bền tăng +60%, và kẻ địch bị Vỡ Độ Bền chịu 170% sát thương!',
      effect: { glitchArmorShred: true }
    },
    {
      id: 'glitch_tactical_airdrop',
      name: '[LỖI 1.5: KHÔNG VẬN HỎA LỰC]',
      path: 'glitch',
      rarity: 'glitch',
      icon: '🛰️',
      desc: 'ĐỘT BIẾN KHÔNG VẬN: Mỗi 7 giây tự động dội Bom Quỹ Đạo vào mục tiêu gần nhất gây 220% ATK Hỏa Ngục!',
      effect: { glitchTacticalAirdrop: true }
    }
  ],

  // Achievements (Thành Tựu) — unlock once, rewards Tinh Thể Dư Âm
  achievements: [
    { id: 'first_parry', icon: '⭕', name: 'Đàn Đao Sơ Khai', desc: 'Đàn Đao (Parry) thành công lần đầu tiên.', reward: 20 },
    { id: 'first_dodge', icon: '✨', name: 'Né Hoàn Hảo', desc: 'Kích hoạt Né Hoàn Hảo (Bullet Time) lần đầu.', reward: 20 },
    { id: 'first_break', icon: '💥', name: 'Phá Vỡ Độ Bền', desc: 'Đánh cạn thanh Độ Bền của một kẻ địch.', reward: 20 },
    { id: 'combo_30', icon: '⚡', name: 'Biến Tấu Vô Song', desc: 'Đạt chuỗi 30 HITS.', reward: 30 },
    { id: 'combo_100', icon: '🔥', name: 'Cộng Hưởng Thần Thánh', desc: 'Đạt chuỗi 100 HITS.', reward: 80 },
    { id: 'concerto_10', icon: '🎵', name: 'Cộng Hưởng Độc Tôn', desc: 'Kích hoạt 10 lần Cộng Hưởng Độc Tôn trong một lượt chơi.', reward: 40 },
    { id: 'enrage_witness', icon: '😡', name: 'Đánh Thức Cuồng Nộ', desc: 'Đẩy một Boss vào Giai Đoạn 2: Cuồng Nộ.', reward: 25 },
    { id: 'boss_slayer', icon: '🗡️', name: 'Đồ Long Giả', desc: 'Hạ gục Boss đầu tiên.', reward: 40 },
    { id: 'void_sovereign', icon: '☄️', name: 'Kẻ Diệt Hư Không', desc: 'Đánh bại Hư Không Đế Quân Mukuro.', reward: 120 },
    { id: 'campaign_clear', icon: '🏯', name: 'Huyền Thoại Dị Biến', desc: 'Hoàn thành toàn bộ 7 Chương Chiến Dịch.', reward: 150 },
    { id: 'duel_champion', icon: '🏆', name: 'Vô Địch Quyết Đấu', desc: 'Thắng cả 8 vòng Quyết Đấu Trường.', reward: 120 },
    { id: 'tower_5', icon: '🌀', name: 'Leo Tháp Tầng 5', desc: 'Vượt qua Tầng 5 Tháp Nghịch Cảnh.', reward: 50 },
    { id: 'tower_10', icon: '🗼', name: 'Chinh Phục Tầng 10', desc: 'Vượt qua Tầng 10 Tháp Nghịch Cảnh.', reward: 120 },
    { id: 'glitch_collector', icon: '👾', name: 'Kẻ Săn Lỗi', desc: 'Sở hữu 3 thẻ Lỗi Đột Biến trong một lượt chơi.', reward: 60 },
    { id: 'echo_5star', icon: '🌟', name: 'Dư Âm Tối Thượng', desc: 'Mở khóa Echo 5★ Hư Không Thiên Đế hoặc Tinh Nguyệt Nữ Đế.', reward: 50 },
    { id: 'triple_finisher', icon: '⚔️', name: 'Tuyệt Kỹ Kết Liễu', desc: 'Thi triển đòn Tuyệt Kỹ Kết Liễu khi Boss vỡ Độ Bền.', reward: 35 },
    { id: 'weapon_5star', icon: '🗡️', name: 'Thần Binh Lục Đạo', desc: 'Mở khóa một Vũ Khí Chuyên Dụng 5★ trong Xưởng.', reward: 50 },
    { id: 'yami_master', icon: '🌙', name: 'Nguyệt Ảnh Sát Thủ', desc: 'Chiến đấu và đổi sang Cộng Hưởng Giả 5★ Hoshino Yami.', reward: 30 },
    { id: 'astral_conqueror', icon: '🌌', name: 'Chinh Phục Cung Điện Hư Không', desc: 'Đánh bại Đại Boss Tinh Nguyệt Nữ Đế Tsukuyomi.', reward: 150 },
    { id: 'shrine_breaker', icon: '🌀', name: 'Phá Vỡ Cổng Dị Biến', desc: 'Kích hoạt Cổng Dị Biến (Phím G) và hạ gục Bóng Ma Dị Biến.', reward: 50 },
    { id: 'hologram_tier3', icon: '💠', name: 'Đột Kích Cấp Độ III', desc: 'Đánh bại bất kỳ Boss Đột Kích (Tactical Hologram) ở Bậc III trở lên.', reward: 70 },
    { id: 'hologram_tier5', icon: '👑', name: 'Bá Chủ Hologram V', desc: 'Hoàn thành Đột Kích Boss Bậc V (Tactical Hologram V).', reward: 200 },
    { id: 'elemental_master', icon: '⚗️', name: 'Bậc Thầy Cộng Hưởng Nguyên Tố', desc: 'Kích hoạt 10 Phản Ứng Nguyên Tố (Quá Tải / Siêu Dẫn / Tan Chảy / Hư Không) trong một lượt chơi.', reward: 60 },
    { id: 'forte_virtuoso', icon: '🔥', name: 'Nghệ Sĩ Trọng Kích Forte', desc: 'Thi triển 8 lần Trọng Kích Forte 100% Độc Quyền trong một lượt chơi.', reward: 50 },
    { id: 'raika_savior', icon: '🔱', name: 'Thánh Lôi Hộ Mệnh', desc: 'Sử dụng Aoi Raika hoặc kích hoạt Thánh Lôi hồi phục trong trận.', reward: 50 },
    { id: 'eclipse_slayer', icon: '🌑', name: 'Kẻ Diệt Nhật Thực Vương', desc: 'Đánh bại Hỗn Mang Nhật Thực Vương Kagutsuchi (Chương VI).', reward: 180 },
    { id: 'chaos_conqueror', icon: '☠️', name: 'Chinh Phục Dị Biến', desc: 'Chiến thắng một lượt chơi khi bật ít nhất 2 Biến Số Dị Biến.', reward: 160 },
    { id: 'reaction_storm', icon: '⛈️', name: 'Cơn Bão Phản Ứng', desc: 'Kích hoạt 25 Phản Ứng Nguyên Tố trong một lượt chơi.', reward: 75 },
    { id: 'ops_first_exfil', icon: '🚁', name: 'Rút Quân Thành Công', desc: 'Hoàn thành rút quân an toàn mang về chiến lợi phẩm trong Chế Độ Chiến Dịch.', reward: 60 },
    { id: 'ops_red_relic', icon: '❤️‍🔥', name: 'Thợ Săn Cổ Vật Đỏ', desc: 'Rút quân thành công mang về ít nhất 1 Cổ Vật Đỏ Huyền Thoại.', reward: 120 },
    { id: 'ops_deep_raid', icon: '☠️', name: 'Bóng Ma Vùng Sâu', desc: 'Tiến sâu đến Chương III trở lên và Rút Quân thành công.', reward: 180 },
    { id: 'akane_vanguard', icon: '🔥', name: 'Huyết Long Tiên Phong', desc: 'Sử dụng Kurogane Akane chiến đấu hoặc phá Độ Bền kẻ địch.', reward: 50 },
    { id: 'valkyrie_slayer', icon: '⚔️', name: 'Hạ Bệ Nguyên Soái', desc: 'Đánh bại Huyết Giáp Nguyên Soái Valkyrie (Chương VII).', reward: 220 },
    { id: 'ops_sector5', icon: '🌋', name: 'Chinh Phục Vùng Đỏ', desc: 'Rút Quân thành công từ Chương V (Cung Điện Băng Nguyệt) trở lên.', reward: 250 },
    { id: 'high_roller_exfil', icon: '💳', name: 'Ông Trùm Chợ Đen', desc: 'Rút Quân thành công khi mang theo ít nhất 2 món Tiếp Tế Chợ Đen.', reward: 150 },
    { id: 'rank_sergeant', icon: '⚔️', name: 'Trung Sĩ Chiến Dịch', desc: 'Đạt bậc Rank Trung Sĩ (500 RP) trong bảng xếp hạng.', reward: 100 },
    { id: 'rank_pinnacle', icon: '🔥', name: 'Đỉnh Cao Delta', desc: 'Chinh phục bậc Rank cao nhất: Đỉnh Cao Delta (3000 RP).', reward: 400 },
    { id: 'ops_airdrop_heist', icon: '🪂', name: 'Cướp Hòm Không Vận', desc: 'Mở thành công Hòm Không Vận Khói Đỏ giữa trận Chiến Dịch.', reward: 120 },
    { id: 'gear_set_collector', icon: '🦺', name: 'Kho Quân Trang Tinh Nhuệ', desc: 'Mở khóa ít nhất 3 Bộ Trang Bị Chiến Đấu (Gear Sets) trong Xưởng.', reward: 100 },
    { id: 'preset_tactician', icon: '📋', name: 'Chiến Lược Gia Sẵn Sàng', desc: 'Lưu và sử dụng Bộ Trang Bị Lưu Nhanh (Loadout Preset) trước trận.', reward: 60 },
    { id: 'live_tactician', icon: '⚡', name: 'Ứng Biến Chiến Trường', desc: 'Thay đổi Bộ Trang Bị, Đội Hình hoặc Chiến Thuật ngay trong trận đấu.', reward: 80 }
  ],

  // Boss Rush / Tactical Hologram (Đột Kích Boss I-V — Update 1.5)
  hologramBosses: [
    { id: 'zabuza_boss', name: 'Huyết Vụ Trảm Quỷ Kirigami', icon: '🦈', bgTheme: 'konoha', title: 'Chương I • Kiếm Sĩ Sương Mù' },
    { id: 'orochi_boss', name: 'Xà Ma Hoàng Jakuryu', icon: '🐍', bgTheme: 'forest', title: 'Chương II • Chúa Tể Cấm Thuật' },
    { id: 'pain_boss', name: 'Thiên Đạo Thần Quân Nagami', icon: '👁️', bgTheme: 'valley', title: 'Chương III • Lục Đạo Trọng Lực' },
    { id: 'madara_boss', name: 'Hư Không Đế Quân Mukuro', icon: '☄️', bgTheme: 'valley', title: 'Chương IV • Huyền Thoại Phá Diệt' },
    { id: 'astral_empress', name: 'Tinh Nguyệt Nữ Đế Tsukuyomi', icon: '🌌', bgTheme: 'astral', title: 'Chương V • Đỉnh Cao Hư Không' },
    { id: 'eclipse_overlord', name: 'Hỗn Mang Nhật Thực Vương Kagutsuchi', icon: '🌑', bgTheme: 'eclipse', title: 'Chương VI • Chân Trời Hỗn Mang' },
    { id: 'crimson_valkyrie', name: 'Huyết Giáp Nguyên Soái Valkyrie', icon: '⚔️', bgTheme: 'crimson_citadel', title: 'Chương VII • Huyết Ngục Cơ Giới' }
  ],

  // Campaign Stages & Waves (100% Original IP)
  stages: [
    {
      stageNum: 1,
      name: 'CHƯƠNG I: CỔNG THÀNH THIÊN MỘC',
      bgTheme: 'konoha',
      waves: [
        { title: 'ĐỢT 1: HẠ NHẪN ĐỘT KÍCH', enemies: [{ type: 'bandit', count: 5 }, { type: 'archer', count: 2 }] },
        { title: 'ĐỢT 2: SÁT THỦ BÙA NỔ', enemies: [{ type: 'bandit', count: 5 }, { type: 'bomber', count: 3 }, { type: 'elite_samurai', count: 1 }] },
        { title: 'ĐỢT 3: BOSS — HUYẾT VỤ TRẢM QUỶ KIRIGAMI', isBoss: true, bossType: 'zabuza_boss', enemies: [{ type: 'bandit', count: 2 }] }
      ]
    },
    {
      stageNum: 2,
      name: 'CHƯƠNG II: RỪNG CẤM ĐOẠN HỒN',
      bgTheme: 'forest',
      waves: [
        { title: 'ĐỢT 4: PHỤC KÍCH TRONG SƯƠNG MÙ', enemies: [{ type: 'elite_samurai', count: 3 }, { type: 'bomber', count: 4 }] },
        { title: 'ĐỢT 5: THƯỢNG NHẪN BẠO LOẠN', enemies: [{ type: 'rogue_jonin', count: 3 }, { type: 'archer', count: 4 }] },
        { title: 'ĐỢT 6: BOSS — XÀ MA HOÀNG JAKURYU', isBoss: true, bossType: 'orochi_boss', enemies: [{ type: 'rogue_jonin', count: 2 }] }
      ]
    },
    {
      stageNum: 3,
      name: 'CHƯƠNG III: THUNG LŨNG DƯ ÂM',
      bgTheme: 'valley',
      waves: [
        { title: 'ĐỢT 7: QUÂN ĐOÀN HỘI HƯ KHÔNG', enemies: [{ type: 'rogue_jonin', count: 4 }, { type: 'elite_samurai', count: 3 }, { type: 'bomber', count: 3 }] },
        { title: 'ĐỢT 8: BOSS — THIÊN ĐẠO THẦN QUÂN NAGAMI', isBoss: true, bossType: 'pain_boss', enemies: [{ type: 'rogue_jonin', count: 2 }] }
      ]
    },
    {
      stageNum: 4,
      name: 'CHƯƠNG IV: THÁP NGHỊCH CẢNH LỤC ĐẠO',
      bgTheme: 'valley',
      waves: [
        { title: 'ĐỢT 9: TỨ ĐẠI CẤM THUẬT SƯ', enemies: [{ type: 'rogue_jonin', count: 5 }, { type: 'elite_samurai', count: 4 }, { type: 'archer', count: 3 }] },
        { title: 'ĐỢT 10: ĐẠI BOSS — HƯ KHÔNG ĐẾ QUÂN MUKURO', isBoss: true, bossType: 'madara_boss', enemies: [{ type: 'rogue_jonin', count: 3 }] }
      ]
    },
    {
      stageNum: 5,
      name: 'CHƯƠNG V: CUNG ĐIỆN BĂNG NGUYỆT HƯ KHÔNG',
      bgTheme: 'astral',
      waves: [
        { title: 'ĐỢT 11: VỆ BINH TINH TÚ HƯ KHÔNG', enemies: [{ type: 'rogue_jonin', count: 5 }, { type: 'elite_samurai', count: 4 }, { type: 'bomber', count: 3 }] },
        { title: 'ĐỢT 12: ĐẠI BOSS 1.1 — TINH NGUYỆT NỮ ĐẾ TSUKUYOMI', isBoss: true, bossType: 'astral_empress', enemies: [{ type: 'rogue_jonin', count: 2 }, { type: 'archer', count: 2 }] }
      ]
    },
    {
      stageNum: 6,
      name: 'CHƯƠNG VI: CHÂN TRỜI HỖN MANG',
      bgTheme: 'eclipse',
      waves: [
        { title: 'ĐỢT 13: QUÂN ĐOÀN HỖN MANG NHẬT THỰC', enemies: [{ type: 'rogue_jonin', count: 5 }, { type: 'elite_samurai', count: 4 }, { type: 'bomber', count: 4 }] },
        { title: 'ĐỢT 14: ĐẠI BOSS 1.4 — HỖN MANG NHẬT THỰC VƯƠNG KAGUTSUCHI', isBoss: true, bossType: 'eclipse_overlord', enemies: [{ type: 'rogue_jonin', count: 2 }, { type: 'archer', count: 3 }] }
      ]
    },
    {
      stageNum: 7,
      name: 'CHƯƠNG VII: HUYẾT NGỤC CƠ GIỚI',
      bgTheme: 'crimson_citadel',
      waves: [
        { title: 'ĐỢT 15: LỮ ĐOÀN HUYẾT GIÁP CƠ GIỚI', enemies: [{ type: 'rogue_jonin', count: 6 }, { type: 'elite_samurai', count: 5 }, { type: 'bomber', count: 4 }] },
        { title: 'ĐỢT 16: ĐẠI BOSS 1.5 — HUYẾT GIÁP NGUYÊN SOÁI VALKYRIE', isBoss: true, bossType: 'crimson_valkyrie', enemies: [{ type: 'rogue_jonin', count: 3 }, { type: 'archer', count: 3 }] }
      ]
    }
  ],

  // 1v1 Duel Arena Opponents (Quyết Đấu Trường Hologram)
  duelOpponents: [
    { round: 1, name: 'Hạ Nhẫn Lôi Phong', title: 'Tân Binh Quyết Đấu', charId: 'kaito', hpMult: 1.0, atkMult: 0.75, aiLevel: 1 },
    { round: 2, name: 'Minami Reika (Ảo Ảnh)', title: 'Thiên Tài Băng Tinh', charId: 'sora', hpMult: 1.35, atkMult: 0.9, aiLevel: 2 },
    { round: 3, name: 'Kurogane Shisui (Ám Bộ)', title: 'Ảo Thuật Huyết Nhãn', charId: 'ren', hpMult: 1.7, atkMult: 1.05, aiLevel: 3 },
    { round: 4, name: 'Tia Chớp Vàng Raiden', title: 'Thần Tốc Kiếm Thánh', charId: 'kaito', hpMult: 2.1, atkMult: 1.25, aiLevel: 4 },
    { round: 5, name: 'Hư Không Đế Quân Mukuro', title: 'Truyền Thuyết Lục Đạo', charId: 'ren', hpMult: 2.7, atkMult: 1.45, aiLevel: 5 },
    { round: 6, name: 'Tinh Nguyệt Nữ Đế Tsukuyomi', title: 'Đỉnh Cao Hư Không', charId: 'yami', hpMult: 3.3, atkMult: 1.65, aiLevel: 6 },
    { round: 7, name: 'Aoi Raika Thánh Lôi', title: 'Chí Tôn Chân Trời Hỗn Mang (1.4)', charId: 'raika', hpMult: 3.9, atkMult: 1.85, aiLevel: 7 },
    { round: 8, name: 'Kurogane Akane Huyết Kiếm', title: 'Nguyên Soái Huyết Ngục (1.5)', charId: 'akane', hpMult: 4.5, atkMult: 2.05, aiLevel: 8 }
  ],

  // Delta Ops Tactical Extraction Loot Table (4 Rarity Tiers: Blue, Purple, Gold, Red)
  opsLootTable: [
    // Blue
    { id: 'loot_intel_chip', name: 'Chip Tình Báo Haavk', icon: '💾', rarity: 'blue', color: '#38bdf8', value: 35 },
    { id: 'loot_med_kit', name: 'Bộ Y Tế Chiến Trường', icon: '🧰', rarity: 'blue', color: '#38bdf8', value: 40 },
    { id: 'loot_cipher_drive', name: 'Ổ Đĩa Mã Hóa', icon: '📟', rarity: 'blue', color: '#38bdf8', value: 45 },
    // Purple
    { id: 'loot_tactical_blackbox', name: 'Hộp Đen Chiến Thuật', icon: '📦', rarity: 'purple', color: '#c084fc', value: 85 },
    { id: 'loot_energy_cell', name: 'Lõi Năng Lượng Dị Biến', icon: '🔋', rarity: 'purple', color: '#c084fc', value: 95 },
    { id: 'loot_gunsmith_blueprint', name: 'Bản Thiết Kế Vũ Khí Cổ', icon: '📐', rarity: 'purple', color: '#c084fc', value: 110 },
    // Gold
    { id: 'loot_gold_bar', name: 'Thỏi Vàng Ahsarah', icon: '🪙', rarity: 'gold', color: '#fbbf24', value: 185 },
    { id: 'loot_commander_watch', name: 'Đồng Hồ Chỉ Huy Trưởng', icon: '⌚', rarity: 'gold', color: '#fbbf24', value: 210 },
    { id: 'loot_jade_seal', name: 'Ấn Ngọc Hoàng Gia', icon: '💠', rarity: 'gold', color: '#fbbf24', value: 240 },
    { id: 'loot_red_keycard_master', name: 'Chìa Khóa Két Đỏ Tối Mật', icon: '🗝️', rarity: 'gold', color: '#fbbf24', value: 280 },
    // Red (Mythic Collectibles)
    { id: 'loot_heart_of_eclipse', name: 'Trái Tim Nhật Thực', icon: '❤️‍🔥', rarity: 'red', color: '#ef4444', value: 420 },
    { id: 'loot_abyss_crown', name: 'Vương Miện Hư Không Đỏ', icon: '👑', rarity: 'red', color: '#ef4444', value: 480 },
    { id: 'loot_void_reactor', name: 'Lò Phản Ứng Dị Biến Đỏ', icon: '☢️', rarity: 'red', color: '#ef4444', value: 550 },
    { id: 'loot_crimson_diamond', name: 'Kim Cương Huyết Ngục', icon: '💎', rarity: 'red', color: '#ef4444', value: 680 },
    { id: 'loot_valkyrie_blackbox', name: 'Hộp Đen Vệ Tinh Valkyrie', icon: '🛰️', rarity: 'red', color: '#ef4444', value: 750 }
  ],

  // Unified 7-Chapter Campaign Ops (Chiến Dịch Chính — 7 Chương Cốt Truyện + Cơ Chế Loot & Rút Quân Delta Ops)
  opsSectors: [
    {
      sector: 1,
      roman: 'I',
      shortName: 'Cổng Thành Thiên Mộc',
      name: 'CHƯƠNG I • CỔNG THÀNH THIÊN MỘC',
      threatLabel: 'VÙNG XANH',
      badgeColor: '#34d399',
      bgTheme: 'konoha',
      scaleMult: 1.0,
      lootMult: 1.0,
      redChance: 0.08,
      goldChance: 0.24,
      crateCount: 3,
      bossType: 'zabuza_boss',
      bossIcon: '🦈',
      bossName: 'Kirigami',
      patrol: ['bandit', 'archer', 'bandit', 'bomber']
    },
    {
      sector: 2,
      roman: 'II',
      shortName: 'Rừng Cấm Đoạn Hồn',
      name: 'CHƯƠNG II • RỪNG CẤM ĐOẠN HỒN',
      threatLabel: 'VÙNG LỤC',
      badgeColor: '#22d3ee',
      bgTheme: 'forest',
      scaleMult: 1.38,
      lootMult: 1.35,
      redChance: 0.14,
      goldChance: 0.32,
      crateCount: 3,
      bossType: 'orochi_boss',
      bossIcon: '🐍',
      bossName: 'Xà Ma Jakuryu',
      patrol: ['elite_samurai', 'bomber', 'archer', 'rogue_jonin']
    },
    {
      sector: 3,
      roman: 'III',
      shortName: 'Thung Lũng Dư Âm',
      name: 'CHƯƠNG III • THUNG LŨNG DƯ ÂM',
      threatLabel: 'VÙNG VÀNG',
      badgeColor: '#fbbf24',
      bgTheme: 'valley',
      scaleMult: 1.78,
      lootMult: 1.75,
      redChance: 0.22,
      goldChance: 0.38,
      crateCount: 4,
      bossType: 'pain_boss',
      bossIcon: '👁️',
      bossName: 'Thiên Đạo Nagami',
      patrol: ['rogue_jonin', 'elite_samurai', 'bomber', 'archer', 'rogue_jonin']
    },
    {
      sector: 4,
      roman: 'IV',
      shortName: 'Tháp Nghịch Cảnh',
      name: 'CHƯƠNG IV • THÁP NGHỊCH CẢNH LỤC ĐẠO',
      threatLabel: 'VÙNG CAM',
      badgeColor: '#f97316',
      bgTheme: 'valley',
      scaleMult: 2.2,
      lootMult: 2.2,
      redChance: 0.30,
      goldChance: 0.42,
      crateCount: 4,
      bossType: 'madara_boss',
      bossIcon: '☄️',
      bossName: 'Đế Quân Mukuro',
      patrol: ['rogue_jonin', 'elite_samurai', 'rogue_jonin', 'bomber', 'archer']
    },
    {
      sector: 5,
      roman: 'V',
      shortName: 'Cung Điện Băng Nguyệt',
      name: 'CHƯƠNG V • CUNG ĐIỆN BĂNG NGUYỆT',
      threatLabel: 'VÙNG TÍM',
      badgeColor: '#c084fc',
      bgTheme: 'astral',
      scaleMult: 2.65,
      lootMult: 2.8,
      redChance: 0.40,
      goldChance: 0.45,
      crateCount: 4,
      bossType: 'astral_empress',
      bossIcon: '🌌',
      bossName: 'Nữ Đế Tsukuyomi',
      patrol: ['rogue_jonin', 'elite_samurai', 'bomber', 'rogue_jonin', 'elite_samurai']
    },
    {
      sector: 6,
      roman: 'VI',
      shortName: 'Chân Trời Hỗn Mang',
      name: 'CHƯƠNG VI • CHÂN TRỜI HỖN MANG',
      threatLabel: 'VÙNG ĐỎ',
      badgeColor: '#ef4444',
      bgTheme: 'eclipse',
      scaleMult: 3.15,
      lootMult: 3.4,
      redChance: 0.50,
      goldChance: 0.40,
      crateCount: 5,
      bossType: 'eclipse_overlord',
      bossIcon: '🌑',
      bossName: 'Nhật Thực Vương',
      patrol: ['rogue_jonin', 'elite_samurai', 'bomber', 'rogue_jonin', 'archer', 'elite_samurai']
    },
    {
      sector: 7,
      roman: 'VII',
      shortName: 'Huyết Ngục Cơ Giới',
      name: 'CHƯƠNG VII • HUYẾT NGỤC CƠ GIỚI',
      threatLabel: 'CỰC HẠN',
      badgeColor: '#f43f5e',
      bgTheme: 'crimson_citadel',
      scaleMult: 3.65,
      lootMult: 4.2,
      redChance: 0.62,
      goldChance: 0.35,
      crateCount: 5,
      bossType: 'crimson_valkyrie',
      bossIcon: '⚔️',
      bossName: 'Nguyên Soái Valkyrie',
      patrol: ['rogue_jonin', 'elite_samurai', 'bomber', 'rogue_jonin', 'elite_samurai', 'archer']
    }
  ],

  // Black Site Facility Upgrades (Căn Cứ Ngầm Delta)
  blackSiteUpgrades: [
    {
      id: 'safeBox',
      name: 'Két Sắt An Toàn (Safe Box)',
      icon: '🔒',
      maxLevel: 3,
      costs: [220, 480, 800],
      desc: 'Mặc định bảo vệ 2 vật phẩm giá trị nhất. Mỗi cấp tăng +1 ô Két Sắt (tối đa 5 ô) không mất đồ khi tử trận!'
    },
    {
      id: 'lootScanner',
      name: 'Cảm Biến Kho Báu (Loot Radar)',
      icon: '📡',
      maxLevel: 3,
      costs: [180, 360, 620],
      desc: 'Mỗi cấp tăng +15% giá trị vật phẩm thu thập và +6% tỉ lệ rơi Cổ Vật Vàng / Đỏ!'
    },
    {
      id: 'exfilBeacon',
      name: 'Pháo Sáng Rút Quân Nhanh',
      icon: '🚁',
      maxLevel: 2,
      costs: [240, 520],
      desc: 'Giảm thời gian chờ trực thăng rút quân (6.0s → 4.5s → 3.5s) và cấp Khiên Bảo Hộ khi gọi rút quân!'
    },
    {
      id: 'medBay',
      name: 'Trạm Y Tế Dã Chiến (Med Bay)',
      icon: '🏥',
      maxLevel: 3,
      costs: [200, 420, 700],
      desc: 'Mỗi cấp tăng +12% hồi phục HP cả đội khi tiến sang Khu Vực mới và tăng hồi máu khi mở Hòm Tiếp Tế!'
    }
  ],

  // Delta Ops Black Market Pre-Raid Loadouts (Update 1.7)
  opsLoadoutItems: [
    { id: 'armor_vest', name: 'Giáp Cấp 5', icon: '🛡️', cost: 60, desc: '+30% Khiên mỗi Khu Vực & -15% ST nhận' },
    { id: 'ap_rounds', name: 'Đạn Xuyên Giáp', icon: '🔥', cost: 80, desc: '+25% ATK & +35% Phá Độ Bền' },
    { id: 'keycard_red', name: 'Thẻ Từ Két Đỏ', icon: '💳', cost: 120, desc: 'Mở sẵn mọi Két Đỏ + 1 Hòm Không Vận Đỏ ở KV1' },
    { id: 'med_stim', name: 'Ống Tiêm Cấp Tốc', icon: '💉', cost: 75, desc: '2 lần Bơm +40% HP & +25% Giáp (tự kích khi <25% HP hoặc bấm HUD)' },
    { id: 'gear_insurance', name: 'Bảo Hiểm Đồ', icon: '📑', cost: 50, desc: 'Hoàn lại 50% phí Tiếp Tế Chợ Đen nếu tử trận (MIA)' }
  ],

  // Delta Force-Style Competitive Rank Ladder (Update 1.7)
  rankTiers: [
    { id: 'private', name: 'Binh Nhất', icon: '🥉', minRp: 0, color: '#94a3b8', reward: 80, lossPenalty: 0 },
    { id: 'corporal', name: 'Hạ Sĩ', icon: '🥈', minRp: 200, color: '#cbd5e1', reward: 120, lossPenalty: 0 },
    { id: 'sergeant', name: 'Trung Sĩ', icon: '⚔️', minRp: 500, color: '#38bdf8', reward: 160, lossPenalty: 18 },
    { id: 'lieutenant', name: 'Trung Úy', icon: '🛡️', minRp: 950, color: '#818cf8', reward: 220, lossPenalty: 25 },
    { id: 'colonel', name: 'Đại Tá', icon: '🦅', minRp: 1500, color: '#c084fc', reward: 300, lossPenalty: 32 },
    { id: 'general', name: 'Tướng Quân', icon: '👑', minRp: 2200, color: '#fbbf24', reward: 400, lossPenalty: 40 },
    { id: 'pinnacle', name: 'Đỉnh Cao Delta', icon: '🔥', minRp: 3000, color: '#ef4444', reward: 550, lossPenalty: 48 }
  ],

  // Update 1.8: Tactical Combat Gear Sets (Bộ Trang Bị Chiến Đấu — đổi được ngoài trận & ngay trong trận!)
  gearSets: [
    {
      id: 'set_ronin',
      name: 'Bộ Lãng Khách Vô Ảnh',
      icon: '🥷',
      rarity: '4★',
      cost: 0,
      color: '#38bdf8',
      passiveDesc: '+10% Tốc Đánh • +12% Tốc Chạy',
      desc: 'Bộ trang bị cơ động mặc định: +10% Tốc Độ Đánh, +12% Tốc Độ Di Chuyển. Né Hoàn Hảo hồi ngay +8% HP!',
      stats: { atkSpeed: 0.10, speedPct: 0.12 }
    },
    {
      id: 'set_tempest',
      name: 'Bộ Lôi Đình Xung Kích',
      icon: '⚡',
      rarity: '5★',
      cost: 260,
      color: '#22d3ee',
      passiveDesc: '+22% ST Kỹ Năng • -14% Hồi Chiêu',
      desc: 'Chuyên biệt spam Kỹ Năng (Q / E): +22% Sát Thương Kỹ Năng, +14% Giảm Hồi Chiêu và cộng thêm +1 tia Sét Liên Hoàn khi đánh!',
      stats: { skillDmgMult: 0.22, cdr: 0.14, chainLightning: 1 }
    },
    {
      id: 'set_crimson',
      name: 'Bộ Huyết Giáp Cuồng Nộ',
      icon: '🩸',
      rarity: '5★',
      cost: 360,
      color: '#f43f5e',
      passiveDesc: '+20% ATK • +30% ST Chí Mạng',
      desc: 'Sát thương bùng nổ tối đa: +20% Tấn Công, +30% Sát Thương Chí Mạng. Mỗi khi hạ gục kẻ địch tự tạo Khiên bằng 10% HP tối đa!',
      stats: { atkMult: 0.20, critDmg: 0.30 }
    },
    {
      id: 'set_aegis',
      name: 'Bộ Hộ Vệ Hắc Vực',
      icon: '🛡️',
      rarity: '5★',
      cost: 320,
      color: '#a855f7',
      passiveDesc: '+25% HP Tối Đa • +14% Giảm ST',
      desc: 'Giáp siêu bền chống sốc sát thương Boss: +25% Máu Tối Đa cho cả đội, +14% Giảm Sát Thương và tặng Khiên 22% HP mỗi khi sang Đợt/Khu Vực!',
      stats: { hpPct: 0.25, dmgReduction: 0.14 }
    },
    {
      id: 'set_delta_ghost',
      name: 'Bộ Đặc Nhiệm Delta Ghost',
      icon: '🎖️',
      rarity: '5★',
      cost: 440,
      color: '#34d399',
      passiveDesc: '+15% ATK • +18% Phá Độ Bền • +20% 💎',
      desc: 'Chuyên dụng cho Delta Ops & Săn Boss: +15% ATK, +18% Phá Độ Bền, +20% Tinh Thể 💎 rơi và giảm 20% thời gian Giải Mã / Rút Quân!',
      stats: { atkMult: 0.15, vibrationBonus: 0.18, crystalBonus: 0.20 }
    }
  ],

  // Update 1.8: In-Match & Pre-Match Tactical Stances (Chiến Thuật Đội Hình)
  tacticalStances: [
    {
      id: 'aggressive',
      name: 'Xung Kích',
      icon: '⚔️',
      color: '#f43f5e',
      desc: '+12% ATK • +10% Tốc Đánh • -8% Giảm ST',
      stats: { atkMult: 0.12, atkSpeed: 0.10, dmgReduction: -0.08 }
    },
    {
      id: 'balanced',
      name: 'Cân Bằng',
      icon: '⚖️',
      color: '#38bdf8',
      desc: 'Chỉ số chuẩn cân bằng giữa Công & Thủ',
      stats: {}
    },
    {
      id: 'defensive',
      name: 'Hộ Vệ',
      icon: '🛡️',
      color: '#34d399',
      desc: '+15% Giảm ST • +20% Hồi Máu • -6% ATK',
      stats: { atkMult: -0.06, dmgReduction: 0.15, healBonus: 0.20 }
    }
  ],

  // Campaign Chapter Briefings & 7 Iconic Boss Entrance / Phase-2 Enrage Quotes
  campaignDialogues: {
    chapters: {
      1: 'Cổng Thành Thiên Mộc bị phong tỏa. Dọn sạch tiền đồn, mở Két Đỏ và buộc Kirigami lộ diện!',
      2: 'Rừng Cấm Đoạn Hồn đầy phục kích. Cẩn thận sương độc và bẫy thuốc nổ từ Xà Ma Jakuryu!',
      3: 'Thung Lũng Dư Âm đang rung chuyển bởi trường trọng lực. Giữ vững nhịp Né Hoàn Hảo!',
      4: 'Hư Không Đế Quân Mukuro đã xé rách không gian. Đừng để Thiên Thạch dồn bạn vào góc tường!',
      5: 'Tinh Nguyệt Nữ Đế đang dệt trận sao phán quyết. Phá Độ Bền bằng Trọng Kích để xoay chuyển cục diện!',
      6: 'Nhật Thực Hỗn Mang đã che phủ bầu trời! Chuẩn bị tinh thần đối mặt Hỗn Mang Nhật Thực Vương!',
      7: 'Pháo Đài Đỏ Tối Thượng — Nguyên Soái Valkyrie đang khóa tọa độ Hỏa Lực Quỹ Đạo. Chiến hết mình!'
    },
    bosses: {
      zabuza_boss: {
        intro: 'Sương mù hôm nay sẽ nhuộm đỏ lưỡi Đại Đao của ta. Bước lên đây xem ngươi chịu nổi mấy nhát!',
        enrage: 'Đủ trò đùa rồi! Huyết Vụ Liên Trảm — ngươi sẽ không còn đường thoát!'
      },
      orochi_boss: {
        intro: 'Thú vị đấy... Hãy để Xà Ma Cấm Thuật nếm thử sức mạnh thực sự của ngươi!',
        enrage: 'Xà Ma Thức Tỉnh! Cả khu rừng này sẽ chôn vùi kẻ dám thách thức ta!'
      },
      pain_boss: {
        intro: 'Kẻ phàm trần cũng dám cản bước Thần Đạo? Hãy cảm nhận Thần La Vạn Tượng!',
        enrage: 'Nỗi đau này sẽ khiến thế giới ghi nhớ... Trọng Lực Tuyệt Đối!'
      },
      madara_boss: {
        intro: 'Một chiến binh đơn độc dám tiến vào Hư Không? Tốt — ta sẽ ban cho ngươi màn hủy diệt xứng tầm!',
        enrage: 'Ngươi ép ta phải nghiêm túc rồi đấy! Thiên Thạch Hư Không, giáng xuống!'
      },
      astral_empress: {
        intro: 'Ánh trăng Tinh Nguyệt không dung thứ cho kẻ xâm nhập. Quỳ xuống trước tinh tú phán quyết!',
        enrage: 'Tinh Hà Đảo Nghịch! Mọi thời không nơi đây đều thuộc quyền định đoạt của ta!'
      },
      eclipse_overlord: {
        intro: 'Dưới Nhật Thực Hỗn Mang, mọi tia sáng đều tắt lịm. Bước vào tro tàn đi!',
        enrage: 'NHẬT THỰC TOÀN PHẦN! Cả đấu trường này sẽ hóa thành biển lửa lôi đình!'
      },
      crimson_valkyrie: {
        intro: 'Mục tiêu đơn độc đã xác nhận. Mở khóa toàn bộ hỏa lực — bắt đầu thanh trừng!',
        enrage: 'CẢNH BÁO QUÁ TẢI! Kích hoạt Hỏa Lực Quỹ Đạo tối đa — tiêu diệt mục tiêu!'
      }
    }
  }
};
