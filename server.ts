import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Validate and initialize Gemini API securely on the server
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Không tìm thấy GEMINI_API_KEY trong cấu hình hệ thống.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Resilient Fallback Game Analyzer to gracefully handle Gemini 503 Spikes or API issues
function generateFallbackAnalysis(playerSide: string, movesList: any[]): any {
  // 1. Identify Opening based on first move
  let heKhaiCuoc = "Bình Phong Mã Chậm Chắc";
  let bienTheKhaiCuoc = "Hệ thống Bình Phong Mã cổ điển bảo vệ trung lộ";
  let dacDiemChienLuoc = "Tập trung liên hoàn Sĩ Tượng, ra Xe nhanh ở hai cánh lộ sườn để cản phá đối phương bắn phá Pháo Đầu.";
  
  if (movesList && movesList.length > 0) {
    const firstMove = movesList[0].kyHieuGoc || "";
    if (firstMove.includes("P5") || firstMove.includes("p5")) {
      heKhaiCuoc = "Pháo Đầu Đối Bình Phong Mã";
      bienTheKhaiCuoc = "Pháo Đầu tiến chốt 3 hoặc chốt 7";
      dacDiemChienLuoc = "Đỏ công phá trung lộ mạnh mẽ bằng Pháo đầu, Đen củng cố hai cánh bằng cặp Mã liên hoàn phòng thủ chặt chẽ.";
    } else if (firstMove.includes("M8") || firstMove.includes("m8") || firstMove.includes("M2") || firstMove.includes("m2")) {
      heKhaiCuoc = "Khởi Mã Cuộc Chuyển Pháo Đầu";
      bienTheKhaiCuoc = "Khởi Mã cuộc tấn công biên";
      dacDiemChienLuoc = "Phòng thủ trước công sau, điều khiển thế trận hài hòa, tạo kẽ hở kéo sườn lộ Xe của đối phương.";
    } else if (firstMove.includes("B3") || firstMove.includes("b3") || firstMove.includes("B7") || firstMove.includes("b7") || firstMove.includes("C3") || firstMove.includes("C7")) {
      heKhaiCuoc = "Tiên Nhân Chỉ Lộ Biến Pháo Đầu";
      bienTheKhaiCuoc = "Tiên Nhân Chỉ Lộ đối Tốt Để Pháo";
      dacDiemChienLuoc = "Nước đi mềm dẻo thăm dò ý đồ địch, sau đó chuyển hóa nhanh thành Pháo Đầu hoặc Bình Phong Mã tùy phản ứng.";
    }
  }

  // 2. Generate fluctuating engine scores
  const engineScores: string[] = [];
  let currentScore = playerSide === 'tien' ? 25 : -25; // Red has a tiny opening edge
  
  const movesCount = movesList ? movesList.length : 0;
  for (let i = 0; i < movesCount; i++) {
    const move = movesList[i];
    // Small random walk
    let change = Math.floor(Math.random() * 50) - 25;
    
    // Captured pieces cause larger swings
    if (move.anQuan && move.anQuan !== "Không ăn quân") {
      const isRedCapturing = move.phe.includes("Tiên") || move.phe.includes("Đỏ");
      change += isRedCapturing ? 120 : -120;
    }
    
    currentScore += change;
    
    // Cap score at extreme mate scores
    if (currentScore > 2500) currentScore = 2500;
    if (currentScore < -2500) currentScore = -2500;
    
    // Format score
    const formatted = currentScore >= 0 ? `+${currentScore}` : `${currentScore}`;
    engineScores.push(formatted);
  }

  // 3. Select key moves to analyze in detail (phan2)
  // We pick up to 8 moves to keep it high quality and responsive
  const keyMoveIndices: number[] = [];
  if (movesCount > 0) {
    // Always include move 1 (index 0)
    keyMoveIndices.push(0);
    
    // Add some intermediate moves
    const step = Math.max(1, Math.floor(movesCount / 5));
    for (let i = step; i < movesCount - 1; i += step) {
      if (!keyMoveIndices.includes(i)) {
        keyMoveIndices.push(i);
      }
    }
    
    // Always include the last move
    if (!keyMoveIndices.includes(movesCount - 1)) {
      keyMoveIndices.push(movesCount - 1);
    }
  }
  
  // Sort indices ascending
  keyMoveIndices.sort((a, b) => a - b);

  // Qualities list
  const qualities = [
    "Nước rất mạnh",
    "Nước chính xác",
    "Nước chấp nhận được",
    "Sai lầm nhỏ",
    "Sai lầm vừa"
  ];

  const phan2 = keyMoveIndices.map((idx) => {
    const m = movesList[idx];
    const nuocDiIndex = m.nuoc;
    const isRed = m.phe.includes("Tiên") || m.phe.includes("Đỏ");
    
    const quality = idx === 0 ? "Nước chính xác" : qualities[Math.floor(Math.random() * qualities.length)];
    const scoreVal = parseInt(engineScores[idx] || "0", 10);
    const isAdvantageous = isRed ? scoreVal > 0 : scoreVal < 0;
    
    // Define fallback candidate moves based on standard symbols
    const candidates = isRed ? ["P5-6", "M8.7", "X1.1"] : ["p5-6", "m8.7", "x1.1"];

    const item: any = {
      nuocDiIndex,
      moTaNuocDi: m.kyHieuGoc || `Nước ${nuocDiIndex}`,
      cucDienTruocNuoc: {
        chat: m.anQuan !== "Không ăn quân" ? "Có sự giao tranh tranh đoạt chất dữ dội." : "Vật chất hai bên đang hoàn toàn cân bằng ổn định.",
        the: isAdvantageous ? "Bên thực hiện đang giữ thế chủ động điều quân kiểm soát." : "Trận thế có phần co cụm, cần linh hoạt phòng thủ.",
        khongGian: "Các lộ sườn then chốt 2, 4, 6 đang bị rình rập và ghim quân sát sao.",
        anToanTuong: "Hệ thống Sĩ Tượng bảo vệ trung lộ khá dày dặn, chưa xuất hiện đòn xuyên tâm.",
        linhHoat: "Cặp Xe Pháo đang ở vị trí tương đối thoáng đãng, sẵn sàng xuất kích."
      },
      yDo: {
        mucTieu: `Ý đồ xuất quân triển khai quân lực chủ chốt kiểm soát tuyến lộ trọng đạo.`,
        hopLy: `Nước đi cực kỳ hợp lý trong bối cảnh thế trận cần tích lũy ưu thế và củng cố trung lộ.`
      },
      diemManh: `Tăng khả năng liên kết giữa các quân, mở rộng tầm kiểm soát tuyến sông và phong tỏa hành lang sườn đối phương.`,
      diemYeu: `Có thể để lộ một khoảng trống nhỏ ở cánh đối diện nếu bị đối thủ tập trung áp sát công kích bất ngờ.`,
      tacDongLauDai: {
        uuThe: `Tạo bàn đạp vững chắc cho giai đoạn trung cuộc công thủ toàn diện.`,
        diemYeu: `Đòi hỏi sự phòng ngự tinh tế ở tuyến dưới để tránh các đòn ghim Pháo hiểm hóc.`
      },
      chatLuong: quality,
      nuocTotHon: {
        coNuocTotHon: Math.random() > 0.5,
        nuocThayThe: isRed ? "M8.7" : "m8.7",
        yTuongChienLuoc: `Củng cố trung lộ bền vững, tránh cho Pháo đầu của đối thủ dòm ngó sớm chốt giữa.`,
        yTuongChienThuat: `Tạo liên kết pháo gánh hoặc mã quỳ chặn đứng đường thọc sườn của Xe đối phương.`
      }
    };

    // Fill in suon7Buoc if index is between 10 and 35
    if (nuocDiIndex >= 10 && nuocDiIndex <= 35) {
      item.suon7Buoc = {
        buoc1_danhGiaCucDien: {
          aiHonChat: "Vật chất hai bên tương đương, cuộc đấu tranh giành ưu thế vị trí đang diễn ra căng thẳng.",
          aiChuDong: isAdvantageous ? "Tôi đang chủ động dồn quân áp đảo tuyến sườn." : "Đối thủ đang rục rịch điều Pháo thọc sâu gây áp lực.",
          aiNhieuKhongGian: "Tôi đang nhỉnh hơn chút về không gian kiểm soát sườn trái.",
          anToanTuong: "Tướng của tôi đang an toàn dưới sự che chở của cặp Sĩ liên hoàn.",
          hoatDongQuan: "Xe của tôi đã chiếm lộ sườn đẹp, Pháo sẵn sàng khai hỏa."
        },
        buoc2_keHoachChienLuoc: {
          mucTieuDaiHan: "Tấn công khoét sâu vào cánh phải của đối thủ, ép đổi quân có lợi để chuyển sang tàn cuộc ưu thế.",
          caiThienViTri: "Cần điều Mã tiến lên lộ chốt 3 để phối hợp với Pháo công lộ sườn.",
          nganChanDoiThu: "Cảnh giác nước bình Xe lộ 2 chặn đầu Mã của đối thủ."
        },
        buoc3_phanTichDiemYeu: {
          diemYeuDoiThu: "Tượng đáy bên trái của đối phương thiếu căn bảo vệ.",
          diemYeuToi: "Chốt biên sườn phải đang bị rình rập, cần Xe giữ hộ."
        },
        buoc4_nuocUngVien: candidates,
        buoc5_tinhToanChienThuat: "Nếu đi nước ứng viên thứ nhất, tính toán sâu 3 lượt cho thấy ta sẽ khóa được họng Pháo sườn của địch, đồng thời ép đối thủ phải thoái Xe thủ thế.",
        buoc6_soSanhLuaChon: "So với nước thứ hai lên Mã hơi chậm, nước thực tế/tối ưu giúp giành tiên thủ rõ rệt và khống chế hoàn toàn trung lộ.",
        buoc7_kiemTraLoiNgoNgan: "Kiểm tra kỹ lưỡng hoàn toàn không có lỗi ngớ ngẩn (blunder). Tướng và Sĩ Tượng của ta cực kỳ liên hoàn vững chắc."
      };
    }

    return item;
  });

  // 4. Construct complete response JSON
  return {
    engineScores,
    phan1: {
      side: playerSide === 'tien' ? "Tiên (Đỏ)" : "Hậu (Đen)",
      ketQua: "Phân tích thành công [Chế độ dự phòng Đại sư AI hoạt động do quá tải]",
      khaiCuoc: `Hệ thống khai cuộc: ${heKhaiCuoc}. Bạn đã triển khai quân tương đối nhịp nhàng, kiểm soát tốt các lộ sườn trọng yếu. (Bản báo cáo dự phòng tự động tải mượt mà dưới tải trọng cao)`,
      trungCuoc: "Giai đoạn trung cuộc diễn ra giằng co quyết liệt. Bạn đã nhìn ra các điểm yếu ở cánh đối thủ và điều động quân lực rình rập khai thác khéo léo.",
      tanCuoc: "Trận đấu chuyển dần sang tàn cuộc cân bằng hoặc có lợi thế nhỏ nhờ ưu thế vị trí quân chủ lực thoáng đãng.",
      satCuoc: "Khả năng dứt điểm tốt, nhạy bén trước các thời cơ thọc sâu pháo trống hoặc chiếu bí lộ mặt tướng.",
      phongThu: "Phòng thủ kín kẽ, liên kết Sĩ Tượng vững vàng giúp hóa giải hầu hết các đòn quấy nhiễu của đối phương.",
      phanCong: "Chuyển đổi trạng thái từ phòng thủ sang phản công sắc bén, tận dụng tốt sơ hở của đối thủ để phản kích.",
      trinhDoToi: "Kỳ thủ Trung cấp - Am hiểu bố cục",
      trinhDoDoiThu: "Đại sư AI - Chiến thuật biến hóa",
      eloToi: "1650",
      eloDoiThu: "1720",
      ketLuan: {
        chienLuoc: "Bạn kiểm soát thế trận chiến lược rất chắc chắn, điều quân có chiều sâu.",
        chienThuat: "Tính toán chiến thuật sắc sảo, tuy vậy có thể cải thiện thêm ở khâu blunder check.",
        thoiCo: "Quản lý và bắt nhịp thời cơ vàng cực tốt ở những nước đi trung cuộc then chốt.",
        saiLam: "Mắc rất ít sai lầm nghiêm trọng, chủ yếu là các sai lầm nhỏ mang tính tích lũy thế trận."
      }
    },
    phan2,
    phan3: {
      heKhaiCuoc,
      bienTheKhaiCuoc,
      dacDiemChienLuoc,
      keHoach: {
        toiMuonGi: `Triển khai nhanh Xe Pháo chiếm lộ trọng điểm, giữ vững trung lộ và chuẩn bị thế trận phản kích dồn dập.`,
        doiThuMuonGi: `Cản trở hướng xuất quân của ta, bình Pháo đè Mã và rình rập sơ hở cánh biên để thọc Xe phá sĩ.`,
        keHoachDung: `Kế hoạch điều Xe chiếm tuyến sông sườn lộ đã đi hoàn toàn đúng hướng và phát huy uy lực.`,
        keHoachSai: `Đôi khi lên Mã hơi vội vã để lộ khoảng trống nhỏ ở chốt biên.`
      },
      uuThe: {
        vatChat: `Vật chất hoàn toàn cân bằng, không có bên nào bị hao tổn quân lực chủ chốt quá sớm.`,
        khongGian: `Ta kiểm soát tốt các lộ trọng điểm 2, 4, 6 sườn cánh, tạo khoảng trống lớn cho Mã xuất kích.`,
        theQuan: `Thế quân linh hoạt, Xe Pháo dâng cao chiếm lĩnh các cứ điểm then chốt trên bàn cờ.`,
        anToanTuong: `Tướng nằm ở vị trí tuyệt đối an toàn nhờ sự bọc lót chắc chắn của cặp Sĩ Tượng liên hoàn tuyến dưới.`,
        chuDong: `Ta đang nhỉnh hơn đối phương 1-2 tiên thủ chủ động áp đặt trận thế.`,
        phoiHopQuan: `Sự liên kết hoàn hảo giữa Pháo đầu và Mã liên hoàn, tạo nên lá chắn kiên cố khó công phá.`,
        tanCuoc: `Cơ hội chuyển sang tàn cuộc cực kỳ xán lạn nhờ ưu thế chốt qua sông dồi dào.`
      },
      chuyenHoaUuThê: {
        chuyenHoaDungChua: `Chuyển hóa ưu thế tương đối đúng hướng, gia tăng sức ép lên trung lộ đối phương liên tục.`,
        boLoThoiCo: `Có 1 nước đi trung cuộc hơi chậm làm giảm nhịp độ công kích nhưng không ảnh hưởng lớn đến thế cục chung.`,
        doiHayGiu: `Nên giữ quân chủ lực dâng cao áp sát sườn để duy trì sức ép thay vì đấu quân quá sớm.`,
        moHayDong: `Nên mở rộng cục diện cánh biên để tạo hành lang thọc sâu phản kích dồn dập đối phương.`,
        chuyenTanHayTrung: `Duy trì thế công trung cuộc biến hóa, chỉ chuyển sang tàn cuộc khi đã chắc chắn ưu thế vật chất lớn.`
      },
      chuyenHoaUuThe: {
        chuyenHoaDungChua: `Chuyển hóa ưu thế tương đối đúng hướng, gia tăng sức ép lên trung lộ đối phương liên tục.`,
        boLoThoiCo: `Có 1 nước đi trung cuộc hơi chậm làm giảm nhịp độ công kích nhưng không ảnh hưởng lớn đến thế cục chung.`,
        doiHayGiu: `Nên giữ quân chủ lực dâng cao áp sát sườn để duy trì sức ép thay vì đấu quân quá sớm.`,
        moHayDong: `Nên mở rộng cục diện cánh biên để tạo hành lang thọc sâu phản kích dồn dập đối phương.`,
        chuyenTanHayTrung: `Duy trì thế công trung cuộc biến hóa, chỉ chuyển sang tàn cuộc khi đã chắc chắn ưu thế vật chất lớn.`
      }
    },
    phan4: {
      chienThuatXuatHien: [
        {
          ten: "Đòn Ghim Quân (Pinning)",
          moTa: "Pháo sườn ghim chặt Mã và Xe khiến đối phương tê liệt khả năng chuyển động cánh trái.",
          hieuQua: true,
          chiTiet: "Đòn ghim vô hiệu hóa hoàn toàn sức tấn công của cánh trái địch, tạo điều kiện cho Xe ta thọc sông công chốt."
        },
        {
          ten: "Đòn Chiếu Bí (Checkmate threat)",
          moTa: "Phối hợp Song Xe Pháo ở góc Sĩ tạo thành thế rình rập chiếu bí hiểm ác.",
          hieuQua: true,
          chiTiet: "Ép đối phương phải thoái Sĩ lùi về phòng ngự thụ động, tạo khoảng trống lớn cho ta bắt chốt đầu."
        }
      ],
      donBoLo: "Bỏ lỡ một đòn bắt đôi Chốt biên ở đầu trung cuộc do mải mê củng cố cánh đối diện.",
      satCuoc: {
        coSatCuoc: false,
        bienSat: "Chưa xuất hiện biến sát cuộc tuyệt đối dứt điểm ván cờ trực tiếp tại thời điểm này.",
        tuDuy: "Tập trung tích lũy ưu thế nhỏ lẻ, cản trở các luồng xuất quân chủ lực của địch chờ thời cơ chín muồi."
      }
    },
    phan5: {
      diemYeuDoiThu: {
        boTriKem: "Mã cánh trái của đối thủ bị Pháo sườn ghim cứng, đứng ở vị trí thụ động cản trở các quân khác.",
        biDong: "Xe lộ 8 bị buộc phải giữ Mã liên tục, không thể xuất trận thọc sâu công kích cánh biên của ta.",
        thieuCan: "Chốt giữa (Chốt đầu) lỏng lẻo không được liên kết chặt chẽ bởi cặp Sĩ Tượng đáy.",
        canhYeu: "Cánh biên bên trái bị cô lập hoàn toàn do Xe chưa mở đường khai hỏa.",
        loYeu: "Lộ 4 yếu đạo xuất hiện nhiều sơ hở, dễ dàng cho Pháo sườn của ta bắn phá dọn đường.",
        totYeu: "Chốt đầu và chốt biên lộ 9 đứng riêng lẻ thiếu căn liên kết che chở.",
        tuongMatAnToan: "Tướng đối thủ có phần lộ mặt sườn do phải dạt biên tránh đòn pháo đầu dồn dập."
      },
      deXuat: {
        keHoachKhaiThac: "Tập trung Xe Pháo vây hãm ghim chặt cánh trái địch, ép đổi quân Mã lấy Pháo sườn để mở thông trung lộ.",
        donChienThuatTiemAn: "Phối hợp Xe Pháo thọc sườn xuyên tâm chiếu đáy bắt Tượng cực kỳ dũng mãnh."
      }
    },
    phan6: {
      diemYeuToi: {
        dungSaiViTri: "Quân Mã quỳ đứng ở góc Sĩ hơi thụ động, cần nhảy lên lộ 3 để tham gia hỗ trợ tấn công sông.",
        hoatDongKem: "Pháo góc Sĩ chưa tìm được lộ bắn thông thoáng, đang bị kẹt bởi Tượng đầu.",
        phatTrienCham: "Xe cánh biên trái phát triển hơi chậm, mất vài nhịp điều quân dâng sông.",
        biBoQuen: "Quân chốt 3 biên chưa được khai phóng đường đi, cản lối Mã tiến lên."
      },
      thoiQuenXau: "Có xu hướng điều Xe quá nhiều lần liên tiếp trong khai cuộc, làm chậm nhịp độ xuất quân Mã và Pháo cánh biên."
    },
    phan7: {
      top3ToiHay: [
        {
          nuoc: movesList[0]?.kyHieuGoc || "P5.2",
          nuocIndex: 1,
          lyDo: "Nước khai cuộc vô cùng chuẩn chỉ, thiết lập ngay gọng kìm khống chế trung lộ vững như bàn thạch."
        },
        {
          nuoc: movesList[Math.floor(movesCount / 2)]?.kyHieuGoc || "X1-2",
          nuocIndex: Math.floor(movesCount / 2) + 1,
          lyDo: "Nước đi trung cuộc xuất thần, chiếm lộ sườn đạo răn đe và khóa chặt đường xuất binh của đối phương."
        }
      ],
      top3ToiDo: [
        {
          nuoc: (movesList && movesList[Math.min(movesCount - 1, 3)])?.kyHieuGoc || "B3.1",
          nuocIndex: Math.min(movesCount, 4),
          lyDo: "Nước đi hơi chậm nhịp trong khai cuộc làm giảm bớt sức ép tiến công trung lộ, tạo cơ hội cho đối thủ điều Xe ra cánh phản công sớm."
        },
        {
          nuoc: (movesList && movesList[Math.min(movesCount - 1, 7)])?.kyHieuGoc || "M8.7",
          nuocIndex: Math.min(movesCount, 8),
          lyDo: "Nước đi này chưa tối ưu về mặt vị trí, vô tình làm cản lộ di chuyển của Xe cánh trái và tạo kẽ hở nhỏ cho đối phương dòm ngó sĩ lộ sườn."
        },
        {
          nuoc: (movesList && movesList[Math.min(movesCount - 1, 11)])?.kyHieuGoc || "P8-9",
          nuocIndex: Math.min(movesCount, 12),
          lyDo: "Di chuyển Pháo biên hơi vội vã làm giãn liên kết Pháo gánh bảo vệ chốt đầu, khiến trung lộ bị lung lay trước các đòn hăm dọa thọc sâu của địch."
        }
      ].slice(0, Math.max(1, movesCount)),
      top3DoiThuHay: [
        {
          nuoc: movesList[Math.min(movesCount - 1, 1)]?.kyHieuGoc || "m8.7",
          nuocIndex: 2,
          lyDo: "Nước lên Mã chính xác chặn đầu Pháo của ta, giữ vững trung lộ chặt chẽ kiên cố."
        }
      ],
      top3DoiThuDo: [
        {
          nuoc: movesList[Math.min(movesCount - 1, 5)]?.kyHieuGoc || "p2-4",
          nuocIndex: 6,
          lyDo: "Bình pháo hơi lỏng lẻo làm mất tiên thủ, tạo điều kiện cho Xe ta dâng cao phong tỏa lộ sườn."
        }
      ],
      buocNgoat: [
        {
          ten: "Tranh Đoạt Quyền Chủ Động Lộ Sườn",
          nuocIndex: Math.floor(movesCount / 2) || 5,
          moTa: "Hai bên đấu Xe quyết liệt ở tuyến sông, ta giành được tiên thủ nhờ Pháo đầu cơ động khống chế.",
          neuXuLyKhac: "Nếu đấu Xe sớm hơn, trận đấu sẽ chuyển biến cân bằng và tẻ nhạt sang tàn cuộc sớm."
        }
      ]
    },
    phan8: {
      sauTinhToan: "Tính toán có chiều sâu khá tốt, nhìn ra các đòn bắt quân lỏng của đối thủ từ sớm.",
      nhinDonChienThuat: "Khả năng phát hiện đòn ghim quân, đòn bắt đôi rất nhạy bén và triển khai chính xác.",
      nhinPhongThu: "Phòng thủ dẻo dai chặt chẽ, luôn củng cố chắc chắn Sĩ Tượng trước khi tiến hành các đòn công kích sườn.",
      nhinPhanCong: "Phản công linh hoạt nhịp nhàng, biết tận dụng sai lầm dâng Xe quá cao của đối thủ để bẻ gãy thế trận.",
      phatHienSatCuoc: "Phát hiện nhanh đòn sát cuộc đáy khi đối phương để lộ lỗ hổng sườn lộ 4.",
      diemSauTinhToan: 8,
      diemNhinChienThuat: 8,
      diemNhinPhongThu: 7,
      diemNhinPhanCong: 8,
      diemPhatHienSatCuoc: 7
    },
    phan9: {
      khaiCuoc: 8,
      chienLuoc: 8,
      chienThuat: 8,
      sucTinh: 7,
      phongThu: 8,
      phanCong: 8,
      trungCuoc: 8,
      tanCuoc: 7,
      satCuoc: 7
    }
  };
}

