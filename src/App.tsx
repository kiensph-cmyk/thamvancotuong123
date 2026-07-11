import React, { useState, useEffect } from 'react';
import { getGameStatesFromMoves, getInitialBoard, Piece, Move } from './utils/xiangqi';
import { ChessBoard } from './components/ChessBoard';
import { MoveList } from './components/MoveList';
import { AnalysisReport } from './components/AnalysisReport';
import { 
  Play, 
  History, 
  Sparkles, 
  Plus, 
  Trash2, 
  BookOpen, 
  Brain, 
  Sword, 
  ShieldAlert, 
  Loader2, 
  AlertCircle, 
  Bookmark,
  ChevronRight,
  Printer,
  RotateCw,
  Download
} from 'lucide-react';

interface SavedGame {
  id: string;
  title: string;
  date: string;
  playerSide: 'tien' | 'hau';
  movesText: string;
  opponentName: string;
  result: string;
  analysis?: any;
}

const DEFAULT_MOVES_SAMPLE = '';

export default function App() {
  // Input fields state
  const [movesText, setMovesText] = useState(DEFAULT_MOVES_SAMPLE);
  const [playerSide, setPlayerSide] = useState<'tien' | 'hau'>('tien');
  const [opponentName, setOpponentName] = useState('Đối thủ');
  const [gameResult, setGameResult] = useState('Chưa kết thúc');
  const [gameTitle, setGameTitle] = useState('Ván đấu mới #1');

  // Interactive board states
  const [boardState, setBoardState] = useState<Piece[]>(getInitialBoard());
  const [parsedMoves, setParsedMoves] = useState<Move[]>([]);
  const [allStates, setAllStates] = useState<Piece[][]>([getInitialBoard()]);
  const [activeMoveIndex, setActiveMoveIndex] = useState<number>(-1); // -1 is initial starting board
  const [parsingError, setParsingError] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  // Auto flip board when side is Black/Hậu
  useEffect(() => {
    setIsFlipped(playerSide === 'hau');
  }, [playerSide]);

  // AI analysis and status states
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>('');

  // History states
  const [savedGames, setSavedGames] = useState<SavedGame[]>([]);
  const [activeSavedGameId, setActiveSavedGameId] = useState<string | null>(null);

  // Load saved games from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem('xiangqi_saved_games');
    if (stored) {
      try {
        let games = JSON.parse(stored);
        let modified = false;
        games = games.map((game: any) => {
          if (game.id === 'sample-1' && (game.movesText || '').includes('T3.5')) {
            modified = true;
            return {
              ...game,
              title: 'Ván cờ mới #1',
              movesText: '',
              analysis: undefined
            };
          }
          return game;
        });
        if (modified) {
          localStorage.setItem('xiangqi_saved_games', JSON.stringify(games));
        }
        setSavedGames(games);
        if (games.length > 0) {
          // Auto-select first game
          loadSavedGame(games[0]);
        }
      } catch (e) {
        console.error('Failed to parse saved games:', e);
      }
    } else {
      // If none, create a default empty saved game
      const sampleGame: SavedGame = {
        id: 'sample-1',
        title: 'Ván cờ mới #1',
        date: new Date().toLocaleDateString('vi-VN'),
        playerSide: 'tien',
        movesText: '',
        opponentName: 'Đối thủ',
        result: 'Chưa kết thúc',
      };
      setSavedGames([sampleGame]);
      localStorage.setItem('xiangqi_saved_games', JSON.stringify([sampleGame]));
      loadSavedGame(sampleGame);
    }
  }, []);

  // Real-time parsing of moves as user edits the text box
  useEffect(() => {
    if (!movesText.trim()) {
      setParsedMoves([]);
      setAllStates([getInitialBoard()]);
      setBoardState(getInitialBoard());
      setActiveMoveIndex(-1);
      setParsingError(null);
      return;
    }

    const { moves, states, error } = getGameStatesFromMoves(movesText);
    
    if (error) {
      setParsingError(error);
      // Still set what parsed successfully before the error occurred
      setParsedMoves(moves);
      setAllStates(states);
      if (states.length > 0) {
        setBoardState(states[states.length - 1]);
        setActiveMoveIndex(states.length - 2);
      }
    } else {
      setParsingError(null);
      setParsedMoves(moves);
      setAllStates(states);
      // Set to show the very last move on the board
      setBoardState(states[states.length - 1]);
      setActiveMoveIndex(states.length - 2);
    }
  }, [movesText]);

  const loadSavedGame = (game: SavedGame) => {
    setActiveSavedGameId(game.id);
    setGameTitle(game.title);
    setPlayerSide(game.playerSide);
    setMovesText(game.movesText);
    setOpponentName(game.opponentName);
    setGameResult(game.result);
    setAnalysisResult(game.analysis || null);
    setAiError(null);
  };

  const handleCreateNewGame = () => {
    const newGame: SavedGame = {
      id: `game-${Date.now()}`,
      title: `Ván cờ mới #${savedGames.length + 1}`,
      date: new Date().toLocaleDateString('vi-VN'),
      playerSide: 'tien',
      movesText: '',
      opponentName: 'Đối thủ',
      result: 'Chưa kết thúc',
    };
    const updated = [newGame, ...savedGames];
    setSavedGames(updated);
    localStorage.setItem('xiangqi_saved_games', JSON.stringify(updated));
    loadSavedGame(newGame);
    setMovesText(''); // trigger parsing cleanup
  };

  const handleDeleteGame = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = savedGames.filter(g => g.id !== id);
    setSavedGames(filtered);
    localStorage.setItem('xiangqi_saved_games', JSON.stringify(filtered));
    if (activeSavedGameId === id) {
      if (filtered.length > 0) {
        loadSavedGame(filtered[0]);
      } else {
        setAnalysisResult(null);
        setMovesText('');
        setActiveSavedGameId(null);
      }
    }
  };

  const handleUpdateGameMetadata = () => {
    if (!activeSavedGameId) return;
    
    const updated = savedGames.map(g => {
      if (g.id === activeSavedGameId) {
        return {
          ...g,
          title: gameTitle,
          playerSide,
          opponentName,
          result: gameResult,
          movesText,
          analysis: analysisResult
        };
      }
      return g;
    });

    setSavedGames(updated);
    localStorage.setItem('xiangqi_saved_games', JSON.stringify(updated));
  };

  // Stepping navigation helper
  const handleSelectMoveIndex = (index: number) => {
    // index is in bounds -1 to parsedMoves.length - 1
    if (index >= -1 && index < allStates.length - 1) {
      setActiveMoveIndex(index);
      setBoardState(allStates[index + 1]);
    }
  };

  // Run AI analysis
  const handleAnalyzeGame = async () => {
    if (parsedMoves.length === 0) {
      setAiError("Vui lòng nhập biên bản nước đi cờ tướng hợp lệ trước khi phân tích.");
      return;
    }

    setLoading(true);
    setAiError(null);
    setAnalysisResult(null);

    // Beautiful loading messages simulation
    const steps = [
      "Đang dựng cấu trúc bàn cờ tướng...",
      "Đang thiết lập danh sách các nước đi tiếng Việt...",
      "Đại sư AI đang khảo sát hệ khai cuộc của hai bên...",
      "Đang tính toán các nước đi tối ưu thay thế và phát hiện đòn chiến thuật...",
      "Đang biên soạn nhận xét chi tiết 9 phần...",
      "Đang chuẩn hóa báo cáo phân tích toàn ván..."
    ];

    let stepIdx = 0;
    setLoadingStep(steps[0]);
    const stepInterval = setInterval(() => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        setLoadingStep(steps[stepIdx]);
      }
    }, 4500);

    try {
      // Package clean move labels for Gemini to facilitate ultra-precise analysis
      const movesList = parsedMoves.map(m => ({
        nuoc: m.index,
        phe: m.color === 'red' ? 'Tiên (Đỏ)' : 'Hậu (Đen)',
        kyHieuGoc: m.rawMove,
        dichNghia: m.description,
        anQuan: m.captured ? `Ăn quân ${m.captured.type}` : 'Không ăn quân'
      }));

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movesText,
          playerSide,
          movesList
        })
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Không thể kết nối đến máy chủ phân tích.");
      }

      setAnalysisResult(data);
      
      // Save analysis back into the game in localStorage
      if (activeSavedGameId) {
        const updated = savedGames.map(g => {
          if (g.id === activeSavedGameId) {
            return {
              ...g,
              title: gameTitle,
              playerSide,
              opponentName,
              result: gameResult,
              movesText,
              analysis: data
            };
          }
          return g;
        });
        setSavedGames(updated);
        localStorage.setItem('xiangqi_saved_games', JSON.stringify(updated));
      }

    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Đã xảy ra lỗi không xác định trong quá trình phân tích ván đấu.");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadBat = () => {
    const batContent = `@echo off
title Bình Cờ Đại Sư AI - Trình Khởi Chạy Tự Động
chcp 65001 > nul
cls

echo ====================================================================
echo         HỆ THỐNG BÌNH CỜ ĐẠI SƯ AI - TRÌNH KHỞI CHẠY CỤC BỘ
echo ====================================================================
echo.
echo [Bước 1/4] Đang kiểm tra môi trường Node.js trên máy tính của bạn...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [LỖI] Không tìm thấy phần mềm Node.js trên hệ thống!
    echo.
    echo Để chạy ứng dụng này, máy tính cần cài đặt Node.js LTS.
    echo Vui lòng thực hiện các bước sau:
    echo   1. Tải và cài đặt Node.js tại: https://nodejs.org/ (Chọn bản LTS)
    echo   2. Khởi động lại máy tính của bạn.
    echo   3. Click đúp chuột vào file .bat này để chạy lại.
    echo.
    pause
    exit /b
)

echo [OK] Đã phát hiện Node.js.
echo.
echo [Bước 2/4] Đang kiểm tra và cài đặt các thư viện bổ trợ (npm install)...
if not exist node_modules (
    echo Thư viện chưa được cài đặt. Đang tải về các gói cần thiết...
    call npm install
) else (
    echo [OK] Các thư viện đã được cài đặt sẵn sàng.
)

echo.
echo [Bước 3/4] Đang kiểm tra tệp tin biên dịch ứng dụng...
if not exist dist (
    echo Đang thực hiện biên dịch ứng dụng (npm run build)...
    call npm run build
) else (
    echo [OK] Bản dựng ứng dụng đã sẵn sàng.
)

echo.
echo [Bước 4/4] Đang khởi động máy chủ cục bộ và tải Pikafish Engine...
echo Trình duyệt web của bạn sẽ tự động mở sau vài giây nữa.
echo.
echo ====================================================================
echo   ĐỊA CHỈ TRUY CẬP: http://localhost:3000
echo   (Hãy giữ cửa sổ này chạy, nhấn Ctrl+C nếu muốn dừng ứng dụng)
echo ====================================================================
echo.

:: Chờ 1.5 giây để máy chủ khởi động ổn định rồi mở trình duyệt mặc định
timeout /t 2 /nobreak > nul
start "" http://localhost:3000

:: Khởi chạy máy chủ Express
call npm start

pause`;

    const blob = new Blob([batContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Chay_Binh_Co_Dai_Su.bat';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-slate-950 border-b border-slate-800/80 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-0 z-50 shadow-md print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-lg shadow-amber-600/20">
            <Sword size={22} className="animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Bình Cờ Đại Sư AI
              <span className="text-[10px] uppercase tracking-wider bg-amber-600/20 text-amber-500 font-extrabold px-2 py-0.5 rounded border border-amber-500/20">
                Pikafish / Gemini
              </span>
            </h1>
            <p className="text-xs text-slate-400">Hệ thống phân tích & bình luận ván đấu cờ tướng chi tiết tự động</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadBat}
            className="flex items-center gap-1.5 border border-amber-600/30 hover:border-amber-600/50 bg-amber-600/10 text-amber-500 font-medium text-sm px-4 py-2 rounded-xl transition-all cursor-pointer"
            title="Tải về file .bat để khởi chạy cục bộ ứng dụng"
          >
            <Download size={16} />
            Xuất file thực thi (.bat)
          </button>
          <button
            onClick={handleCreateNewGame}
            className="flex items-center gap-1.5 bg-amber-600 text-white font-medium text-sm px-4 py-2 rounded-xl hover:bg-amber-700 transition-all shadow-md shadow-amber-600/15 cursor-pointer"
          >
            <Plus size={16} />
            Ván Đấu Mới
          </button>
          <button
            onClick={handlePrint}
            disabled={!analysisResult}
            className="flex items-center gap-1.5 border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-300 font-medium text-sm px-4 py-2 rounded-xl transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            title="In báo cáo"
          >
            <Printer size={16} />
            Xuất Báo Cáo
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 p-6 print:block print:p-0">
        
        {/* ==================== LEFT SIDEBAR: SAVED GAMES & INPUT ==================== */}
        <section className="xl:col-span-4 flex flex-col gap-6 print:hidden">
          
          {/* Saved Games History List */}
          <div className="bg-slate-950 border border-slate-800/60 rounded-2xl p-4 flex flex-col h-[200px] xl:h-[260px] overflow-hidden">
            <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2 mb-3">
              <History size={16} className="text-amber-500" />
              Lịch Sử Ván Đấu ({savedGames.length})
            </h2>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {savedGames.map(game => (
                <div
                  key={game.id}
                  onClick={() => loadSavedGame(game)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                    activeSavedGameId === game.id
                      ? 'bg-amber-600/10 border-amber-600/40 text-amber-500'
                      : 'bg-slate-900/60 border-slate-800/60 text-slate-400 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-col min-w-0 pr-2">
                    <span className="text-xs font-bold text-slate-200 truncate">{game.title}</span>
                    <span className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 select-none">
                      <Bookmark size={10} />
                      {game.date} • {game.playerSide === 'tien' ? 'Tiên (Đỏ)' : 'Hậu (Đen)'}
                    </span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteGame(game.id, e)}
                    className="p-1 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Xóa ván cờ"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Configuration Form */}
          <div className="bg-slate-950 border border-slate-800/60 rounded-2xl p-5 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2">
              <BookOpen size={16} className="text-amber-500" />
              Cấu Hình & Nhập Biên Bản
            </h2>

            <div className="space-y-4">
              {/* Game Title */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">TÊN TRẬN ĐẤU</label>
                <input
                  type="text"
                  value={gameTitle}
                  onChange={(e) => {
                    setGameTitle(e.target.value);
                  }}
                  onBlur={handleUpdateGameMetadata}
                  placeholder="e.g. Ván cờ vây pháo đầu..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-600 transition-all"
                />
              </div>

              {/* Player Side and Opponent */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">BÊN TÔI ĐI</label>
                  <select
                    value={playerSide}
                    onChange={(e) => {
                      const val = e.target.value as 'tien' | 'hau';
                      setPlayerSide(val);
                    }}
                    onBlur={handleUpdateGameMetadata}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-600 transition-all cursor-pointer"
                  >
                    <option value="tien">Tiên (Đỏ - Đi trước)</option>
                    <option value="hau">Hậu (Đen - Đi sau)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">ĐỐI THỦ</label>
                  <input
                    type="text"
                    value={opponentName}
                    onChange={(e) => setOpponentName(e.target.value)}
                    onBlur={handleUpdateGameMetadata}
                    placeholder="Đối thủ của tôi"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-600 transition-all"
                  />
                </div>
              </div>

              {/* Result */}
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">KẾT QUẢ VÁN ĐẤU</label>
                <select
                  value={gameResult}
                  onChange={(e) => setGameResult(e.target.value)}
                  onBlur={handleUpdateGameMetadata}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-600 transition-all cursor-pointer"
                >
                  <option value="Tôi Thắng">Tôi Thắng</option>
                  <option value="Tôi Thua">Tôi Thua</option>
                  <option value="Hòa cờ">Hòa cờ</option>
                  <option value="Chưa kết thúc">Chưa kết thúc</option>
                </select>
              </div>

              {/* Moves notation text */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-400">BIÊN BẢN NƯỚC ĐI (KÝ HIỆU VN)</label>
                  <button
                    onClick={() => setMovesText(DEFAULT_MOVES_SAMPLE)}
                    className="text-[10px] text-amber-500 font-bold hover:underline select-none"
                  >
                    Tải ván cờ mẫu
                  </button>
                </div>
                <textarea
                  value={movesText}
                  onChange={(e) => {
                    setMovesText(e.target.value);
                  }}
                  onBlur={handleUpdateGameMetadata}
                  placeholder={`1. T3.5 p8-5\n2. M2.3 m8.7\n3. X1-2 x9.1`}
                  rows={6}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-600 transition-all resize-none"
                />
                {parsingError && (
                  <div className="flex items-start gap-1.5 mt-2 p-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-[11px] leading-relaxed">
                    <ShieldAlert size={14} className="shrink-0 mt-0.5" />
                    <span>{parsingError}</span>
                  </div>
                )}
                {!parsingError && parsedMoves.length > 0 && (
                  <div className="flex items-center gap-1.5 mt-2 text-emerald-400 text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Đã nạp thành công {parsedMoves.length} nước đi trên bàn cờ.</span>
                  </div>
                )}
              </div>

              {/* Submit analyze button */}
              <button
                onClick={handleAnalyzeGame}
                disabled={loading || parsedMoves.length === 0}
                className="w-full bg-amber-600 text-white font-bold text-sm py-3 rounded-xl hover:bg-amber-700 disabled:opacity-35 disabled:pointer-events-none transition-all shadow-md shadow-amber-600/15 cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Đang Phân Tích...
                  </>
                ) : (
                  <>
                    <Brain size={16} />
                    Phân Tích Ván Đấu Bằng AI
                  </>
                )}
              </button>

              {aiError && (
                <div className="flex items-start gap-1.5 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs leading-relaxed">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ==================== CENTER & RIGHT: INTERACTIVE BOARD & ANALYSIS ==================== */}
        <section className="xl:col-span-8 flex flex-col gap-6 print:block print:w-full print:p-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch print:hidden">
            {/* Visual Board panel */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-2 bg-slate-950 border border-slate-800/60 p-3 rounded-xl select-none">
                <span className="text-xs text-slate-400 flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${isFlipped ? 'bg-slate-700' : 'bg-red-600'}`} />
                  <span>
                    Bàn cờ: <strong className="text-slate-200">{isFlipped ? 'Đen (Hậu) ở dưới' : 'Đỏ (Tiên) ở dưới'}</strong>
                  </span>
                </span>
                <button
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-amber-500 border border-amber-500/20 hover:border-amber-500/40 text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer font-semibold"
                >
                  <RotateCw size={12} />
                  Xoay Bàn Cờ
                </button>
              </div>
              <ChessBoard
                boardState={boardState}
                activeMove={activeMoveIndex >= 0 ? parsedMoves[activeMoveIndex] : null}
                selectedSquare={null}
                playerSide={playerSide}
                isFlipped={isFlipped}
              />
            </div>

            {/* Dynamic Move history panel */}
            <div className="lg:col-span-5">
              <MoveList
                moves={parsedMoves}
                currentMoveIndex={activeMoveIndex}
                onSelectMove={handleSelectMoveIndex}
                engineScores={analysisResult?.engineScores}
              />
            </div>
          </div>

          {/* AI Detailed Analysis Section */}
          <div className="flex-1 min-h-[400px] flex flex-col print:block print:w-full print:p-0">
            {loading ? (
              <div className="flex-1 bg-slate-950 border border-slate-800/60 rounded-2xl p-12 flex flex-col items-center justify-center text-center min-h-[350px]">
                <Loader2 size={48} className="text-amber-500 animate-spin mb-4" />
                <h3 className="font-bold text-slate-200 text-lg mb-2">Đại sư AI đang phân tích trận đấu</h3>
                <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
                  Quá trình phân tích sâu sử dụng Pikafish / Gemini có thể mất từ 15-30 giây để hoàn thành tính toán các đòn thế chiến thuật.
                </p>
                <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl flex items-center gap-2 max-w-sm">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span className="text-xs font-mono font-bold text-amber-500">{loadingStep}</span>
                </div>
              </div>
            ) : analysisResult ? (
              <AnalysisReport
                data={analysisResult}
                onJumpToMove={handleSelectMoveIndex}
              />
            ) : (
              <div className="flex-1 bg-slate-950 border border-slate-800/60 rounded-2xl p-12 flex flex-col items-center justify-center text-center text-slate-400 min-h-[350px]">
                <Brain size={48} className="text-slate-600 mb-3" />
                <h3 className="font-bold text-slate-300 text-base mb-1">Chưa Có Dữ Liệu Bình Cờ</h3>
                <p className="text-xs text-slate-500 max-w-sm mb-6">
                  Vui lòng nhập biên bản nước đi cờ tướng của bạn ở khung bên trái và bấm nút "Phân Tích Ván Đấu Bằng AI" để Đại sư AI bình phẩm kỳ nghệ của bạn.
                </p>
                <button
                  onClick={handleAnalyzeGame}
                  disabled={parsedMoves.length === 0}
                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-amber-500 border border-amber-600/30 font-bold text-xs px-4 py-2.5 rounded-xl transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  Phân Tích Ván Mẫu Ngay
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800/40 py-4 px-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 select-none print:hidden">
        <div>© 2026 Bình Cờ Đại Sư AI • Thiết kế trực quan cho người yêu cờ tướng Việt Nam.</div>
        <div className="flex items-center gap-3">
          <span className="hover:text-slate-400 cursor-pointer">Bản quyền Pikafish Engine</span>
          <span>•</span>
          <span className="hover:text-slate-400 cursor-pointer">Tăng cường bởi Gemini AI</span>
        </div>
      </footer>
    </div>
  );
}
