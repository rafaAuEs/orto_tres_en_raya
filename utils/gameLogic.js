/**
 * GAMELOGIC.JS
 * 
 * Módulo de lógica del juego Tres en Raya
 * 
 * CONCEPTOS CLAVE:
 * - Matriz 2D: El tablero se representa como array de arrays
 * - Algoritmos de verificación: Comprobar líneas, columnas y diagonales
 * - Estado del juego: null (vacío), 'X' (jugador), 'O' (máquina)
 */

/**
 * CONSTANTE:
 *
 * Define todas las combinaciones ganadoras posibles en el tres en raya.
 * 
 * TABLERO (índices):
 *   0 | 1 | 2
 *  -----------
 *   3 | 4 | 5
 *  -----------
 *   6 | 7 | 8
 * 
 * EXPLICACIÓN:
 * - 3 filas horizontales: [0,1,2], [3,4,5], [6,7,8]
 * - 3 columnas verticales: [0,3,6], [1,4,7], [2,5,8]
 * - 2 diagonales: [0,4,8], [2,4,6]
 * 
 */
export const WINNING_COMBINATIONS = [
  [0, 1, 2], // Fila superior
  [3, 4, 5], // Fila central
  [6, 7, 8], // Fila inferior
  [0, 3, 6], // Columna izquierda
  [1, 4, 7], // Columna central
  [2, 5, 8], // Columna derecha
  [0, 4, 8], // Diagonal principal
  [2, 4, 6], // Diagonal secundaria
];

/**
 * FUNCION: createEmptyBoard
 * 
 * Crea un tablero vacío (array de 9 elementos con valores null).
 * 
 * RETORNA: Array de 9 elementos: [null, null, null, null, null, null, null, null, null]
 * 
 */
export const createEmptyBoard = () => {
  return Array(9).fill(null);
};

/**
 * FUNCION: checkWinner
 * 
 * Verifica si hay un ganador en el tablero actual.
 * 
 * PROPs:
 * @param {Array} board - Array de 9 elementos representando el tablero
 * 
 * RETORNA:
 * - 'X' si gana el jugador
 * - 'O' si gana la máquina
 * - null si no hay ganador
 * 
 * ALGORITMO:
 * 1. Recorre todas las combinaciones ganadoras
 * 2. Para cada combinación, verifica si las 3 casillas tienen el mismo valor
 * 3. Si las 3 casillas coinciden y no son null, hay un ganador
 *
 */
export const checkWinner = (board) => {
  // Recorrer todas las combinaciones ganadoras posibles
  for (let combination of WINNING_COMBINATIONS) {
    const [a, b, c] = combination;

    // Verificar si las tres posiciones tienen el mismo valor y no están vacías
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]; // Retornar el ganador ('X' o 'O')
    }
  }

  return null; // No hay ganador todavía
};

/**
 * FUNCION: checkDraw
 * 
 * Verifica si el juego ha terminado en empate.
 * 
 * PARÁMETROS:
 * @param {Array} board - Array de 9 elementos representando el tablero
 * 
 * RETORNA:
 * - true si hay empate (tablero lleno sin ganador)
 * - false si aún hay casillas disponibles
 * 
 * CONDICIONES DE EMPATE:
 * 1. No hay ganador
 * 2. Todas las casillas están ocupadas
 * 
 */
export const checkDraw = (board) => {
  // Verificar que no haya ganador y que todas las casillas estén ocupadas
  return !checkWinner(board) && board.every(cell => cell !== null);
};

/**
 * FUNCION: getAvailableMoves
 * 
 * Obtiene una lista de todas las casillas vacías (movimientos posibles).
 * 
 * PROPS:
 * @param {Array} board - Array de 9 elementos representando el tablero
 * 
 * RETORNA:
 * Array de índices de casillas vacías. Ejemplo: [0, 2, 4, 7]
 * 
 */
export const getAvailableMoves = (board) => {
  return board
    .map((cell, index) => (cell === null ? index : null))
    .filter(index => index !== null);
};

/**
 * FUNCION: isGameOver
 * 
 * Verifica si el juego ha terminado (hay ganador o empate).
 * 
 * PROPS:
 * @param {Array} board - Array de 9 elementos representando el tablero
 * 
 * RETORNA:
 * - true si el juego ha terminado
 * - false si el juego continúa
 *
 */
export const isGameOver = (board) => {
  return checkWinner(board) !== null || checkDraw(board);
};

/**
 * FUNCION: getGameResult
 * 
 * Obtiene el resultado del juego desde la perspectiva del jugador humano.
 * 
 * PROPS:
 * @param {Array} board - Array de 9 elementos representando el tablero
 * 
 * RETORNA:
 * - 'victoria' si el jugador humano ('X') ganó
 * - 'derrota' si la máquina ('O') ganó
 * - 'empate' si hay empate
 * - null si el juego no ha terminado
 * 
 * USO:
 * Esta función es útil para guardar el resultado en la base de datos.
 * 
 */
export const getGameResult = (board) => {
  const winner = checkWinner(board);
  
  if (winner === 'X') {
    return 'victoria';
  } else if (winner === 'O') {
    return 'derrota';
  } else if (checkDraw(board)) {
    return 'empate';
  }
  
  return null; // Juego en curso
};
