import React, { useState } from 'react';
import { Shield, Target, AlertTriangle, Lightbulb, TrendingUp, Trophy, User, Zap, Sparkles, HelpCircle } from 'lucide-react';

interface AnalysisData {
  phan1: {
    side: string;
    ketQua: string;
    khaiCuoc: string;
    trungCuoc: string;
    tanCuoc: string;
    satCuoc: string;
    phongThu: string;
    phanCong: string;
    trinhDoToi: string;
    trinhDoDoiThu: string;
    eloToi: string;
    eloDoiThu: string;
    ketLuan: {
      chienLuoc: string;
      chienThuat: string;
      thoiCo: string;
      saiLam: string;
    };
  };
  phan2: Array<{
    nuocDiIndex: number;
    moTaNuocDi: string;
    cucDienTruocNuoc: {
      chat: string;
      the: string;
      khongGian: string;
      anToanTuong: string;
      linhHoat: string;
    };
    yDo: {
      mucTieu: string;
      hopLy: string;
    };
    diemManh: string;
    diemYeu: string;
    tacDongLauDai: {
      uuThe: string;
      diemYeu: string;
    };
    chatLuong: string;
    chatQuality?: string;
    nuocTotHon: {
      coNuocTotHon: boolean;
      nuocThayThe: string;
      yTuongChienLuoc: string;
      yTuongChienThuat: string;
    };
    suon7Buoc?: {
      buoc1_danhGiaCucDien: {
        aiHonChat: string;
        aiChuDong: string;
        aiNhieuKhongGian: string;
        anToanTuong: string;
        hoatDongQuan: string;
      };
      buoc2_keHoachChienLuoc: {
        mucTieuDaiHan: string;
        caiThienViTri: string;
        nganChanDoiThu: string;
      };
      buoc3_phanTichDiemYeu: {
        diemYeuDoiThu: string;
        diemYeuToi: string;
      };
      buoc4_nuocUngVien: string[];
      buoc5_tinhToanChienThuat: string;
      buoc6_soSanhLuaChon: string;
      buoc7_kiemTraLoiNgoNgan: string;
    };
  }>;
  phan3: {
    heKhaiCuoc: string;
    bienTheKhaiCuoc: string;
    dacDiemChienLuoc: string;
    keHoach: {
      toiMuonGi: string;
      doiThuMuonGi: string;
      keHoachDung: string;
      keHoachSai: string;
    };
    uuThe: {
      vatChat: string;
      khongGian: string;
      theQuan: string;
      anToanTuong: string;
      chuDong: string;
      phoiHopQuan: string;
      tanCuoc: string;
    };
    chuyenHoaUuThe: {
      chuyenHoaDungChua: string;
      boLoThoiCo: string;
      doiHayGiu: string;
      moHayDong: string;
      chuyenTanHayTrung: string;
    };
  };
  phan4: {
    chienThuatXuatHien: Array<{
      ten: string;
      moTa: string;
      hieuQua: boolean;
      chiTiet: string;
    }>;
    donBoLo: string;
    satCuoc: {
      coSatCuoc: boolean;
      bienSat: string;
      tuDuy: string;
    };
  };
  phan5: {
    diemYeuDoiThu: {
      boTriKem: string;
      biDong: string;
      thieuCan: string;
      canhYeu: string;
      loYeu: string;
      totYeu: string;
      tuongMatAnToan: string;
    };
    deXuat: {
      keHoachKhaiThac: string;
      donChienThuatTiemAn: string;
    };
  };
  phan6: {
    diemYeuToi: {
      dungSaiViTri: string;
      hoatDongKem: string;
      phatTrienCham: string;
      biBoQuen: string;
    };
    thoiQuenXau: string;
  };
  phan7: {
    top3ToiHay: Array<{ nuoc: string; nuocIndex: number; lyDo: string }>;
    top3ToiDo: Array<{ nuoc: string; nuocIndex: number; lyDo: string }>;
    top3DoiThuHay: Array<{ nuoc: string; nuocIndex: number; lyDo: string }>;
    top3DoiThuDo: Array<{ nuoc: string; nuocIndex: number; lyDo: string }>;
    buocNgoat: Array<{ ten: string; nuocIndex: number; moTa: string; neuXuLyKhac: string }>;
  };
  phan8: {
    sauTinhToan: string;
    nhinDonChienThuat: string;
    nhinPhongThu: string;
    nhinPhanCong: string;
    phatHienSatCuoc: string;
    diemSauTinhToan: number;
    diemNhinChienThuat: number;
    diemNhinPhongThu: number;
    diemNhinPhanCong: number;
    diemPhatHienSatCuoc: number;
  };
  phan9: {
    khaiCuoc: number;
    chienLuoc: number;
    chienThuat: number;
    sucTinh: number;
    phongThu: number;
    phanCong: number;
    trungCuoc: number;
    tanCuoc: number;
    satCuoc: number;
  };
}

interface AnalysisReportProps {
  data: AnalysisData;
  onJumpToMove: (index: number) => void;
}

