/**
 * AI.JS
 * Módulo de Inteligencia Artificial para el Tres en Raya
 * 
 */

import {
  getAvailableMoves,
  checkWinner,
  checkDraw,
} from './gameLogic';

/**
 * FUNCIÓN: getRandomMove (MODO NORMAL - FÁCIL)
 * 
 * Implementa una IA simple que elige movimientos aleatorios.
 * 
 * PARÁMETROS:
 * @param {Array} board - Tablero actual del juego
 * 
 * RETORNA:
 * Índice de una casilla aleatoria disponible
 * 
 * ALGORITMO:
 * 1. Obtener lista de casillas disponibles
 * 2. Elegir una aleatoriamente
 * 3. Retornar el índice elegido
 * 
 */
export const getRandomMove = (board) => {
  // Obtener todas las casillas vacías
  const availableMoves = getAvailableMoves(board);

  // Si no hay movimientos disponibles, retornar null
  if (availableMoves.length === 0) {
    return null;
  }

  // Generar un índice aleatorio dentro del rango de movimientos disponibles
  const randomIndex = Math.floor(Math.random() * availableMoves.length);

  // Retornar el movimiento aleatorio seleccionado
  return availableMoves[randomIndex];
};

/**
 * FUNCIÓN: minimax (MODO DIFÍCIL - ALGORITMO MINIMAX)
 * 
 * PARÁMETROS:
 * @param {Array} board - Tablero actual
 * @param {boolean} isMaximizing - true si es turno de la IA, false si es del jugador
 * 
*/
const minimax = (board, isMaximizing) => {
  // CASO BASE 1: Verificar si hay un ganador
  const winner = checkWinner(board);
  if (winner === 'O') {
    return 10; // IA gana → mejor escenario para la máquina
  }
  if (winner === 'X') {
    return -10; // Jugador gana → peor escenario para la máquina
  }

  // CASO BASE 2: Verificar si hay empate
  if (checkDraw(board)) {
    return 0; // Empate → escenario neutral
  }

  // CASO RECURSIVO: TURNO DE LA IA (MAXIMIZAR)
  if (isMaximizing) {
    let bestScore = -Infinity; // Empezamos con el peor valor posible

    // Probar cada movimiento disponible
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        // Simular el movimiento de la IA
        board[i] = 'O';

        // Llamada recursiva: ahora es turno del jugador (minimizar)
        const score = minimax(board, false);

        // Deshacer el movimiento (backtracking)
        board[i] = null;

        // Actualizar mejor puntuación
        bestScore = Math.max(score, bestScore);
      }
    }

    return bestScore;
  }

  // CASO RECURSIVO: TURNO DEL JUGADOR (MINIMIZAR)
  else {
    let bestScore = Infinity; // Empezamos con el mejor valor posible para IA

    // Probar cada movimiento disponible
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        // Simular el movimiento del jugador
        board[i] = 'X';

        // Llamada recursiva: ahora es turno de la IA (maximizar)
        const score = minimax(board, true);

        // Deshacer el movimiento (backtracking)
        board[i] = null;

        // Actualizar mejor puntuación
        bestScore = Math.min(score, bestScore);
      }
    }

    return bestScore;
  }
};

/**
 * FUNCIÓN: getBestMove (MODO DIFÍCIL)
 * 
 * PROPS:
 * @param {Array} board - Tablero actual del juego
 * 
 */
export const getBestMove = (board) => {
  let bestScore = -Infinity; // Empezar con el peor valor posible
  let bestMove = null;

  // Evaluar cada movimiento posible
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      // Simular movimiento de la IA
      board[i] = 'O';

      // Evaluar este movimiento con minimax
      // false porque después del movimiento de la IA, es turno del jugador
      const score = minimax(board, false);

      // Deshacer el movimiento
      board[i] = null;

      // Si este movimiento es mejor que los anteriores, guardarlo
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove;
};

/**
 * FUNCIÓN: getAIMove
 * 
 * PROPS:
 * @param {Array} board - Tablero actual del juego
 * @param {string} difficulty - Dificultad: 'normal' o 'dificil'
 * 
 */
export const getAIMove = (board, difficulty = 'normal') => {
  if (difficulty === 'dificil') {
    // Modo difícil: Usar algoritmo Minimax
    return getBestMove(board);
  } else {
    // Modo normal: Usar movimiento aleatorio
    return getRandomMove(board);
  }
};
