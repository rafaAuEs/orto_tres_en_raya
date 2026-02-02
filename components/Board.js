/**
 * BOARD.JS
 *
 * Componente del tablero de juego (3x3)
 * 
 * CONCEPTOS CLAVE:
 * - Composición de componentes: Board usa múltiples Cell
 * - Flexbox: Sistema de layout para organizar elementos
 * - Map: Iterar sobre arrays para renderizar componentes
 */

import React from 'react';
import {View, StyleSheet} from 'react-native';
import Cell from './Cell';

/**
 * PROPS:
 * @param {Array} board - Array de 9 elementos con los valores del tablero
 * @param {function} onCellPress - Callback cuando se presiona una casilla
 * @param {boolean} disabled - Si true, todas las casillas están desactivadas
 * 
 * ESTRUCTURA:
 * El tablero se divide en 3 filas, cada una con 3 casillas:
 * - Fila 0: índices [0, 1, 2]
 * - Fila 1: índices [3, 4, 5]
 * - Fila 2: índices [6, 7, 8]
 * 
 * Usamos .slice() para dividir el array de 9 elementos en 3 subarrays.
 * Luego mapeamos cada subarray para crear las casillas de cada fila.
 */
const Board = ({board, onCellPress, disabled}) => {
  /**
   * Renderiza una fila del tablero
   * @param {number} rowIndex - Índice de la fila (0, 1, o 2)
   */
  const renderRow = (rowIndex) => {
    // Calcular los índices de inicio y fin para esta fila
    // Fila 0: slice(0, 3) → [0, 1, 2]
    // Fila 1: slice(3, 6) → [3, 4, 5]
    // Fila 2: slice(6, 9) → [6, 7, 8]
    const start = rowIndex * 3;
    const end = start + 3;
    const row = board.slice(start, end);

    return (
      <View style={styles.row} key={rowIndex}>
        {row.map((value, colIndex) => {
          // Calcular el índice real en el array completo (0-8)
          const index = start + colIndex;
          
          return (
            <Cell
              key={index}
              value={value}
              onPress={() => onCellPress(index)}
              disabled={disabled}
            />
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.board}>
      {/* Renderizar las 3 filas */}
      {[0, 1, 2].map(renderRow)}
    </View>
  );
};

/**
 * ESTILOS
 * 
 * row:
 * - flexDirection: 'row' → Organiza elementos horizontalmente
 * - justifyContent: 'center' → Centra elementos horizontalmente
 * 
 * NOTA SOBRE FLEXBOX:
 * Por defecto, React Native usa flexDirection: 'column' (vertical).
 * Al cambiar a 'row', los elementos se organizan horizontalmente.
 * 
 */
const styles = StyleSheet.create({
  board: {
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

export default Board;