export const AnalysisReport: React.FC<AnalysisReportProps> = ({ data, onJumpToMove }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'moments' | 'strategy' | 'weakness'>('overview');

  const getQualityBadgeClass = (quality: string) => {
    quality = quality.toLowerCase();
    if (quality.includes('rất mạnh') || quality.includes('xuất sắc')) {
      return 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800';
    }
    if (quality.includes('chính xác') || quality.includes('tốt')) {
      return 'bg-blue-100 dark:bg-blue-950/40 text-blue-800 dark:text-blue-400 border border-blue-200 dark:border-blue-800';
    }
    if (quality.includes('chấp nhận')) {
      return 'bg-slate-100 dark:bg-slate-800/60 text-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700';
    }
    if (quality.includes('nhỏ')) {
      return 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-800 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800';
    }
    if (quality.includes('vừa')) {
      return 'bg-orange-100 dark:bg-orange-950/40 text-orange-800 dark:text-orange-400 border border-orange-200 dark:border-orange-800';
    }
    return 'bg-red-100 dark:bg-red-950/40 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800'; // blunders & game losing
  };

  return (
    <div className="w-full flex flex-col">
      {/* On-Screen Tabbed View */}
      <div className="w-full bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col print:hidden">
      {/* Tab bar header */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-2 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Trophy size={16} />
          Tổng Quan & Điểm Số
        </button>
        <button
          onClick={() => setActiveTab('moments')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'moments'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles size={16} />
          Thời Điểm Then Chốt
        </button>
        <button
          onClick={() => setActiveTab('strategy')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'strategy'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Target size={16} />
          Chiến Thuật & Khai Cuộc
        </button>
        <button
          onClick={() => setActiveTab('weakness')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'weakness'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <AlertTriangle size={16} />
          Phân Tích Điểm Yếu
        </button>
      </div>

      <div className="p-6 flex-1 max-h-[600px] overflow-y-auto">
        {/* ==================== TAB 1: OVERVIEW ==================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* Player Info & ELO estimates */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
                  <User size={24} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">BÊN THI ĐẤU CỦA TÔI</div>
                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                    {data.phan1.side} ({data.phan1.side === 'Tiên' ? 'Đỏ đi trước' : 'Đen đi sau'})
                  </div>
                </div>
              </div>

              <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600">
                  <Trophy size={24} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">ƯỚC LƯỢNG TRÌNH ĐỘ (ELO)</div>
                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                    Tôi: <span className="text-blue-600 dark:text-blue-400">{data.phan1.eloToi}</span> ({data.phan1.trinhDoToi})
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    Đối thủ: <span className="font-semibold">{data.phan1.eloDoiThu}</span> ({data.phan1.trinhDoDoiThu})
                  </div>
                </div>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-5 flex items-center gap-4 md:col-span-2 lg:col-span-1">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                  <Zap size={24} />
                </div>
                <div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">KẾT QUẢ VÁN ĐẤU</div>
                  <div className="text-base font-bold text-slate-800 dark:text-slate-100 mt-0.5 leading-tight">
                    {data.phan1.ketQua}
                  </div>
                </div>
              </div>
            </div>

            {/* Part 9: Score report card */}
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <TrendingUp size={20} className="text-amber-600" />
                Đánh Giá Kỹ Năng Cá Nhân (Hệ 10)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  { label: 'Khai cuộc', score: data.phan9.khaiCuoc, color: 'bg-indigo-500', icon: '🚀' },
                  { label: 'Trung cuộc', score: data.phan9.trungCuoc, color: 'bg-emerald-500', icon: '⚔️' },
                  { label: 'Tàn cuộc', score: data.phan9.tanCuoc, color: 'bg-amber-500', icon: '👑' },
                  { label: 'Chiến thuật', score: data.phan9.chienThuat, color: 'bg-pink-500', icon: '🪄' },
                  { label: 'Chiến lược', score: data.phan9.chienLuoc, color: 'bg-blue-500', icon: '🗺️' },
                  { label: 'Sức tính toán', score: data.phan9.sucTinh, color: 'bg-purple-500', icon: '🧠' },
                  { label: 'Phòng thủ', score: data.phan9.phongThu, color: 'bg-teal-500', icon: '🛡️' },
                  { label: 'Phản công', score: data.phan9.phanCong, color: 'bg-orange-500', icon: '⚡' },
                  { label: 'Sát cuộc', score: data.phan9.satCuoc, color: 'bg-red-500', icon: '🎯' },
                ].map((item, index) => (
                  <div key={`score-${index}`} className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-2 select-none">
                      <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <span className="text-base">{item.icon}</span>
                        {item.label}
                      </span>
                      <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100">{item.score}/10</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-1000`}
                        style={{ width: `${item.score * 10}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quality Summary Paragraphs */}
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-6 border border-slate-100 dark:border-slate-800/80 space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
                <Shield size={18} className="text-amber-600" />
                Đánh Giá Đơn Cục Bộ
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Khai cuộc: </span>
                  <span className="text-slate-600 dark:text-slate-400">{data.phan1.khaiCuoc}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Trung cuộc: </span>
                  <span className="text-slate-600 dark:text-slate-400">{data.phan1.trungCuoc}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Tàn cuộc: </span>
                  <span className="text-slate-600 dark:text-slate-400">{data.phan1.tanCuoc}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Sát cuộc: </span>
                  <span className="text-slate-600 dark:text-slate-400">{data.phan1.satCuoc}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Phòng thủ: </span>
                  <span className="text-slate-600 dark:text-slate-400">{data.phan1.phongThu}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Phản công: </span>
                  <span className="text-slate-600 dark:text-slate-400">{data.phan1.phanCong}</span>
                </div>
              </div>
            </div>

            {/* Part 1 Conclusions */}
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <HelpCircle size={20} className="text-amber-600" />
                Kết Luận Toàn Cục
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-white dark:bg-slate-950">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    Hiểu Biết Chiến Lược
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {data.phan1.ketLuan.chienLuoc}
                  </p>
                </div>
                <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-white dark:bg-slate-950">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    Đòn Bẩy Chiến Thuật
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {data.phan1.ketLuan.chienThuat}
                  </p>
                </div>
                <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-white dark:bg-slate-950">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    Quản Lý Thời Cơ
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {data.phan1.ketLuan.thoiCo}
                  </p>
                </div>
                <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-white dark:bg-slate-950">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    Sai Lầm & Biến Số
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {data.phan1.ketLuan.saiLam}
                  </p>
                </div>
              </div>
            </div>

            {/* Part 8 detailed calculative analysis */}
            <div className="bg-amber-600/5 border border-amber-600/10 p-6 rounded-2xl">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-3 flex items-center gap-1.5">
                <Zap size={18} className="text-amber-600" />
                Đánh Giá Sức Tính & Sát Pháp
              </h3>
              <div className="space-y-4 text-sm">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Độ sâu tính toán: </span>
                  <span className="text-slate-600 dark:text-slate-400 leading-relaxed">{data.phan8.sauTinhToan}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Phát hiện đòn chiến thuật: </span>
                  <span className="text-slate-600 dark:text-slate-400 leading-relaxed">{data.phan8.nhinDonChienThuat}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Nhạy bén phòng thủ: </span>
                  <span className="text-slate-600 dark:text-slate-400 leading-relaxed">{data.phan8.nhinPhongThu}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Ý đồ phản công: </span>
                  <span className="text-slate-600 dark:text-slate-400 leading-relaxed">{data.phan8.nhinPhanCong}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Tư duy dứt điểm (Sát pháp): </span>
                  <span className="text-slate-600 dark:text-slate-400 leading-relaxed">{data.phan8.phatHienSatCuoc}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: CRITICAL MOMENTS ==================== */}
        {activeTab === 'moments' && (
          <div className="space-y-8 animate-fade-in">
            {/* Part 7: Turning points first */}
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <TrendingUp size={20} className="text-amber-600" />
                3 Bước Ngoặt Lớn Nhất Ván Đấu
              </h3>
              <div className="space-y-4">
                {data.phan7.buocNgoat.map((item, index) => (
                  <div key={`turnpoint-${index}`} className="border border-slate-100 dark:border-slate-800 rounded-2xl p-5 bg-slate-50/50 dark:bg-slate-900/20 relative group">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-amber-600 text-white font-mono flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-100 text-base">{item.ten}</span>
                      </div>
                      <button
                        onClick={() => onJumpToMove((item.nuocIndex - 1) * 2)}
                        className="text-xs bg-amber-600/10 text-amber-700 dark:text-amber-400 font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-600 hover:text-white transition-all cursor-pointer self-start sm:self-center"
                      >
                        Đến Nước Thứ {item.nuocIndex} trên Bàn Cờ
                      </button>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Biến cố:</span> {item.moTa}
                      </p>
                      <p className="text-amber-800 dark:text-amber-400 bg-amber-500/5 p-3 rounded-xl border border-amber-500/10">
                        <span className="font-bold">Nhận xét chuyên môn:</span> {item.neuXuLyKhac}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Part 2: Detailed crucial moments timeline */}
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <Sparkles size={20} className="text-amber-600" />
                Phân Tích Chi Tiết Từng Thời Điểm Then Chốt
              </h3>
              
              <div className="space-y-6">
                {data.phan2.map((moment, idx) => (
                  <div key={`moment-box-${idx}`} className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm bg-white dark:bg-slate-950">
                    {/* Header */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-amber-600 text-white rounded-lg font-mono font-bold text-sm">
                          Nước {moment.nuocDiIndex}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-base">
                          {moment.moTaNuocDi}
                        </span>
                        <span className={`px-2.5 py-0.5 border text-xs font-bold rounded-full ${getQualityBadgeClass(moment.chatQuality || moment.chatLuong)}`}>
                          {moment.chatQuality || moment.chatLuong}
                        </span>
                      </div>
                      <button
                        onClick={() => onJumpToMove((moment.nuocDiIndex - 1) * 2)}
                        className="text-xs bg-amber-600 text-white font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-700 transition-all cursor-pointer self-start sm:self-center"
                      >
                        Xem Trên Bàn Cờ
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-4 text-sm">
                      {/* Sub-grid of evaluation */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                        <div>
                          <div className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-1">CỤC DIỆN TRƯỚC NƯỚC ĐI</div>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
                            <li><span className="font-semibold text-slate-700 dark:text-slate-300">Vật chất:</span> {moment.cucDienTruocNuoc.chat}</li>
                            <li><span className="font-semibold text-slate-700 dark:text-slate-300">Thế trận:</span> {moment.cucDienTruocNuoc.the}</li>
                            <li><span className="font-semibold text-slate-700 dark:text-slate-300">Không gian:</span> {moment.cucDienTruocNuoc.khongGian}</li>
                            <li><span className="font-semibold text-slate-700 dark:text-slate-300">An toàn tướng:</span> {moment.cucDienTruocNuoc.anToanTuong}</li>
                            <li><span className="font-semibold text-slate-700 dark:text-slate-300">Linh hoạt:</span> {moment.cucDienTruocNuoc.linhHoat}</li>
                          </ul>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-1">Ý ĐỒ CHIẾN THUẬT</div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Mục tiêu:</span> {moment.yDo.mucTieu}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Độ hợp lý:</span> {moment.yDo.hopLy}
                          </p>
                        </div>
                      </div>

                      {/* Strengths & Weaknesses */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl">
                          <div className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1 mb-1">
                            <Lightbulb size={14} /> Điểm Mạnh
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{moment.diemManh}</p>
                        </div>
                        <div className="bg-rose-500/5 border border-rose-500/10 p-3 rounded-xl">
                          <div className="font-bold text-rose-800 dark:text-rose-400 flex items-center gap-1 mb-1">
                            <AlertTriangle size={14} /> Kẽ Hở Tạo Ra
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{moment.diemYeu}</p>
                        </div>
                      </div>

                      {/* Long term impact */}
                      <div className="bg-blue-500/5 border border-blue-500/10 p-3 rounded-xl">
                        <div className="font-bold text-blue-800 dark:text-blue-400 flex items-center gap-1 mb-1">
                          <TrendingUp size={14} /> Tác Động Lâu Dài
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Uu thế lâu dài:</span> {moment.tacDongLauDai.uuThe}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Nguy cơ/Điểm yếu lâu dài:</span> {moment.tacDongLauDai.diemYeu}
                        </p>
                      </div>

                      {/* Better alternatives */}
                      {moment.nuocTotHon.coNuocTotHon && (
                        <div className="bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl">
                          <div className="font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1 mb-2">
                            <Sparkles size={14} className="text-amber-600" /> Nước Đi Tối Ưu Hơn Thay Thế: <span className="font-mono bg-amber-600 text-white px-2 py-0.5 rounded text-xs ml-1">{moment.nuocTotHon.nuocThayThe}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Ý tưởng chiến lược:</span> {moment.nuocTotHon.yTuongChienLuoc}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Đòn chiến thuật:</span> {moment.nuocTotHon.yTuongChienThuat}
                          </p>
                        </div>
                      )}

                      {/* Sườn Tư Duy 7 Bước cho Trung Cuộc [10 - 35] */}
                      {moment.suon7Buoc && (
                        <div className="mt-4 border-t border-dashed border-slate-200 dark:border-slate-800 pt-4 space-y-4">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
                            <h4 className="font-bold text-amber-600 dark:text-amber-500 text-sm tracking-tight uppercase">
                              Quy Trình Tư Duy 7 Bước Kỳ Thủ Mạnh (Trung Cuộc)
                            </h4>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Bước 1 */}
                            <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
                              <span className="text-xs font-bold text-amber-600 dark:text-amber-500 block mb-2">
                                BƯỚC 1. ĐÁNH GIÁ CỤC DIỆN (TÔI ĐANG Ở ĐÂU?)
                              </span>
                              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                                <li><strong className="text-slate-700 dark:text-slate-300">Hơn chất:</strong> {moment.suon7Buoc.buoc1_danhGiaCucDien.aiHonChat}</li>
                                <li><strong className="text-slate-700 dark:text-slate-300">Chủ động:</strong> {moment.suon7Buoc.buoc1_danhGiaCucDien.aiChuDong}</li>
                                <li><strong className="text-slate-700 dark:text-slate-300">Không gian:</strong> {moment.suon7Buoc.buoc1_danhGiaCucDien.aiNhieuKhongGian}</li>
                                <li><strong className="text-slate-700 dark:text-slate-300">Tướng an toàn:</strong> {moment.suon7Buoc.buoc1_danhGiaCucDien.anToanTuong}</li>
                                <li><strong className="text-slate-700 dark:text-slate-300">Hoạt động quân:</strong> {moment.suon7Buoc.buoc1_danhGiaCucDien.hoatDongQuan}</li>
                              </ul>
                            </div>

                            {/* Bước 2 */}
                            <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
                              <span className="text-xs font-bold text-amber-600 dark:text-amber-500 block mb-2">
                                BƯỚC 2. LẬP KẾ HOẠCH CHIẾN LƯỢC (TÔI MUỐN ĐI ĐÂU?)
                              </span>
                              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                                <li><strong className="text-slate-700 dark:text-slate-300">Mục tiêu dài hạn:</strong> {moment.suon7Buoc.buoc2_keHoachChienLuoc.mucTieuDaiHan}</li>
                                <li><strong className="text-slate-700 dark:text-slate-300">Cải thiện vị trí quân:</strong> {moment.suon7Buoc.buoc2_keHoachChienLuoc.caiThienViTri}</li>
                                <li><strong className="text-slate-700 dark:text-slate-300">Ngăn chặn đối thủ:</strong> {moment.suon7Buoc.buoc2_keHoachChienLuoc.nganChanDoiThu}</li>
                              </ul>
                            </div>

                            {/* Bước 3 */}
                            <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
                              <span className="text-xs font-bold text-amber-600 dark:text-amber-500 block mb-2">
                                BƯỚC 3. PHÂN TÍCH ĐIỂM YẾU
                              </span>
                              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                                <li><strong className="text-slate-700 dark:text-slate-300">Sơ hở đối thủ:</strong> {moment.suon7Buoc.buoc3_phanTichDiemYeu.diemYeuDoiThu}</li>
                                <li><strong className="text-slate-700 dark:text-slate-300">Sơ hở của tôi:</strong> {moment.suon7Buoc.buoc3_phanTichDiemYeu.diemYeuToi}</li>
                              </ul>
                            </div>

                            {/* Bước 4 */}
                            <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
                              <span className="text-xs font-bold text-amber-600 dark:text-amber-500 block mb-2">
                                BƯỚC 4. NƯỚC ĐI ỨNG VIÊN (CANDIDATE MOVES)
                              </span>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {moment.suon7Buoc.buoc4_nuocUngVien.map((candidate, cIdx) => (
                                  <span key={cIdx} className="px-2.5 py-1 bg-amber-500/10 text-amber-800 dark:text-amber-400 font-mono font-bold text-xs rounded-lg border border-amber-500/20">
                                    {candidate}
                                  </span>
                                ))}
                              </div>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 leading-tight">
                                * Gồm đề xuất: 1 nước tấn công, 1 nước phòng thủ, và 1 nước điều quân giữ vị trí.
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3">
                            {/* Bước 5 */}
                            <div className="bg-blue-500/5 p-4 rounded-xl border border-blue-500/10">
                              <span className="text-xs font-bold text-blue-700 dark:text-blue-400 block mb-1.5 uppercase">
                                BƯỚC 5. TÍNH TOÁN CHIẾN THUẬT (TACTICS SÂU 3 LƯỢT)
                              </span>
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                {moment.suon7Buoc.buoc5_tinhToanChienThuat}
                              </p>
                            </div>

                            {/* Bước 6 */}
                            <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 block mb-1.5 uppercase">
                                BƯỚC 6. SO SÁNH & LỰA CHỌN TỐI ƯU
                              </span>
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                {moment.suon7Buoc.buoc6_soSanhLuaChon}
                              </p>
                            </div>

                            {/* Bước 7 */}
                            <div className="bg-rose-500/5 p-4 rounded-xl border border-rose-500/10">
                              <span className="text-xs font-bold text-rose-700 dark:text-rose-400 block mb-1.5 uppercase">
                                BƯỚC 7. KIỂM TRA LỖI NGỚ NGẨN (BLUNDER CHECK)
                              </span>
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                                {moment.suon7Buoc.buoc7_kiemTraLoiNgoNgan}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TOP 3 Moves of Me & Opponent */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/10">
                <h4 className="font-bold text-emerald-800 dark:text-emerald-400 text-sm mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <Trophy size={16} /> TOP NƯỚC ĐI TỐT NHẤT CỦA TÔI
                </h4>
                <div className="space-y-3">
                  {data.phan7.top3ToiHay.map((item, index) => (
                    <div key={`mygood-${index}`} className="text-xs bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">Nước {item.nuocIndex}: {item.nuoc}</span>
                        <button
                          onClick={() => onJumpToMove((item.nuocIndex - 1) * 2)}
                          className="text-[10px] text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded hover:bg-amber-600 hover:text-white transition-all cursor-pointer"
                        >
                          Xem
                        </button>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{item.lyDo}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/10">
                <h4 className="font-bold text-rose-800 dark:text-rose-400 text-sm mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <AlertTriangle size={16} /> TOP NƯỚC ĐI SƠ HỞ NHẤT CỦA TÔI
                </h4>
                <div className="space-y-3">
                  {data.phan7.top3ToiDo.map((item, index) => (
                    <div key={`mybad-${index}`} className="text-xs bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold font-mono text-rose-700 dark:text-rose-400">Nước {item.nuocIndex}: {item.nuoc}</span>
                        <button
                          onClick={() => onJumpToMove((item.nuocIndex - 1) * 2)}
                          className="text-[10px] text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded hover:bg-amber-600 hover:text-white transition-all cursor-pointer"
                        >
                          Xem
                        </button>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{item.lyDo}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/10">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <Trophy size={16} /> NƯỚC ĐI TỐT CỦA ĐỐI THỦ
                </h4>
                <div className="space-y-3">
                  {data.phan7.top3DoiThuHay.map((item, index) => (
                    <div key={`oppgood-${index}`} className="text-xs bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold font-mono text-indigo-700 dark:text-indigo-400">Nước {item.nuocIndex}: {item.nuoc}</span>
                        <button
                          onClick={() => onJumpToMove((item.nuocIndex - 1) * 2 + 1)}
                          className="text-[10px] text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded hover:bg-amber-600 hover:text-white transition-all cursor-pointer"
                        >
                          Xem
                        </button>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{item.lyDo}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/10">
                <h4 className="font-bold text-orange-800 dark:text-orange-400 text-sm mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <AlertTriangle size={16} /> NƯỚC ĐI YẾU CỦA ĐỐI THỦ
                </h4>
                <div className="space-y-3">
                  {data.phan7.top3DoiThuDo.map((item, index) => (
                    <div key={`oppbad-${index}`} className="text-xs bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold font-mono text-orange-700 dark:text-orange-400">Nước {item.nuocIndex}: {item.nuoc}</span>
                        <button
                          onClick={() => onJumpToMove((item.nuocIndex - 1) * 2 + 1)}
                          className="text-[10px] text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded hover:bg-amber-600 hover:text-white transition-all cursor-pointer"
                        >
                          Xem
                        </button>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{item.lyDo}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: TACTICS & OPENINGS ==================== */}
        {activeTab === 'strategy' && (
          <div className="space-y-8 animate-fade-in">
            {/* Opening system description */}
            <div className="bg-amber-600/5 border border-amber-600/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2">
                <Sparkles size={18} className="text-amber-600" />
                Hệ Thống Khai Cuộc Trận Pháp
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Trận hình chủ lực: </span>
                  <span className="text-slate-600 dark:text-slate-400">{data.phan3.heKhaiCuoc}</span>
                </div>
                {data.phan3.bienTheKhaiCuoc && (
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300">Biến thể cụ thể: </span>
                    <span className="text-slate-600 dark:text-slate-400">{data.phan3.bienTheKhaiCuoc}</span>
                  </div>
                )}
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Đặc điểm chiến lược: </span>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-1">{data.phan3.dacDiemChienLuoc}</p>
                </div>
              </div>
            </div>

            {/* Tactical executions list */}
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <Shield size={20} className="text-amber-600" />
                Các Đòn Chiến Thuật Xuất Hiện Trong Ván
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.phan4.chienThuatXuatHien.map((tact, idx) => (
                  <div key={`tact-${idx}`} className="border border-slate-100 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-900/10">
                    <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/80 pb-2 mb-2">
                      <span className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-600" />
                        {tact.ten}
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        tact.hieuQua
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                      }`}>
                        {tact.hieuQua ? 'Hiệu Quả' : 'Thất Bại'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <span className="font-bold">Mô tả:</span> {tact.moTa}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="font-bold">Đánh giá:</span> {tact.chiTiet}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tactical blunders and mating opportunities */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-rose-500/5 border border-rose-500/10 p-5 rounded-2xl text-sm">
                <h4 className="font-bold text-rose-800 dark:text-rose-400 text-sm flex items-center gap-1.5 border-b border-rose-500/10 pb-2 mb-3">
                  <AlertTriangle size={16} /> ĐÒN CHIẾN THUẬT BỊ BỎ LỠ
                </h4>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
                  {data.phan4.donBoLo || "Chúc mừng! Bạn đã không bỏ lỡ đòn chiến thuật lớn nào đáng kể."}
                </p>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl text-sm">
                <h4 className="font-bold text-emerald-800 dark:text-emerald-400 text-sm flex items-center gap-1.5 border-b border-emerald-500/10 pb-2 mb-3">
                  <Target size={16} /> CƠ HỘI SÁT CUỘC (SÁT PHÁP)
                </h4>
                {data.phan4.satCuoc.coSatCuoc ? (
                  <div className="space-y-2 text-xs">
                    <p className="text-slate-600 dark:text-slate-400">
                      <span className="font-bold text-emerald-800 dark:text-emerald-400">Biến sát cờ:</span> {data.phan4.satCuoc.bienSat}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      <span className="font-bold">Tư duy đứt điểm:</span> {data.phan4.satCuoc.tuDuy}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
                    Không xuất hiện cơ hội sát cuộc tuyệt đối trong ván đấu này. Thế trận phát triển theo hướng điều quân chiến lược chậm rãi.
                  </p>
                )}
              </div>
            </div>

            {/* Strategic Plans Comparison */}
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <Target size={20} className="text-amber-600" />
                So Sánh Kế Hoạch Hai Bên & Chuyển Hóa Ưu Thế
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-white dark:bg-slate-950">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    Kế hoạch của Tôi
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {data.phan3.keHoach.toiMuonGi}
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 bg-emerald-500/5 p-2 rounded-xl">
                    <span className="font-bold">Điểm đúng hướng:</span> {data.phan3.keHoach.keHoachDung}
                  </p>
                </div>
                <div className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl bg-white dark:bg-slate-950">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    Kế hoạch của Đối Thủ
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {data.phan3.keHoach.doiThuMuonGi}
                  </p>
                  <p className="text-xs text-rose-700 dark:text-rose-400 mt-2 bg-rose-500/5 p-2 rounded-xl">
                    <span className="font-bold">Kế hoạch chệch hướng:</span> {data.phan3.keHoach.keHoachSai}
                  </p>
                </div>
              </div>
            </div>

            {/* Transition of Advantages */}
            <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-3 flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                <TrendingUp size={16} /> BÌNH LUẬN CHUYỂN HÓA ƯU THẾ
              </h4>
              <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <p>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Đã chuyển hóa đúng chưa?</span> {data.phan3.chuyenHoaUuThe.chuyenHoaDungChua}
                </p>
                <p>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Thời cơ bị bỏ lỡ:</span> {data.phan3.chuyenHoaUuThe.boLoThoiCo}
                </p>
                <p>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Nên đổi quân hay giữ quân?</span> {data.phan3.chuyenHoaUuThe.doiHayGiu}
                </p>
                <p>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Nên mở rộng hay thu hẹp cuộc diện?</span> {data.phan3.chuyenHoaUuThe.moHayDong}
                </p>
                <p>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Nên chuyển tàn hay giữ trung cuộc?</span> {data.phan3.chuyenHoaUuThe.chuyenTanHayTrung}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: WEAKNESSES ==================== */}
        {activeTab === 'weakness' && (
          <div className="space-y-8 animate-fade-in">
            {/* My weaknesses */}
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-6 bg-slate-50/50 dark:bg-slate-900/10">
              <h3 className="text-lg font-bold text-rose-800 dark:text-rose-400 mb-4 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                <AlertTriangle size={18} />
                Điểm Yếu Bộc Lộ Của Tôi
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">Vị trí quân trên bàn cờ</h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Quân đứng sai vị trí:</span> {data.phan6.diemYeuToi.dungSaiViTri}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Quân hoạt động yếu:</span> {data.phan6.diemYeuToi.hoatDongKem}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Chậm triển khai lực lượng:</span> {data.phan6.diemYeuToi.phatTrienCham}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Quân bị bỏ quên:</span> {data.phan6.diemYeuToi.biBoQuen}</li>
                  </ul>
                </div>
                <div className="bg-rose-500/5 p-4 rounded-xl border border-rose-500/10">
                  <h4 className="font-bold text-rose-900 dark:text-rose-400 mb-1.5 flex items-center gap-1">
                    <AlertTriangle size={14} /> Thói Quen Cần Khắc Phục
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {data.phan6.thoiQuenXau}
                  </p>
                </div>
              </div>
            </div>

            {/* Opponent's weaknesses */}
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-6 bg-slate-50/50 dark:bg-slate-900/10">
              <h3 className="text-lg font-bold text-indigo-800 dark:text-indigo-400 mb-4 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                <Target size={18} />
                Sơ Hở Của Đối Thủ
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">Quân sườn & Lực lượng mỏng</h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Bố trí kém:</span> {data.phan5.diemYeuDoiThu.boTriKem}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Bị động:</span> {data.phan5.diemYeuDoiThu.biDong}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Thiếu căn liên kết:</span> {data.phan5.diemYeuDoiThu.thieuCan}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Cánh yếu bị lộ:</span> {data.phan5.diemYeuDoiThu.canhYeu}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Lộ yếu:</span> {data.phan5.diemYeuDoiThu.loYeu}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">Chốt mỏng:</span> {data.phan5.diemYeuDoiThu.totYeu}</li>
                    <li><span className="font-bold text-slate-700 dark:text-slate-300">An toàn tướng:</span> {data.phan5.diemYeuDoiThu.tuongMatAnToan}</li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                    <h4 className="font-bold text-emerald-900 dark:text-emerald-400 mb-1 flex items-center gap-1">
                      <Lightbulb size={14} /> Kế hoạch khai thác sơ hở tốt nhất
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {data.phan5.deXuat.keHoachKhaiThac}
                    </p>
                  </div>
                  <div className="bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/10">
                    <h4 className="font-bold text-indigo-900 dark:text-indigo-400 mb-1 flex items-center gap-1">
                      <Target size={14} /> Đòn chiến thuật tiềm tàng
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {data.phan5.deXuat.donChienThuatTiemAn}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>

    {/* ==================== PRINT ONLY VIEW ==================== */}
    <div className="hidden print:block w-full text-slate-900 bg-white p-4 space-y-8 font-sans">
      {/* Cover Header */}
      <div className="text-center pb-6 border-b-2 border-slate-900">
        <h1 className="text-3xl font-extrabold tracking-tight uppercase">Báo Cáo Phân Tích & Bình Cờ</h1>
        <p className="text-sm font-semibold text-slate-500 mt-1 uppercase tracking-wider">Hệ thống Đại sư AI (Pikafish & Gemini)</p>
        
        <div className="grid grid-cols-2 gap-4 mt-6 text-left text-sm max-w-xl mx-auto border border-slate-300 p-4 rounded-xl">
          <div>
            <span className="font-bold text-slate-700">Kỳ thủ:</span> Tôi ({data.phan1.side})
          </div>
          <div>
            <span className="font-bold text-slate-700">Ước lượng Elo:</span> {data.phan1.eloToi} ({data.phan1.trinhDoToi})
          </div>
          <div>
            <span className="font-bold text-slate-700">Đối thủ:</span> {data.phan1.eloDoiThu ? `${data.phan1.eloDoiThu} (${data.phan1.trinhDoDoiThu})` : 'AI'}
          </div>
          <div>
            <span className="font-bold text-slate-700">Kết quả:</span> {data.phan1.ketQua}
          </div>
          <div className="col-span-2 border-t border-slate-200 pt-2 mt-2">
            <span className="font-bold text-slate-700">Khai cuộc chính:</span> {data.phan3.heKhaiCuoc} ({data.phan3.bienTheKhaiCuoc})
          </div>
        </div>
      </div>

      {/* Section 1: Đánh giá tổng quan của Đại sư */}
      <div className="space-y-4 print-avoid-break">
        <h2 className="text-xl font-bold border-b border-slate-400 pb-1.5 uppercase text-amber-800">1. Đánh Giá Tổng Quan Từ Đại Sư</h2>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="border border-slate-200 p-3 rounded-lg">
            <span className="font-bold block text-slate-800 mb-1">Chất lượng Khai cuộc:</span>
            <p className="text-slate-600 leading-relaxed">{data.phan1.khaiCuoc}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded-lg">
            <span className="font-bold block text-slate-800 mb-1">Chất lượng Trung cuộc:</span>
            <p className="text-slate-600 leading-relaxed">{data.phan1.trungCuoc}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded-lg">
            <span className="font-bold block text-slate-800 mb-1">Chất lượng Tàn cuộc:</span>
            <p className="text-slate-600 leading-relaxed">{data.phan1.tanCuoc}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded-lg">
            <span className="font-bold block text-slate-800 mb-1">Đòn Sát cuộc & Dứt điểm:</span>
            <p className="text-slate-600 leading-relaxed">{data.phan1.satCuoc}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded-lg">
            <span className="font-bold block text-slate-800 mb-1">Hệ thống Phòng thủ:</span>
            <p className="text-slate-600 leading-relaxed">{data.phan1.phongThu}</p>
          </div>
          <div className="border border-slate-200 p-3 rounded-lg">
            <span className="font-bold block text-slate-800 mb-1">Khả năng Phản công:</span>
            <p className="text-slate-600 leading-relaxed">{data.phan1.phanCong}</p>
          </div>
        </div>

        <div className="border border-slate-200 p-4 rounded-xl mt-3 text-xs bg-slate-50">
          <span className="font-bold block text-slate-800 border-b border-slate-200 pb-1 mb-2 uppercase">Kết luận Kỳ Lý:</span>
          <div className="grid grid-cols-2 gap-4">
            <p><span className="font-bold">Chiến lược:</span> {data.phan1.ketLuan.chienLuoc}</p>
            <p><span className="font-bold">Chiến thuật:</span> {data.phan1.ketLuan.chienThuat}</p>
            <p><span className="font-bold">Quản lý Thời cơ:</span> {data.phan1.ketLuan.thoiCo}</p>
            <p><span className="font-bold">Nhận định Sai lầm:</span> {data.phan1.ketLuan.saiLam}</p>
          </div>
        </div>
      </div>

      {/* Section 2: Khai cuộc & Kế hoạch chiến lược */}
      <div className="space-y-4 print-avoid-break">
        <h2 className="text-xl font-bold border-b border-slate-400 pb-1.5 uppercase text-amber-800">2. Khai Cuộc Trận Pháp & Kế Hoạch Hai Bên</h2>
        <div className="space-y-3 text-xs">
          <p><span className="font-bold">Hệ thống khai cuộc:</span> {data.phan3.heKhaiCuoc} {data.phan3.bienTheKhaiCuoc && `— Biến thể: ${data.phan3.bienTheKhaiCuoc}`}</p>
          <p><span className="font-bold">Đặc điểm chiến lược khai cuộc:</span> {data.phan3.dacDiemChienLuoc}</p>
          
          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
            <div>
              <span className="font-bold block text-slate-800 mb-1">Kế hoạch của Tôi:</span>
              <p className="text-slate-600 leading-relaxed">{data.phan3.keHoach.toiMuonGi}</p>
              <p className="text-emerald-700 font-semibold mt-1.5"><span className="underline">Điểm đúng hướng:</span> {data.phan3.keHoach.keHoachDung}</p>
            </div>
            <div>
              <span className="font-bold block text-slate-800 mb-1">Kế hoạch đối thủ:</span>
              <p className="text-slate-600 leading-relaxed">{data.phan3.keHoach.doiThuMuonGi}</p>
              <p className="text-rose-700 font-semibold mt-1.5"><span className="underline">Điểm chệch hướng:</span> {data.phan3.keHoach.keHoachSai}</p>
            </div>
          </div>

          <div className="border border-slate-200 p-4 rounded-xl mt-3">
            <span className="font-bold block text-slate-800 border-b border-slate-200 pb-1 mb-2 uppercase">Nhận định Chuyển Hóa Ưu Thế:</span>
            <div className="space-y-1.5">
              <p><span className="font-bold">Chuyển hóa ưu thế đúng hướng chưa?</span> {data.phan3.chuyenHoaUuThe?.chuyenHoaDungChua}</p>
              <p><span className="font-bold">Thời cơ bị bỏ lỡ:</span> {data.phan3.chuyenHoaUuThe?.boLoThoiCo}</p>
              <p><span className="font-bold">Đổi hay giữ quân:</span> {data.phan3.chuyenHoaUuThe?.doiHayGiu}</p>
              <p><span className="font-bold">Mở hay đóng cục diện:</span> {data.phan3.chuyenHoaUuThe?.moHayDong}</p>
              <p><span className="font-bold">Chuyển tàn hay giữ trung cuộc:</span> {data.phan3.chuyenHoaUuThe?.chuyenTanHayTrung}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Điểm yếu & Sơ hở */}
      <div className="space-y-4 print-avoid-break">
        <h2 className="text-xl font-bold border-b border-slate-400 pb-1.5 uppercase text-amber-800">3. Điểm Yếu Bộc Lộ & Sơ Hở Trận Hình</h2>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="border border-slate-200 p-4 rounded-xl">
            <span className="font-bold block text-rose-800 mb-2 uppercase">Điểm Yếu Của Tôi:</span>
            <ul className="space-y-1.5 list-disc list-inside text-slate-700">
              <li><span className="font-bold">Đứng sai vị trí:</span> {data.phan6.diemYeuToi.dungSaiViTri}</li>
              <li><span className="font-bold">Hoạt động kém:</span> {data.phan6.diemYeuToi.hoatDongKem}</li>
              <li><span className="font-bold">Phát triển chậm:</span> {data.phan6.diemYeuToi.phatTrienCham}</li>
              <li><span className="font-bold">Bị bỏ quên:</span> {data.phan6.diemYeuToi.biBoQuen}</li>
              <li className="text-rose-700 font-semibold mt-1"><span className="font-bold">Thói quen xấu:</span> {data.phan6.thoiQuenXau}</li>
            </ul>
          </div>
          
          <div className="border border-slate-200 p-4 rounded-xl">
            <span className="font-bold block text-indigo-800 mb-2 uppercase">Sơ Hở Của Đối Thủ:</span>
            <ul className="space-y-1 list-disc list-inside text-slate-700">
              <li><span className="font-bold">Bố trí kém:</span> {data.phan5.diemYeuDoiThu.boTriKem}</li>
              <li><span className="font-bold">Bị động:</span> {data.phan5.diemYeuDoiThu.biDong}</li>
              <li><span className="font-bold">Thiếu căn:</span> {data.phan5.diemYeuDoiThu.thieuCan}</li>
              <li><span className="font-bold">Cánh yếu:</span> {data.phan5.diemYeuDoiThu.canhYeu}</li>
              <li><span className="font-bold">Lộ sườn yếu:</span> {data.phan5.diemYeuDoiThu.loYeu}</li>
              <li><span className="font-bold">Tướng mất an toàn:</span> {data.phan5.diemYeuDoiThu.tuongMatAnToan}</li>
            </ul>
            <div className="mt-3 pt-2 border-t border-slate-100 space-y-1">
              <p className="text-emerald-700"><span className="font-bold">Kế hoạch khai thác:</span> {data.phan5.deXuat.keHoachKhaiThac}</p>
              <p className="text-indigo-700"><span className="font-bold">Đòn chiến thuật ẩn:</span> {data.phan5.deXuat.donChienThuatTiemAn}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Đòn chiến thuật & Sát pháp */}
      <div className="space-y-4 print-avoid-break">
        <h2 className="text-xl font-bold border-b border-slate-400 pb-1.5 uppercase text-amber-800">4. Đòn Chiến Thuật & Cơ Hội Sát Cuộc</h2>
        <div className="space-y-3 text-xs">
          <div className="border border-slate-200 rounded-xl p-4">
            <span className="font-bold block text-slate-800 border-b border-slate-100 pb-1.5 mb-2.5 uppercase">Các đòn phối hợp chiến thuật trong ván:</span>
            <div className="grid grid-cols-2 gap-3">
              {data.phan4.chienThuatXuatHien.map((tact, idx) => (
                <div key={`print-tact-${idx}`} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-800">{tact.ten} ({tact.hieuQua ? 'Thành công' : 'Thất bại'})</span>
                  <p className="text-[11px] text-slate-600 mt-1">{tact.moTa}</p>
                  <p className="text-[10px] text-slate-500 italic mt-0.5">{tact.chiTiet}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="border border-slate-200 p-4 rounded-xl">
              <span className="font-bold block text-rose-800 mb-1 uppercase">Đòn chiến thuật bị bỏ lỡ:</span>
              <p className="text-slate-600 leading-relaxed text-xs">{data.phan4.donBoLo || "Không có đòn chiến thuật lớn nào bị bỏ lỡ."}</p>
            </div>
            <div className="border border-slate-200 p-4 rounded-xl">
              <span className="font-bold block text-emerald-800 mb-1 uppercase">Cơ hội sát cuộc dứt điểm (Sát pháp):</span>
              {data.phan4.satCuoc.coSatCuoc ? (
                <p className="text-slate-600 leading-relaxed text-xs"><span className="font-bold text-emerald-700">Biến sát:</span> {data.phan4.satCuoc.bienSat} <br/><span className="font-bold text-slate-800">Tư duy:</span> {data.phan4.satCuoc.tuDuy}</p>
              ) : (
                <p className="text-slate-600 leading-relaxed text-xs">Chưa có cơ hội dứt điểm chiếu bí tuyệt đối trực tiếp nào xuất hiện.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section 5: Top nước đi đặc sắc & Sơ hở nhất */}
      <div className="space-y-4 print-avoid-break">
        <h2 className="text-xl font-bold border-b border-slate-400 pb-1.5 uppercase text-amber-800">5. Các Nước Đi Đặc Biệt & Bước Ngoặt Ván Đấu</h2>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="border border-slate-200 p-4 rounded-xl">
            <span className="font-bold block text-emerald-800 mb-3 border-b border-slate-100 pb-1 uppercase">Top 3 nước đi tốt nhất của tôi:</span>
            <div className="space-y-3">
              {data.phan7.top3ToiHay.map((item, idx) => (
                <div key={`print-good-${idx}`}>
                  <span className="font-bold text-emerald-700">Nước {item.nuocIndex}: {item.nuoc}</span>
                  <p className="text-slate-600 leading-relaxed text-[11px] mt-0.5">{item.lyDo}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 p-4 rounded-xl">
            <span className="font-bold block text-rose-800 mb-3 border-b border-slate-100 pb-1 uppercase">Top 3 nước sơ hở nhất của tôi:</span>
            <div className="space-y-3">
              {data.phan7.top3ToiDo.map((item, idx) => (
                <div key={`print-bad-${idx}`}>
                  <span className="font-bold text-rose-700">Nước {item.nuocIndex}: {item.nuoc}</span>
                  <p className="text-slate-600 leading-relaxed text-[11px] mt-0.5">{item.lyDo}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 p-4 rounded-xl">
            <span className="font-bold block text-slate-800 mb-3 border-b border-slate-100 pb-1 uppercase">Nước đi tốt của đối thủ:</span>
            <div className="space-y-3">
              {data.phan7.top3DoiThuHay.map((item, idx) => (
                <div key={`print-opp-good-${idx}`}>
                  <span className="font-bold text-indigo-700">Nước {item.nuocIndex}: {item.nuoc}</span>
                  <p className="text-slate-600 leading-relaxed text-[11px] mt-0.5">{item.lyDo}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 p-4 rounded-xl">
            <span className="font-bold block text-orange-800 mb-3 border-b border-slate-100 pb-1 uppercase">Nước đi yếu của đối thủ:</span>
            <div className="space-y-3">
              {data.phan7.top3DoiThuDo.map((item, idx) => (
                <div key={`print-opp-bad-${idx}`}>
                  <span className="font-bold text-orange-700">Nước {item.nuocIndex}: {item.nuoc}</span>
                  <p className="text-slate-600 leading-relaxed text-[11px] mt-0.5">{item.lyDo}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border border-slate-200 p-4 rounded-xl mt-3 text-xs">
          <span className="font-bold block text-slate-800 border-b border-slate-100 pb-1.5 mb-2 uppercase">Các bước ngoặt ván đấu:</span>
          <div className="space-y-3">
            {data.phan7.buocNgoat.map((item, idx) => (
              <div key={`print-turn-${idx}`} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="font-bold text-slate-800">Nước thứ {item.nuocIndex}: {item.ten}</span>
                <p className="text-slate-600 leading-relaxed mt-1">{item.moTa}</p>
                <p className="text-rose-700 font-medium text-[11px] mt-0.5"><span className="underline">Nếu xử lý khác:</span> {item.neuXuLyKhac}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 6: Chi tiết diễn biến nước đi then chốt (Sườn 7 bước trung cuộc) */}
      <div className="space-y-4 print-avoid-break">
        <h2 className="text-xl font-bold border-b border-slate-400 pb-1.5 uppercase text-amber-800">6. Phân Tích Diễn Biến & Sườn Tư Duy Trung Cuộc</h2>
        <div className="space-y-6">
          {data.phan2.map((moment, idx) => (
            <div key={`print-moment-${idx}`} className="border border-slate-300 p-4 rounded-2xl space-y-3 text-xs print-avoid-break shadow-sm">
              <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                <span className="text-sm font-bold text-slate-800">Nước thứ {moment.nuocDiIndex}: {moment.moTaNuocDi}</span>
                <span className="font-semibold px-2 py-0.5 border rounded text-slate-700 bg-slate-50">{moment.chatLuong}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-bold text-slate-800 block mb-0.5">Ý đồ thực hiện:</span>
                  <p className="text-slate-600 leading-relaxed">{moment.yDo.mucTieu} (Hợp lý: {moment.yDo.hopLy})</p>
                </div>
                <div>
                  <span className="font-bold text-slate-800 block mb-0.5">Điểm mạnh & Điểm yếu nước đi:</span>
                  <p className="text-slate-600 leading-relaxed"><span className="font-semibold text-emerald-700">Mạnh:</span> {moment.diemManh}</p>
                  <p className="text-slate-600 leading-relaxed"><span className="font-semibold text-rose-700">Yếu:</span> {moment.diemYeu}</p>
                </div>
              </div>

              {moment.suon7Buoc && (
                <div className="mt-3 pt-3 border-t border-slate-200/60 bg-slate-50/50 p-3 rounded-xl space-y-3">
                  <span className="font-bold text-amber-800 block uppercase tracking-wide">Quy Trình Tư Duy Sườn 7 Bước Của Kỳ Thủ</span>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    <p className="border-b border-slate-100 pb-1"><span className="font-bold text-slate-800 block">Bước 1. Đánh giá cục diện:</span> 
                      Chất: {moment.suon7Buoc.buoc1_danhGiaCucDien.aiHonChat} | 
                      Chủ động: {moment.suon7Buoc.buoc1_danhGiaCucDien.aiChuDong} | 
                      Không gian: {moment.suon7Buoc.buoc1_danhGiaCucDien.aiNhieuKhongGian} | 
                      An toàn tướng: {moment.suon7Buoc.buoc1_danhGiaCucDien.anToanTuong} | 
                      Quân thoáng/kẹt: {moment.suon7Buoc.buoc1_danhGiaCucDien.hoatDongQuan}
                    </p>
                    
                    <p className="border-b border-slate-100 pb-1"><span className="font-bold text-slate-800 block">Bước 2. Lập kế hoạch chiến lược:</span> 
                      Mục tiêu: {moment.suon7Buoc.buoc2_keHoachChienLuoc.mucTieuDaiHan} | 
                      Cải thiện vị trí: {moment.suon7Buoc.buoc2_keHoachChienLuoc.caiThienViTri} | 
                      Ngăn chặn đối thủ: {moment.suon7Buoc.buoc2_keHoachChienLuoc.nganChanDoiThu}
                    </p>
                    
                    <p className="border-b border-slate-100 pb-1"><span className="font-bold text-slate-800 block">Bước 3. Chỉ ra điểm yếu hai bên:</span> 
                      Điểm yếu đối thủ: {moment.suon7Buoc.buoc3_phanTichDiemYeu.diemYeuDoiThu} | 
                      Điểm yếu của tôi: {moment.suon7Buoc.buoc3_phanTichDiemYeu.diemYeuToi}
                    </p>
                    
                    <p className="border-b border-slate-100 pb-1"><span className="font-bold text-slate-800 block">Bước 4. Các nước ứng viên tiềm năng:</span> 
                      {moment.suon7Buoc.buoc4_nuocUngVien?.join(", ") || "Chưa xác định"}
                    </p>
                    
                    <p className="border-b border-slate-100 pb-1"><span className="font-bold text-slate-800 block">Bước 5. Tính toán sâu (Tactics 3 lượt):</span> 
                      {moment.suon7Buoc.buoc5_tinhToanChienThuat}
                    </p>
                    
                    <p className="border-b border-slate-100 pb-1"><span className="font-bold text-slate-800 block">Bước 6. Đặt lên bàn cân so sánh & lựa chọn:</span> 
                      {moment.suon7Buoc.buoc6_soSanhLuaChon}
                    </p>
                    
                    <p><span className="font-bold text-slate-800 block">Bước 7. Kiểm soát lỗi thô thiển (Blunder check):</span> 
                      {moment.suon7Buoc.buoc7_kiemTraLoiNgoNgan}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Report Footer */}
      <div className="text-center pt-8 border-t border-slate-300 text-[11px] text-slate-400">
        <p>© 2026 Bình Cờ Đại Sư AI • Báo cáo phân tích chuyên sâu được xuất tự động từ hệ thống.</p>
      </div>
    </div>
  </div>
  );
};
