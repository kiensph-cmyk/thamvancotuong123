export type PieceType = 'X' | 'M' | 'T' | 'S' | 'P' | 'B' | 'Tg';
export type PlayerColor = 'red' | 'black';

export interface Piece {
  id: string; // unique identifier
  type: PieceType;
  color: PlayerColor;
  x: number; // 0 to 8
  y: number; // 0 to 9
}

export interface Move {
  index: number; // move number in the game
  fullMoveString: string; // e.g. "1. T3.5" or "1... p8-5"
  rawMove: string; // e.g., "T3.5"
  color: PlayerColor;
  pieceType: PieceType;
  description: string; // e.g. "Tượng 3 tiến 5"
  from: { x: number; y: number };
  to: { x: number; y: number };
  captured?: Piece;
}

/**
 * Returns the standard starting board layout of Chinese Chess (Xiangqi).
 */
export function getInitialBoard(): Piece[] {
  const pieces: Piece[] = [];

  // Black pieces (y = 0 to 4, at the top)
  pieces.push({ id: 'black-X-1', type: 'X', color: 'black', x: 0, y: 0 });
  pieces.push({ id: 'black-M-1', type: 'M', color: 'black', x: 1, y: 0 });
  pieces.push({ id: 'black-T-1', type: 'T', color: 'black', x: 2, y: 0 });
  pieces.push({ id: 'black-S-1', type: 'S', color: 'black', x: 3, y: 0 });
  pieces.push({ id: 'black-Tg',  type: 'Tg', color: 'black', x: 4, y: 0 });
  pieces.push({ id: 'black-S-2', type: 'S', color: 'black', x: 5, y: 0 });
  pieces.push({ id: 'black-T-2', type: 'T', color: 'black', x: 6, y: 0 });
  pieces.push({ id: 'black-M-2', type: 'M', color: 'black', x: 7, y: 0 });
  pieces.push({ id: 'black-X-2', type: 'X', color: 'black', x: 8, y: 0 });

  pieces.push({ id: 'black-P-1', type: 'P', color: 'black', x: 1, y: 2 });
  pieces.push({ id: 'black-P-2', type: 'P', color: 'black', x: 7, y: 2 });

  pieces.push({ id: 'black-B-1', type: 'B', color: 'black', x: 0, y: 3 });
  pieces.push({ id: 'black-B-2', type: 'B', color: 'black', x: 2, y: 3 });
  pieces.push({ id: 'black-B-3', type: 'B', color: 'black', x: 4, y: 3 });
  pieces.push({ id: 'black-B-4', type: 'B', color: 'black', x: 6, y: 3 });
  pieces.push({ id: 'black-B-5', type: 'B', color: 'black', x: 8, y: 3 });

  // Red pieces (y = 5 to 9, at the bottom)
  pieces.push({ id: 'red-X-1', type: 'X', color: 'red', x: 0, y: 9 });
  pieces.push({ id: 'red-M-1', type: 'M', color: 'red', x: 1, y: 9 });
  pieces.push({ id: 'red-T-1', type: 'T', color: 'red', x: 2, y: 9 });
  pieces.push({ id: 'red-S-1', type: 'S', color: 'red', x: 3, y: 9 });
  pieces.push({ id: 'red-Tg',  type: 'Tg', color: 'red', x: 4, y: 9 });
  pieces.push({ id: 'red-S-2', type: 'S', color: 'red', x: 5, y: 9 });
  pieces.push({ id: 'red-T-2', type: 'T', color: 'red', x: 6, y: 9 });
  pieces.push({ id: 'red-M-2', type: 'M', color: 'red', x: 7, y: 9 });
  pieces.push({ id: 'red-X-2', type: 'X', color: 'red', x: 8, y: 9 });

  pieces.push({ id: 'red-P-1', type: 'P', color: 'red', x: 1, y: 7 });
  pieces.push({ id: 'red-P-2', type: 'P', color: 'red', x: 7, y: 7 });

  pieces.push({ id: 'red-B-1', type: 'B', color: 'red', x: 0, y: 6 });
  pieces.push({ id: 'red-B-2', type: 'B', color: 'red', x: 2, y: 6 });
  pieces.push({ id: 'red-B-3', type: 'B', color: 'red', x: 4, y: 6 });
  pieces.push({ id: 'red-B-4', type: 'B', color: 'red', x: 6, y: 6 });
  pieces.push({ id: 'red-B-5', type: 'B', color: 'red', x: 8, y: 6 });

  return pieces;
}

/**
 * Normalizes and parses a single Vietnamese move string on a given board.
 */
