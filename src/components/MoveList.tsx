import React from 'react';
import { Move } from '../utils/xiangqi';
import { Play, SkipBack, ChevronLeft, ChevronRight, SkipForward } from 'lucide-react';

interface MoveListProps {
  moves: Move[];
  currentMoveIndex: number; // -1 represents initial board, 0 is first move, etc.
  onSelectMove: (index: number) => void;
  engineScores?: string[];
}

export const MoveList: React.FC<MoveListProps> = ({
  moves,
  currentMoveIndex,
  onSelectMove,
  engineScores,
}) => {
  // Group moves into rows of [Red Move, Black Move]
  const rows: { turn: number; red: Move; black?: Move }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({
      turn: Math.floor(i / 2) + 1,
      red: moves[i],
      black: moves[i + 1] || undefined,
    });
  }

  // Render score badge based on engine assessment
  const renderScoreBadge = (score: string | null | undefined, isRedSide: boolean) => {
    if (!score) return null;
    
    const numericValue = parseInt(score.replace('+', ''), 10);
    let colorClass = 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
    
    if (!isNaN(numericValue)) {
      if (numericValue === 0) {
        colorClass = 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400';
      } else if (numericValue > 0) {
        colorClass = isRedSide 
          ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 font-bold' 
          : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50';
      } else {
        colorClass = isRedSide 
          ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50' 
          : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 font-bold';
      }
    }
    
    return (
      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${colorClass}`} title="Điểm số đánh giá của Engine Pikafish">
        {score}
      </span>
    );
  };

  // Navigation handlers
  const handleStart = () => onSelectMove(-1);
  const handlePrev = () => {
    if (currentMoveIndex >= 0) onSelectMove(currentMoveIndex - 1);
  };
  const handleNext = () => {
    if (currentMoveIndex < moves.length - 1) onSelectMove(currentMoveIndex + 1);
  };
  const handleEnd = () => onSelectMove(moves.length - 1);

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
      {/* Header and navigation buttons */}
      <div className="p-4 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Play size={18} className="text-amber-600" />
          Nước Đi Đã Đánh ({moves.length})
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={handleStart}
            disabled={currentMoveIndex === -1}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Về ban đầu"
          >
            <SkipBack size={16} />
          </button>
          <button
            onClick={handlePrev}
            disabled={currentMoveIndex === -1}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Lùi 1 nước"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs font-mono text-slate-500 px-2 min-w-12 text-center select-none">
            {currentMoveIndex === -1 ? '0' : currentMoveIndex + 1}/{moves.length}
          </span>
          <button
            onClick={handleNext}
            disabled={currentMoveIndex === moves.length - 1}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Tiến 1 nước"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={handleEnd}
            disabled={currentMoveIndex === moves.length - 1}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Đến cuối ván"
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      {/* Move list table */}
      <div className="flex-1 overflow-y-auto max-h-[350px] lg:max-h-[450px]">
        {moves.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400 dark:text-slate-500">
            Chưa có nước đi nào được phân tích.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {/* Table Row Header */}
            <div className="flex text-xs font-semibold text-slate-400 dark:text-slate-500 bg-slate-100/60 dark:bg-slate-950/40 py-2 px-4 select-none">
              <span className="w-12 text-center">Hiệp</span>
              <span className="flex-1 px-2">Tiên (Đỏ)</span>
              <span className="flex-1 px-2">Hậu (Đen)</span>
            </div>

            {/* Turn rows */}
            {rows.map(row => {
              const redIdx = (row.turn - 1) * 2;
              const blackIdx = redIdx + 1;
              
              const isRedActive = currentMoveIndex === redIdx;
              const isBlackActive = currentMoveIndex === blackIdx;

              const redScore = engineScores ? engineScores[redIdx] : null;
              const blackScore = engineScores ? engineScores[blackIdx] : null;

              return (
                <div key={`turn-row-${row.turn}`} className="flex items-stretch hover:bg-slate-100/30 dark:hover:bg-slate-800/10">
                  {/* Turn number */}
                  <div className="w-12 flex items-center justify-center border-r border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 text-xs font-mono font-bold text-slate-400 dark:text-slate-500 select-none">
                    {row.turn}
                  </div>

                  {/* Red Move Cell */}
                  <div
                    onClick={() => onSelectMove(redIdx)}
                    className={`flex-1 px-4 py-2.5 cursor-pointer border-r border-slate-100 dark:border-slate-800/40 transition-all ${
                      isRedActive
                        ? 'bg-amber-500/10 border-l-4 border-l-amber-500 font-semibold'
                        : 'hover:bg-amber-500/5'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${isRedActive ? 'text-amber-700 dark:text-amber-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {row.red.rawMove}
                      </span>
                      <div className="flex items-center gap-1.5 select-none">
                        {renderScoreBadge(redScore, true)}
                        {row.red.captured && (
                          <span className="text-[10px] bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 px-1.5 py-0.5 rounded-full">
                            Ăn {row.red.captured.type}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-normal truncate">
                      {row.red.description}
                    </div>
                  </div>

                  {/* Black Move Cell */}
                  {row.black ? (
                    <div
                      onClick={() => onSelectMove(blackIdx)}
                      className={`flex-1 px-4 py-2.5 cursor-pointer transition-all ${
                        isBlackActive
                          ? 'bg-amber-500/10 border-l-4 border-l-amber-500 font-semibold'
                          : 'hover:bg-amber-500/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-sm ${isBlackActive ? 'text-amber-700 dark:text-amber-400' : 'text-slate-700 dark:text-slate-300'}`}>
                          {row.black.rawMove}
                        </span>
                        <div className="flex items-center gap-1.5 select-none">
                          {renderScoreBadge(blackScore, false)}
                          {row.black.captured && (
                            <span className="text-[10px] bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 px-1.5 py-0.5 rounded-full">
                              Ăn {row.black.captured.type}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-normal truncate">
                        {row.black.description}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 bg-slate-50 dark:bg-slate-950/10" />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
