import React from 'react';
import { Piece, PieceType, PlayerColor, Move } from '../utils/xiangqi';

interface ChessBoardProps {
  boardState: Piece[];
  activeMove: Move | null;
  selectedSquare: { x: number; y: number } | null;
  onSquareClick?: (x: number, y: number) => void;
  playerSide?: 'tien' | 'hau';
  isFlipped?: boolean;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  boardState,
  activeMove,
  selectedSquare,
  onSquareClick,
  playerSide = 'tien',
  isFlipped = false,
}) => {
  // SVG coordinates configuration
  const gridSpacing = 80;
  const boardPadding = 40;
  
  // Convert board coordinates (0-8, 0-9) to SVG pixels (handles flip mode automatically)
  const getX = (col: number) => {
    const finalCol = isFlipped ? 8 - col : col;
    return boardPadding + finalCol * gridSpacing;
  };
  const getY = (row: number) => {
    const finalRow = isFlipped ? 9 - row : row;
    return boardPadding + finalRow * gridSpacing;
  };

  // Render corner ticks for Pháo and Binh starting positions
  const renderTicks = (col: number, row: number) => {
    const cx = getX(col);
    const cy = getY(row);
    const d = 6;  // tick size
    const g = 4;  // gap from center
    const paths: string[] = [];

    // Left-top tick
    if (col > 0) {
      paths.push(`M ${cx - g - d} ${cy - g} L ${cx - g} ${cy - g} L ${cx - g} ${cy - g - d}`);
    }
    // Right-top tick
    if (col < 8) {
      paths.push(`M ${cx + g + d} ${cy - g} L ${cx + g} ${cy - g} L ${cx + g} ${cy - g - d}`);
    }
    // Left-bottom tick
    if (col > 0) {
      paths.push(`M ${cx - g - d} ${cy + g} L ${cx - g} ${cy + g} L ${cx - g} ${cy + g + d}`);
    }
    // Right-bottom tick
    if (col < 8) {
      paths.push(`M ${cx + g + d} ${cy + g} L ${cx + g} ${cy + g} L ${cx + g} ${cy + g + d}`);
    }

    return paths.map((p, idx) => (
      <path
        key={`tick-${col}-${row}-${idx}`}
        d={p}
        fill="none"
        stroke="#c29a72"
        strokeWidth="1.5"
      />
    ));
  };

  const chineseCharacters: { [key in PlayerColor]: { [key in PieceType]: string } } = {
    red: {
      'Tg': '帥',
      'S': '仕',
      'T': '相',
      'M': '傌',
      'X': '俥',
      'P': '炮',
      'B': '兵'
    },
    black: {
      'Tg': '將',
      'S': '士',
      'T': '象',
      'M': '馬',
      'X': '車',
      'P': '砲',
      'B': '卒'
    }
  };

  const vietnameseLabels: { [key in PieceType]: string } = {
    'Tg': 'Tướng',
    'S': 'Sĩ',
    'T': 'Tượng',
    'M': 'Mã',
    'X': 'Xe',
    'P': 'Pháo',
    'B': 'Chốt'
  };

  // Build grid coordinate iterators
  const cols = Array.from({ length: 9 }, (_, i) => i);
  const rows = Array.from({ length: 10 }, (_, i) => i);

  return (
    <div className="relative w-full max-w-lg mx-auto bg-amber-50/60 dark:bg-slate-900 rounded-2xl shadow-xl border-4 border-amber-800/40 p-2 overflow-hidden select-none">
      {/* Wooden texture accents */}
      <div className="absolute inset-0 bg-radial from-transparent to-amber-900/10 pointer-events-none" />
      
      <svg
        viewBox="0 0 720 800"
        className="w-full h-auto rounded-xl drop-shadow-md"
        style={{ touchAction: 'none' }}
      >
        {/* Wood grain pattern background */}
        <rect width="720" height="800" fill="#fdf6e2" stroke="#8b5a2b" strokeWidth="8" className="dark:fill-amber-950/20" />

        {/* Outer border */}
        <rect x="15" y="15" width="690" height="770" fill="none" stroke="#8b5a2b" strokeWidth="2" strokeDasharray="6,4" />

        {/* River Background */}
        <rect
          x={getX(0)}
          y={getY(4)}
          width={gridSpacing * 8}
          height={gridSpacing}
          fill="#faf2d5"
          className="dark:fill-amber-950/40"
        />

        {/* Horizontal Grid Lines */}
        {rows.map(r => (
          <line
            key={`h-line-${r}`}
            x1={getX(0)}
            y1={getY(r)}
            x2={getX(8)}
            y2={getY(r)}
            stroke="#c29a72"
            strokeWidth="2"
          />
        ))}

        {/* Vertical Grid Lines (split by River) */}
        {cols.map(c => {
          if (c === 0 || c === 8) {
            // Border vertical lines are continuous
            return (
              <line
                key={`v-line-${c}`}
                x1={getX(c)}
                y1={getY(0)}
                x2={getX(c)}
                y2={getY(9)}
                stroke="#c29a72"
                strokeWidth="2"
              />
            );
          } else {
            // Intermediary lines are cut by river
            return (
              <g key={`v-line-group-${c}`}>
                <line
                  x1={getX(c)}
                  y1={getY(0)}
                  x2={getX(c)}
                  y2={getY(4)}
                  stroke="#c29a72"
                  strokeWidth="2"
                />
                <line
                  x1={getX(c)}
                  y1={getY(5)}
                  x2={getX(c)}
                  y2={getY(9)}
                  stroke="#c29a72"
                  strokeWidth="2"
                />
              </g>
            );
          }
        })}

        {/* Diagonals for Black Palace (Top) */}
        <line x1={getX(3)} y1={getY(0)} x2={getX(5)} y2={getY(2)} stroke="#c29a72" strokeWidth="2" />
        <line x1={getX(5)} y1={getY(0)} x2={getX(3)} y2={getY(2)} stroke="#c29a72" strokeWidth="2" />

        {/* Diagonals for Red Palace (Bottom) */}
        <line x1={getX(3)} y1={getY(7)} x2={getX(5)} y2={getY(9)} stroke="#c29a72" strokeWidth="2" />
        <line x1={getX(5)} y1={getY(7)} x2={getX(3)} y2={getY(9)} stroke="#c29a72" strokeWidth="2" />

        {/* Ticks for Pháo and Binh Starting Points */}
        {renderTicks(1, 2)}
        {renderTicks(7, 2)}
        {renderTicks(0, 3)}
        {renderTicks(2, 3)}
        {renderTicks(4, 3)}
        {renderTicks(6, 3)}
        {renderTicks(8, 3)}

        {renderTicks(1, 7)}
        {renderTicks(7, 7)}
        {renderTicks(0, 6)}
        {renderTicks(2, 6)}
        {renderTicks(4, 6)}
        {renderTicks(6, 6)}
        {renderTicks(8, 6)}

        {/* River Text */}
        <g>
          <text
            x={200}
            y={400}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#a67c52"
            fontSize="24"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            letterSpacing="6"
            className="opacity-80 dark:fill-amber-600/70 select-none"
          >
            {isFlipped ? "HÁN GIỚI" : "SỞ HÀ"}
          </text>
          <text
            x={520}
            y={400}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#a67c52"
            fontSize="24"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            letterSpacing="6"
            className="opacity-80 dark:fill-amber-600/70 select-none"
          >
            {isFlipped ? "SỞ HÀ" : "HÁN GIỚI"}
          </text>
        </g>

        {/* Highlight active move (From -> To indicators) */}
        {activeMove && (
          <g>
            {/* From highlight */}
            <circle
              cx={getX(activeMove.from.x)}
              cy={getY(activeMove.from.y)}
              r="34"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="3.5"
              strokeDasharray="6,4"
              className="animate-pulse"
            />
            {/* Connection arrow/line */}
            <line
              x1={getX(activeMove.from.x)}
              y1={getY(activeMove.from.y)}
              x2={getX(activeMove.to.x)}
              y2={getY(activeMove.to.y)}
              stroke="#fbbf24"
              strokeWidth="2.5"
              strokeDasharray="4,4"
              opacity="0.8"
            />
            {/* To highlight */}
            <circle
              cx={getX(activeMove.to.x)}
              cy={getY(activeMove.to.y)}
              r="34"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="4.5"
            />
          </g>
        )}

        {/* Selected square highlight */}
        {selectedSquare && (
          <circle
            cx={getX(selectedSquare.x)}
            cy={getY(selectedSquare.y)}
            r="36"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3.5"
          />
        )}

        {/* Interactive Clickable Grid Circles */}
        {onSquareClick &&
          rows.flatMap(r =>
            cols.map(c => (
              <circle
                key={`grid-btn-${c}-${r}`}
                cx={getX(c)}
                cy={getY(r)}
                r="30"
                fill="transparent"
                className="cursor-pointer hover:fill-blue-500/10 active:fill-blue-500/20"
                onClick={() => onSquareClick(c, r)}
              />
            ))
          )}

        {/* Render Pieces */}
        {boardState.map(p => {
          const isRed = p.color === 'red';
          const isSelected = selectedSquare && selectedSquare.x === p.x && selectedSquare.y === p.y;
          const px = getX(p.x);
          const py = getY(p.y);

          return (
            <g
              key={p.id}
              transform={`translate(${px}, ${py})`}
              className="cursor-pointer transition-transform duration-200"
              onClick={(e) => {
                if (onSquareClick) {
                  e.stopPropagation();
                  onSquareClick(p.x, p.y);
                }
              }}
            >
              {/* Wooden base shadow */}
              <circle cx="2" cy="4" r="33" fill="#4d2f10" opacity="0.35" />

              {/* Wooden outer ring */}
              <circle
                cx="0"
                cy="0"
                r="33"
                fill={isRed ? 'url(#red-wood-grad)' : 'url(#black-wood-grad)'}
                stroke={isRed ? '#b91c1c' : '#1e293b'}
                strokeWidth="2.5"
              />

              {/* Wooden inner ring */}
              <circle
                cx="0"
                cy="0"
                r="28"
                fill={isRed ? '#fef2f2' : '#f8fafc'}
                stroke={isRed ? '#fca5a5' : '#94a3b8'}
                strokeWidth="1.5"
                className="dark:fill-slate-100 dark:stroke-slate-300"
              />

              {/* Core characters */}
              {/* Chinese Character in background */}
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fill={isRed ? '#dc2626' : '#0f172a'}
                fontSize="32"
                fontFamily="'Times New Roman', Georgia, serif"
                fontWeight="900"
                className="select-none"
              >
                {chineseCharacters[p.color][p.type]}
              </text>
            </g>
          );
        })}

        {/* SVG Gradients for high-fidelity pieces */}
        <defs>
          {/* Red piece wood radial gradient */}
          <radialGradient id="red-wood-grad" cx="45%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="60%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>

          {/* Black/Blue piece wood radial gradient */}
          <radialGradient id="black-wood-grad" cx="45%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="60%" stopColor="#475569" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
};