export function parseMoveString(
  moveStr: string,
  color: PlayerColor,
  board: Piece[]
): {
  pieceType: PieceType;
  from: { x: number; y: number };
  to: { x: number; y: number };
  description: string;
} | null {
  moveStr = moveStr.trim();
  if (!moveStr) return null;

  let isDoublePiece = false;
  let doublePosition: 'front' | 'back' | null = null;
  
  let remainder = moveStr;
  if (moveStr.startsWith('.') || moveStr.startsWith('/')) {
    isDoublePiece = true;
    doublePosition = moveStr.startsWith('.') ? 'front' : 'back';
    remainder = moveStr.substring(1);
  }

  let pieceTypeStr = '';
  if (remainder.toLowerCase().startsWith('tg')) {
    pieceTypeStr = 'tg';
    remainder = remainder.substring(2);
  } else {
    pieceTypeStr = remainder.charAt(0);
    remainder = remainder.substring(1);
  }

  let pieceType: PieceType;
  const pLower = pieceTypeStr.toLowerCase();
  if (pLower === 'x') pieceType = 'X';
  else if (pLower === 'p') pieceType = 'P';
  else if (pLower === 'm') pieceType = 'M';
  else if (pLower === 't') pieceType = 'T';
  else if (pLower === 's') pieceType = 'S';
  else if (pLower === 'b' || pLower === 'c') pieceType = 'B';
  else if (pLower === 'tg' || pLower === 'v' || pLower === 'k') pieceType = 'Tg';
  else {
    return null;
  }

  let startCol = -1;
  let actionChar = '';
  let endVal = -1;

  if (isDoublePiece) {
    if (remainder.startsWith('.') || remainder.startsWith('/') || remainder.startsWith('-')) {
      actionChar = remainder.charAt(0);
      endVal = parseInt(remainder.substring(1), 10);
    } else {
      return null;
    }
  } else {
    const firstChar = remainder.charAt(0);
    startCol = parseInt(firstChar, 10);
    if (isNaN(startCol) || startCol < 1 || startCol > 9) {
      return null;
    }
    remainder = remainder.substring(1);
    
    actionChar = remainder.charAt(0);
    if (actionChar !== '.' && actionChar !== '/' && actionChar !== '-') {
      return null;
    }
    
    endVal = parseInt(remainder.substring(1), 10);
    if (isNaN(endVal) || endVal < 1 || endVal > 9) {
      return null;
    }
  }

  let candidates = board.filter(p => p.color === color && p.type === pieceType);
  if (candidates.length === 0) return null;

  let movingPiece: Piece | null = null;

  if (isDoublePiece) {
    // Group candidates by x coordinate
    const colGroups: { [key: number]: Piece[] } = {};
    candidates.forEach(p => {
      if (!colGroups[p.x]) colGroups[p.x] = [];
      colGroups[p.x].push(p);
    });

    const dupColumns = Object.keys(colGroups)
      .map(Number)
      .filter(x => colGroups[x].length > 1);

    let dupPieces: Piece[] = [];
    if (dupColumns.length > 0) {
      dupPieces = colGroups[dupColumns[0]];
    } else {
      dupPieces = candidates;
    }

    // Sort y coordinate: Red small y is front; Black small y is back
    dupPieces.sort((a, b) => a.y - b.y);

    if (doublePosition === 'front') {
      movingPiece = color === 'red' ? dupPieces[0] : dupPieces[dupPieces.length - 1];
    } else {
      movingPiece = color === 'red' ? dupPieces[dupPieces.length - 1] : dupPieces[0];
    }
    
    if (movingPiece) {
      startCol = color === 'red' ? (9 - movingPiece.x) : (movingPiece.x + 1);
    }
  } else {
    const startX = color === 'red' ? (9 - startCol) : (startCol - 1);
    const matchedPieces = candidates.filter(p => p.x === startX);
    if (matchedPieces.length === 1) {
      movingPiece = matchedPieces[0];
    } else if (matchedPieces.length > 1) {
      matchedPieces.sort((a, b) => a.y - b.y);
      // Default to front piece if action is advancing, back if retreating
      movingPiece = actionChar === '.' 
        ? (color === 'red' ? matchedPieces[0] : matchedPieces[matchedPieces.length - 1])
        : (color === 'red' ? matchedPieces[matchedPieces.length - 1] : matchedPieces[0]);
    }
  }

  if (!movingPiece) return null;

  const fromX = movingPiece.x;
  const fromY = movingPiece.y;
  let toX = fromX;
  let toY = fromY;

  if (actionChar === '-') {
    toX = color === 'red' ? (9 - endVal) : (endVal - 1);
    toY = fromY;
  } else {
    const isAdvancing = actionChar === '.';
    const isStraight = pieceType === 'X' || pieceType === 'P' || pieceType === 'B';
    
    if (isStraight) {
      const steps = endVal;
      const direction = color === 'red' ? -1 : 1; // Red moves up, Black moves down to advance
      const sign = isAdvancing ? 1 : -1;
      toY = fromY + direction * sign * steps;
      toX = fromX;
    } else {
      toX = color === 'red' ? (9 - endVal) : (endVal - 1);
      
      const dx = Math.abs(toX - fromX);
      let dy = 0;
      
      if (pieceType === 'M') {
        dy = dx === 1 ? 2 : (dx === 2 ? 1 : 0);
      } else if (pieceType === 'T') {
        dy = 2;
      } else if (pieceType === 'S') {
        dy = 1;
      }
      
      const direction = color === 'red' ? -1 : 1;
      const sign = isAdvancing ? 1 : -1;
      toY = fromY + direction * sign * dy;
    }
  }

  if (toX < 0 || toX > 8 || toY < 0 || toY > 9) {
    return null;
  }

  const actionName = actionChar === '.' ? 'tiến' : (actionChar === '/' ? 'thoái' : 'bình');
  const pieceNameMap: { [key in PieceType]: string } = {
    'X': 'Xe',
    'P': 'Pháo',
    'M': 'Mã',
    'T': 'Tượng',
    'S': 'Sĩ',
    'B': 'Binh',
    'Tg': 'Tướng'
  };
  const doublePrefix = isDoublePiece ? (doublePosition === 'front' ? 'Tiền ' : 'Hậu ') : '';
  const pieceName = doublePrefix + pieceNameMap[pieceType];
  const startColStr = isDoublePiece ? '' : `${startCol}`;
  const description = `${pieceName} ${startColStr} ${actionName} ${endVal}`;

  return {
    pieceType,
    from: { x: fromX, y: fromY },
    to: { x: toX, y: toY },
    description
  };
}