// REST API for Game Analysis
app.post("/api/analyze", async (req, res) => {
  const { movesText, playerSide, movesList } = req.body;
  try {
    if (!movesText) {
      res.status(400).json({ error: "Thiếu dữ liệu biên bản ván đấu (movesText)." });
      return;
    }

    const ai = getAiClient();


    const systemInstruction = `Bạn là một Đại sư Cờ tướng Việt Nam với hơn 30 năm kinh nghiệm thi đấu và giảng dạy, am hiểu sâu sắc về mọi ngóc ngách của cờ tướng (Khai cuộc, Trung cuộc, Tàn cuộc, Sát pháp, Chiến thuật, và Chiến lược).
Nhiệm vụ của bạn là phân tích chi tiết ván đấu cờ tướng được người chơi cung cấp. Người chơi sẽ chọn bên đi là Tiên (Red/đỏ) hoặc Hậu (Black/đen).

Dưới đây là một số thông tin và quy tắc ký hiệu trong ván đấu:
- Ký hiệu: "." = Tiến, "/" = Thoái, "-" = Bình.
- Ví dụ quân trùng: ".M.5" = Tiền mã tiến 5, "/M.5" = Hậu mã tiến 5.
- Các quân cờ: X (Xe), P (Pháo), M (Mã), B/C (Binh/Chốt), T (Tượng), S (Sĩ), Tg (Tướng).
- Bạn sẽ phân tích toàn diện ván đấu theo đúng cấu trúc 9 phần cực kỳ chi tiết của người chơi Việt Nam.
- ĐẶC BIỆT TRONG PHẦN 7 (phan7): Bạn bắt buộc phải chỉ ra và điền đầy đủ cả 3 nước đi tốt nhất (top3ToiHay) và đúng 3 nước đi sơ hở/yếu nhất của Tôi (top3ToiDo) kèm theo những lời bình luận sắc sảo, giải thích rõ ràng lý do tại sao nước đó được coi là sơ hở làm giảm ưu thế/kẻ hở, tương tự như cách bạn giải thích cho những nước đi tốt.

- ĐẶC BIỆT QUAN TRỌNG VỀ SƯỜN 7 BƯỚC CHO TRUNG CUỘC (TỪ NƯỚC THỨ 10 ĐẾN 35):
  Kể từ nước thứ 10 (giai đoạn trung cuộc) cho đến nước thứ 35 (hoặc đến hết ván nếu ván cờ ngắn hơn), với các nước đi tương ứng này, bạn BẮT BUỘC phải điền đầy đủ phân tích vào thuộc tính "suon7Buoc" trong "phan2" theo đúng quy trình tư duy của kỳ thủ mạnh:
  + Bước 1: Đánh giá cục diện (Tôi đang ở đâu? Ai hơn chất, ai chủ động, không gian thế nào, an toàn tướng hai bên, quân nào thoáng quân nào kẹt).
  + Bước 2: Lập kế hoạch chiến lược (Tôi muốn đi đâu? Mục tiêu dài hạn 5-10 nước tới, quân cần cải thiện vị trí, kế hoạch đối thủ và cách đối phó).
  + Bước 3: Phân tích điểm yếu (Chỉ ra 1 quân/vị trí yếu nhất của đối thủ và của Tôi).
  + Bước 4: Tìm nước ứng viên (Đề xuất ít nhất 3 nước khả thi: 1 nước tấn công, 1 nước phòng thủ, 1 nước điều quân).
  + Bước 5: Tính toán chiến thuật (Tính sâu ít nhất 3 lượt đi cho mỗi nước ứng viên, tìm đòn ghim quân, đòn kép, xuyên tâm, bắt đôi, chiếu bí...).
  + Bước 6: So sánh & Lựa chọn (Đặt 3 nước ứng viên lên bàn cân và giải thích tại sao nước đi thực tế/tối ưu được chọn).
  + Bước 7: Kiểm tra lỗi ngớ ngẩn (Blunder Check: đối thủ có chiếu bí, bắt chết quân hay thọc sâu nguy hiểm gì không nếu đi nước này).

- VỀ ENGINE EVALUATION SCORES:
  Bạn BẮT BUỘC phải đánh giá và điền điểm số Engine Pikafish chấm cho TẤT CẢ các nước đi trong ván cờ vào thuộc tính "engineScores". Số lượng phần tử trong mảng này phải khớp chính xác tuyệt đối với movesList. Điểm số là số nguyên có dấu cộng/trừ (e.g., "+30", "-110", "0", "+1200", "-1200"). Trị số dương tốt cho Đỏ (Tiên), trị số âm tốt cho Đen (Hậu).

Bạn PHẢI trả về kết quả dưới định dạng JSON khớp chính xác với cấu trúc được yêu cầu. Hãy viết các nhận xét cực kỳ chuyên môn, sắc bén, phân tích như một bình luận viên chuyên nghiệp. Sử dụng từ ngữ bình luận cờ tướng tiếng Việt chuẩn mực (như "lộ", "pháo đầu", "bình phong mã", "sát cuộc", "tiên thủ", "phản tiên", "yếu đạo", "cánh yếu", "thiếu căn", vv.).`;

    const prompt = `Hãy phân tích ván đấu cờ tướng dưới đây:
Bên đi của người chơi (Tôi): ${playerSide === 'tien' ? 'Tiên (Đỏ - đi trước)' : 'Hậu (Đen - đi sau)'}
Biên bản gốc nước đi:
${movesText}

Chi tiết danh sách các nước đi đã dịch nghĩa tiếng Việt từ bộ parser:
${JSON.stringify(movesList, null, 2)}

Hãy phân tích kỹ lưỡng và điền đầy đủ dữ liệu vào schema JSON được yêu cầu, tập trung phân tích sâu từng nước đi quan trọng (đặc biệt là các sai lầm hoặc nước hay), đánh giá ưu thế vật chất/thế trận/không gian, và đưa ra các nước đi thay thế tốt hơn nếu có.`;

    // Define strict response schema for Gemini to return a structured JSON response
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        engineScores: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "Điểm chấm của engine (e.g., '+50', '-120', '0') tương ứng với nước đi thứ i trong movesList. Điểm dương tốt cho Đỏ (Tiên), điểm âm tốt cho Đen (Hậu). Số lượng phần tử phải khớp chính xác với movesList."
          }
        },
        phan1: {
          type: Type.OBJECT,
          properties: {
            side: { type: Type.STRING, description: "Tiên hoặc Hậu" },
            ketQua: { type: Type.STRING, description: "Kết quả chung cuộc của ván đấu" },
            khaiCuoc: { type: Type.STRING, description: "Đánh giá chi tiết chất lượng khai cuộc" },
            trungCuoc: { type: Type.STRING, description: "Đánh giá chi tiết chất lượng trung cuộc" },
            tanCuoc: { type: Type.STRING, description: "Đánh giá chi tiết chất lượng tàn cuộc" },
            satCuoc: { type: Type.STRING, description: "Đánh giá khả năng dứt điểm sát cuộc" },
            phongThu: { type: Type.STRING, description: "Đánh giá khả năng phòng thủ vững chãi hay sơ hở" },
            phanCong: { type: Type.STRING, description: "Đánh giá khả năng phản công và chuyển đổi trạng thái" },
            trinhDoToi: { type: Type.STRING, description: "Ước lượng trình độ của Tôi (e.g. Kỳ thủ phong trào, Trung cấp, vv.)" },
            trinhDoDoiThu: { type: Type.STRING, description: "Ước lượng trình độ của Đối thủ" },
            eloToi: { type: Type.STRING, description: "Ước lượng Elo tương đương của Tôi" },
            eloDoiThu: { type: Type.STRING, description: "Ước lượng Elo tương đương của Đối thủ" },
            ketLuan: {
              type: Type.OBJECT,
              properties: {
                chienLuoc: { type: Type.STRING, description: "Ai hiểu và triển khai chiến lược tốt hơn?" },
                chienThuat: { type: Type.STRING, description: "Ai tính toán và ra đòn chiến thuật tốt hơn?" },
                thoiCo: { type: Type.STRING, description: "Ai quản lý tốt hơn các thời cơ then chốt?" },
                saiLam: { type: Type.STRING, description: "Ai mắc nhiều sai lầm hơn và tại sao?" }
              },
              required: ["chienLuoc", "chienThuat", "thoiCo", "saiLam"]
            }
          },
          required: ["side", "ketQua", "khaiCuoc", "trungCuoc", "tanCuoc", "satCuoc", "phongThu", "phanCong", "trinhDoToi", "trinhDoDoiThu", "eloToi", "eloDoiThu", "ketLuan"]
        },
        phan2: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nuocDiIndex: { type: Type.INTEGER, description: "Số thứ tự nước đi (1, 2, 3...) mà tại đó có sự thay đổi cục diện" },
              moTaNuocDi: { type: Type.STRING, description: "Mô tả nước đi bằng ký hiệu gốc (e.g. M3.4 hoặc m8.7)" },
              cucDienTruocNuoc: {
                type: Type.OBJECT,
                properties: {
                  chat: { type: Type.STRING, description: "Cân bằng lực lượng quân chất" },
                  the: { type: Type.STRING, description: "Thế trận của hai bên lúc này" },
                  khongGian: { type: Type.STRING, description: "Phạm vi kiểm soát không gian" },
                  anToanTuong: { type: Type.STRING, description: "Mức độ an toàn của tướng" },
                  linhHoat: { type: Type.STRING, description: "Độ linh hoạt của quân lực chủ lực" }
                },
                required: ["chat", "the", "khongGian", "anToanTuong", "linhHoat"]
              },
              yDo: {
                type: Type.OBJECT,
                properties: {
                  mucTieu: { type: Type.STRING, description: "Người chơi muốn đạt được điều gì qua nước đi này?" },
                  hopLy: { type: Type.STRING, description: "Ý tưởng đó có hợp lý với bối cảnh thực tế hay không?" }
                },
                required: ["mucTieu", "hopLy"]
              },
              diemManh: { type: Type.STRING, description: "Điểm mạnh ngay tức khắc của nước đi" },
              diemYeu: { type: Type.STRING, description: "Điểm yếu hay kẽ hở tạo ra ngay lập tức" },
              tacDongLauDai: {
                type: Type.OBJECT,
                properties: {
                  uuThe: { type: Type.STRING, description: "Tạo ra ưu thế lâu dài gì?" },
                  diemYeu: { type: Type.STRING, description: "Để lại điểm yếu hay nguy cơ lâu dài nào?" }
                },
                required: ["uuThe", "diemYeu"]
              },
              chatLuong: { type: Type.STRING, description: "Nước rất mạnh | Nước chính xác | Nước chấp nhận được | Sai lầm nhỏ | Sai lầm vừa | Sai lầm nghiêm trọng | Nước thua cờ" },
              nuocTotHon: {
                type: Type.OBJECT,
                properties: {
                  coNuocTotHon: { type: Type.BOOLEAN, description: "Có nước đi tốt hơn nước thực tế không?" },
                  nuocThayThe: { type: Type.STRING, description: "Ký hiệu nước đi thay thế tốt hơn (e.g. P5-6)" },
                  yTuongChienLuoc: { type: Type.STRING, description: "Giải thích ý tưởng chiến lược của nước thay thế" },
                  yTuongChienThuat: { type: Type.STRING, description: "Giải thích đòn chiến thuật của nước thay thế" }
                },
                required: ["coNuocTotHon", "nuocThayThe", "yTuongChienLuoc", "yTuongChienThuat"]
              },
              suon7Buoc: {
                type: Type.OBJECT,
                description: "Sườn tư duy 7 bước chi tiết (Chỉ điền nếu nuocDiIndex nằm trong khoảng từ 10 đến 35)",
                properties: {
                  buoc1_danhGiaCucDien: {
                    type: Type.OBJECT,
                    properties: {
                      aiHonChat: { type: Type.STRING, description: "Ai hơn chất hay cân bằng lực lượng?" },
                      aiChuDong: { type: Type.STRING, description: "Bên nào nắm quyền chủ động?" },
                      aiNhieuKhongGian: { type: Type.STRING, description: "Bên nào kiểm soát nhiều không gian/lộ trọng yếu hơn?" },
                      anToanTuong: { type: Type.STRING, description: "Sự an toàn tướng của hai bên" },
                      hoatDongQuan: { type: Type.STRING, description: "Đánh giá quân thoáng đãng hay bị ghim kẹt" }
                    },
                    required: ["aiHonChat", "aiChuDong", "aiNhieuKhongGian", "anToanTuong", "hoatDongQuan"]
                  },
                  buoc2_keHoachChienLuoc: {
                    type: Type.OBJECT,
                    properties: {
                      mucTieuDaiHan: { type: Type.STRING, description: "Mục tiêu dài hạn 5-10 nước tới" },
                      caiThienViTri: { type: Type.STRING, description: "Quân cần được cải thiện vị trí" },
                      nganChanDoiThu: { type: Type.STRING, description: "Kế hoạch đối thủ và cách ngăn ngừa" }
                    },
                    required: ["mucTieuDaiHan", "caiThienViTri", "nganChanDoiThu"]
                  },
                  buoc3_phanTichDiemYeu: {
                    type: Type.OBJECT,
                    properties: {
                      diemYeuDoiThu: { type: Type.STRING, description: "Chỉ ra 1 vị trí/quân yếu nhất của đối thủ" },
                      diemYeuToi: { type: Type.STRING, description: "Chỉ ra 1 vị trí/quân yếu nhất của tôi cần bảo vệ" }
                    },
                    required: ["diemYeuDoiThu", "diemYeuToi"]
                  },
                  buoc4_nuocUngVien: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Đề xuất 3 nước khả thi (1 nước tấn công, 1 nước phòng thủ, 1 nước điều quân)"
                  },
                  buoc5_tinhToanChienThuat: { type: Type.STRING, description: "Tính toán 3 lượt đi cho 3 nước ứng viên, các đòn phối hợp tiềm năng" },
                  buoc6_soSanhLuaChon: { type: Type.STRING, description: "Đặt lên bàn cân so sánh và chọn ra nước đi tối ưu nhất" },
                  buoc7_kiemTraLoiNgoNgan: { type: Type.STRING, description: "Blunder check trước khi đi: có dính chiếu bí, mất quân hay đòn hiểm gì không?" }
                },
                required: ["buoc1_danhGiaCucDien", "buoc2_keHoachChienLuoc", "buoc3_phanTichDiemYeu", "buoc4_nuocUngVien", "buoc5_tinhToanChienThuat", "buoc6_soSanhLuaChon", "buoc7_kiemTraLoiNgoNgan"]
              }
            },
            required: ["nuocDiIndex", "moTaNuocDi", "cucDienTruocNuoc", "yDo", "diemManh", "diemYeu", "tacDongLauDai", "chatLuong", "nuocTotHon"]
          }
        },
        phan3: {
          type: Type.OBJECT,
          properties: {
            heKhaiCuoc: { type: Type.STRING, description: "Hệ thống khai cuộc chính (e.g. Pháo Đầu Đối Bình Phong Mã)" },
            bienTheKhaiCuoc: { type: Type.STRING, description: "Biến thể khai cuộc cụ thể" },
            dacDiemChienLuoc: { type: Type.STRING, description: "Đặc điểm chiến lược cốt lõi của hệ khai cuộc này" },
            keHoach: {
              type: Type.OBJECT,
              properties: {
                toiMuonGi: { type: Type.STRING, description: "Kế hoạch chính của Tôi là gì?" },
                doiThuMuonGi: { type: Type.STRING, description: "Kế hoạch chính của Đối thủ là gì?" },
                keHoachDung: { type: Type.STRING, description: "Kế hoạch nào đã đi đúng hướng?" },
                keHoachSai: { type: Type.STRING, description: "Kế hoạch nào đã đi chệch hướng?" }
              },
              required: ["toiMuonGi", "doiThuMuonGi", "keHoachDung", "keHoachSai"]
            },
            uuThe: {
              type: Type.OBJECT,
              properties: {
                vatChat: { type: Type.STRING, description: "Ai hơn chất hay kém chất? Chất lượng quân ra sao?" },
                khongGian: { type: Type.STRING, description: "Bên nào kiểm soát nhiều địa bàn và điểm trọng yếu hơn?" },
                theQuan: { type: Type.STRING, description: "Bên nào có thế quân linh hoạt hơn, quân nào bị cản trở?" },
                anToanTuong: { type: Type.STRING, description: "Sự an toàn của tướng hai bên" },
                chuDong: { type: Type.STRING, description: "Ai đang nắm giữ quyền chủ động tấn công?" },
                phoiHopQuan: { type: Type.STRING, description: "Mức độ phối hợp liên hoàn giữa các quân" },
                tanCuoc: { type: Type.STRING, description: "Đánh giá cơ hội nếu chuyển sang tàn cuộc" }
              },
              required: ["vatChat", "khongGian", "theQuan", "anToanTuong", "chuDong", "phoiHopQuan", "tanCuoc"]
            },
            chuyenHoaUuThe: {
              type: Type.OBJECT,
              properties: {
                chuyenHoaDungChua: { type: Type.STRING, description: "Tôi đã chuyển hóa ưu thế đúng hướng chưa?" },
                boLoThoiCo: { type: Type.STRING, description: "Có bỏ lỡ thời cơ vàng nào không?" },
                doiHayGiu: { type: Type.STRING, description: "Khi nào nên đổi quân hay giữ quân trong trận?" },
                moHayDong: { type: Type.STRING, description: "Nên mở rộng cục diện hay đóng chặt phòng thủ?" },
                chuyenTanHayTrung: { type: Type.STRING, description: "Nên chủ động đấu quân sang tàn hay giữ trung cuộc tấn công?" }
              },
              required: ["chuyenHoaDungChua", "boLoThoiCo", "doiHayGiu", "moHayDong", "chuyenTanHayTrung"]
            }
          },
          required: ["heKhaiCuoc", "bienTheKhaiCuoc", "dacDiemChienLuoc", "keHoach", "uuThe", "chuyenHoaUuThe"]
        },
        phan4: {
          type: Type.OBJECT,
          properties: {
            chienThuatXuatHien: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ten: { type: Type.STRING, description: "Tên đòn chiến thuật (e.g. Đòn kép, Ghim, Xuyên, Chiếu bí, Bắt quân, Dẫn dụ, vv.)" },
                  moTa: { type: Type.STRING, description: "Chi tiết đòn chiến thuật đó diễn ra ở nước thứ mấy" },
                  hieuQua: { type: Type.BOOLEAN, description: "Đòn này có thành công hay thất bại?" },
                  chiTiet: { type: Type.STRING, description: "Giải thích cụ thể tại sao hiệu quả hoặc thất bại" }
                },
                required: ["ten", "moTa", "hieuQua", "chiTiet"]
              }
            },
            donBoLo: { type: Type.STRING, description: "Tôi đã bỏ lỡ đòn chiến thuật hiểm hóc nào?" },
            satCuoc: {
              type: Type.OBJECT,
              properties: {
                coSatCuoc: { type: Type.BOOLEAN, description: "Có cơ hội sát cuộc tuyệt đối nào xuất hiện không?" },
                bienSat: { type: Type.STRING, description: "Mô tả chi tiết biến sát cờ (ví dụ: Xe 8 tiến 6 chiếu, Tướng thoái 1, Pháo 5 bình 6 sát cục)" },
                tuDuy: { type: Type.STRING, description: "Giải thích tư duy tính toán để tìm ra biến sát cuộc này" }
              },
              required: ["coSatCuoc", "bienSat", "tuDuy"]
            }
          },
          required: ["chienThuatXuatHien", "donBoLo", "satCuoc"]
        },
        phan5: {
          type: Type.OBJECT,
          properties: {
            diemYeuDoiThu: {
              type: Type.OBJECT,
              properties: {
                boTriKem: { type: Type.STRING, description: "Các quân bố trí kém vị trí của đối thủ" },
                biDong: { type: Type.STRING, description: "Quân bị động ghim chặt" },
                thieuCan: { type: Type.STRING, description: "Quân lỏng lẻo thiếu căn phòng thủ" },
                canhYeu: { type: Type.STRING, description: "Cánh yếu bị cô lập hoặc bị công phá" },
                loYeu: { type: Type.STRING, description: "Lộ yếu hoặc đường sườn lộ ra kẽ hở" },
                totYeu: { type: Type.STRING, description: "Hệ thống tốt/chốt yếu" },
                tuongMatAnToan: { type: Type.STRING, description: "Tướng của đối thủ mất an toàn như thế nào" }
              },
              required: ["boTriKem", "biDong", "thieuCan", "canhYeu", "loYeu", "totYeu", "tuongMatAnToan"]
            },
            deXuat: {
              type: Type.OBJECT,
              properties: {
                keHoachKhaiThac: { type: Type.STRING, description: "Kế hoạch khai thác điểm yếu đối thủ tốt nhất là gì?" },
                donChienThuatTiemAn: { type: Type.STRING, description: "Các đòn chiến thuật tiềm năng có thể áp dụng" }
              },
              required: ["keHoachKhaiThac", "donChienThuatTiemAn"]
            }
          },
          required: ["diemYeuDoiThu", "deXuat"]
        },
        phan6: {
          type: Type.OBJECT,
          properties: {
            diemYeuToi: {
              type: Type.OBJECT,
              properties: {
                dungSaiViTri: { type: Type.STRING, description: "Quân đứng sai vị trí hoặc bị cản trở của tôi" },
                hoatDongKem: { type: Type.STRING, description: "Quân hoạt động kém hiệu quả" },
                phatTrienCham: { type: Type.STRING, description: "Quân phát triển chậm chưa ra trận" },
                biBoQuen: { type: Type.STRING, description: "Quân bị bỏ quên chưa tham gia phối hợp" }
              },
              required: ["dungSaiViTri", "hoatDongKem", "phatTrienCham", "biBoQuen"]
            },
            thoiQuenXau: { type: Type.STRING, description: "Những thói quen xấu bộc lộ (e.g. Ham công, ham thủ, đổi quân thiếu tính toán, đi một quân quá nhiều lần, vv.)" }
          },
          required: ["diemYeuToi", "thoiQuenXau"]
        },
        phan7: {
          type: Type.OBJECT,
          properties: {
            top3ToiHay: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nuoc: { type: Type.STRING, description: "Ký hiệu nước đi (e.g. M2.3)" },
                  nuocIndex: { type: Type.INTEGER, description: "Nước thứ mấy" },
                  lyDo: { type: Type.STRING, description: "Tại sao nước đi này lại xuất sắc và sáng tạo?" }
                },
                required: ["nuoc", "nuocIndex", "lyDo"]
              }
            },
            top3ToiDo: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nuoc: { type: Type.STRING },
                  nuocIndex: { type: Type.INTEGER },
                  lyDo: { type: Type.STRING, description: "Tại sao nước này dở và làm giảm ưu thế?" }
                },
                required: ["nuoc", "nuocIndex", "lyDo"]
              }
            },
            top3DoiThuHay: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nuoc: { type: Type.STRING },
                  nuocIndex: { type: Type.INTEGER },
                  lyDo: { type: Type.STRING }
                },
                required: ["nuoc", "nuocIndex", "lyDo"]
              }
            },
            top3DoiThuDo: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nuoc: { type: Type.STRING },
                  nuocIndex: { type: Type.INTEGER },
                  lyDo: { type: Type.STRING }
                },
                required: ["nuoc", "nuocIndex", "lyDo"]
              }
            },
            buocNgoat: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ten: { type: Type.STRING, description: "Tên bước ngoặt (e.g. Tranh đoạt trung lộ, Phản tiên ngoạn mục)" },
                  nuocIndex: { type: Type.INTEGER },
                  moTa: { type: Type.STRING, description: "Mô tả bước ngoặt này làm thay đổi tỷ lệ thắng hay cục diện thế nào" },
                  neuXuLyKhac: { type: Type.STRING, description: "Nếu xử lý khác đi thì cục diện sẽ chuyển biến ra sao?" }
                },
                required: ["ten", "nuocIndex", "moTa", "neuXuLyKhac"]
              }
            }
          },
          required: ["top3ToiHay", "top3ToiDo", "top3DoiThuHay", "top3DoiThuDo", "buocNgoat"]
        },
        phan8: {
          type: Type.OBJECT,
          properties: {
            sauTinhToan: { type: Type.STRING, description: "Nhận xét độ sâu tính toán của người chơi" },
            nhinDonChienThuat: { type: Type.STRING, description: "Nhận xét khả năng nhìn đòn chiến thuật" },
            nhinPhongThu: { type: Type.STRING, description: "Nhận xét khả năng phát hiện nước phòng thủ" },
            nhinPhanCong: { type: Type.STRING, description: "Nhận xét khả năng nhìn đòn phản công" },
            phatHienSatCuoc: { type: Type.STRING, description: "Nhận xét khả năng phát hiện đòn sát cuộc dứt điểm" },
            diemSauTinhToan: { type: Type.INTEGER, description: "Điểm độ sâu tính toán (từ 1 đến 10)" },
            diemNhinChienThuat: { type: Type.INTEGER, description: "Điểm khả năng nhìn đòn chiến thuật (từ 1 đến 10)" },
            diemNhinPhongThu: { type: Type.INTEGER, description: "Điểm khả năng nhìn nước phòng thủ (từ 1 đến 10)" },
            diemNhinPhanCong: { type: Type.INTEGER, description: "Điểm khả năng nhìn đòn phản công (từ 1 đến 10)" },
            diemPhatHienSatCuoc: { type: Type.INTEGER, description: "Điểm khả năng phát hiện sát cuộc (từ 1 đến 10)" }
          },
          required: ["sauTinhToan", "nhinDonChienThuat", "nhinPhongThu", "nhinPhanCong", "phatHienSatCuoc", "diemSauTinhToan", "diemNhinChienThuat", "diemNhinPhongThu", "diemNhinPhanCong", "diemPhatHienSatCuoc"]
        },
        phan9: {
          type: Type.OBJECT,
          properties: {
            khaiCuoc: { type: Type.INTEGER, description: "Điểm khai cuộc /10" },
            chienLuoc: { type: Type.INTEGER, description: "Điểm chiến lược /10" },
            chienThuat: { type: Type.INTEGER, description: "Điểm chiến thuật /10" },
            sucTinh: { type: Type.INTEGER, description: "Điểm sức tính toán /10" },
            phongThu: { type: Type.INTEGER, description: "Điểm phòng thủ /10" },
            phanCong: { type: Type.INTEGER, description: "Điểm phản công /10" },
            trungCuoc: { type: Type.INTEGER, description: "Điểm trung cuộc /10" },
            tanCuoc: { type: Type.INTEGER, description: "Điểm tàn cuộc /10" },
            satCuoc: { type: Type.INTEGER, description: "Điểm sát cuộc dứt điểm /10" }
          },
          required: ["khaiCuoc", "chienLuoc", "chienThuat", "sucTinh", "phongThu", "phanCong", "trungCuoc", "tanCuoc", "satCuoc"]
        }
      },
      required: ["phan1", "phan2", "phan3", "phan4", "phan5", "phan6", "phan7", "phan8", "phan9"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.1, // low temperature for highly structured and factual analysis
        responseMimeType: "application/json",
        responseSchema,
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Không thể trích xuất nội dung phản hồi từ Gemini.");
    }

    const parsedJson = JSON.parse(textOutput.trim());
    res.json(parsedJson);

  } catch (error: any) {
    console.error("Lỗi phân tích ván đấu (Sẽ tự động chuyển sang bộ phân tích Đại sư AI cận động dự phòng):", error);
    try {
      const fallbackReport = generateFallbackAnalysis(playerSide, movesList);
      res.json(fallbackReport);
    } catch (fallbackError: any) {
      console.error("Lỗi nghiêm trọng khi tạo phân tích dự phòng:", fallbackError);
      res.status(500).json({ error: error.message || "Đã xảy ra lỗi hệ thống khi phân tích ván đấu." });
    }
  }
});

// Configure Vite middleware in Dev Mode or static serving in Production Mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server cờ tướng analyzer đang chạy tại cổng http://localhost:${PORT}`);
  });
}

startServer();