/**
 * Splits standard move text into list of individual moves, filtering annotations and formatting.
 */
export function tokenizeMoves(movesText: string): string[] {
  // Normalize whitespaces and brackets
  const cleanedText = movesText
    .replace(/[\[\]\(\)\{\}]/g, ' ') // remove brackets
    .replace(/\s+/g, ' '); // collapse spaces

  const rawTokens = cleanedText.split(/[\s,;\n\r]+/);
  const moves: string[] = [];
  
  for (const t of rawTokens) {
    const clean = t.trim();
    if (!clean) continue;
    
    // Filter move index tokens like "1.", "2.", "10.", "1...", "2..."
    if (/^\d+(\.\.\.)?\.?$/.test(clean)) continue;
    if (/^\d+\.?$/.test(clean)) continue;
    
    // A valid move must have action characters: . or / or -
    if (clean.includes('.') || clean.includes('/') || clean.includes('-')) {
      moves.push(clean);
    }
  }
  
  return moves;
}

/**
 * Executes a list of move strings sequentially to return board positions.
 */
export function getGameStatesFromMoves(movesText: string): {
  moves: Move[];
  states: Piece[][];
  error?: string;
} {
  const tokens = tokenizeMoves(movesText);
  const states: Piece[][] = [getInitialBoard()];
  const moves: Move[] = [];

  let currentBoard = getInitialBoard();

  for (let i = 0; i < tokens.length; i++) {
    const rawMove = tokens[i];
    const isRedTurn = i % 2 === 0;
    const color: PlayerColor = isRedTurn ? 'red' : 'black';
    
    const parsed = parseMoveString(rawMove, color, currentBoard);
    if (!parsed) {
      return {
        moves,
        states,
        error: `Không thể phân tích nước thứ ${Math.floor(i / 2) + 1} (${isRedTurn ? 'Tiên' : 'Hậu'}): "${rawMove}". Vui lòng kiểm tra lại định dạng ký hiệu.`
      };
    }

    const { pieceType, from, to, description } = parsed;
    
    const movingPiece = currentBoard.find(
      p => p.x === from.x && p.y === from.y && p.color === color && p.type === pieceType
    );
    if (!movingPiece) {
      return {
        moves,
        states,
        error: `Không tìm thấy quân ${pieceType} ở cột bắt đầu cho nước đi: "${rawMove}"`
      };
    }

    // Capture check
    const capturedPiece = currentBoard.find(p => p.x === to.x && p.y === to.y);
    
    // Create new board state
    const nextBoard = currentBoard
      .filter(p => p.id !== movingPiece.id && (!capturedPiece || p.id !== capturedPiece.id))
      .map(p => ({ ...p })); // deep clone

    nextBoard.push({
      ...movingPiece,
      x: to.x,
      y: to.y
    });

    currentBoard = nextBoard;
    states.push(currentBoard);

    moves.push({
      index: Math.floor(i / 2) + 1,
      fullMoveString: `${Math.floor(i / 2) + 1}.${isRedTurn ? '' : '...'} ${rawMove}`,
      rawMove,
      color,
      pieceType,
      description,
      from,
      to,
      captured: capturedPiece
    });
  }

  return { moves, states };
}
