
import React from 'react';
import {TouchableOpacity, Text, StyleSheet} from 'react-native';

/**
 * COMPONENTE: Cell
 *
 * PROPS:
 * @param {string|null} value - Valor de la casilla: 'X', 'O', o null (vacía)
 * @param {function} onPress - Función callback al presionar la casilla
 * @param {boolean} disabled - Si true, la casilla no se puede presionar
 *
 */
const Cell = ({value, onPress, disabled}) => {
  return (
    <TouchableOpacity
      style={[
        styles.cell,
        value === 'X' && styles.cellX,
        value === 'O' && styles.cellO,
      ]}
      onPress={onPress}
      disabled={disabled || value !== null}
      activeOpacity={0.7}>
      <Text style={[styles.cellText, value === 'X' ? styles.textX : styles.textO]}>
        {value}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cell: {
    width: 100,
    height: 100,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#cccccc',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 5,
    // Sombra para Android
    elevation: 3,
    // Sombra para iOS
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cellX: {
    backgroundColor: '#e3f2fd', // Azul claro para X (jugador)
  },
  cellO: {
    backgroundColor: '#ffebee', // Rojo claro para O (máquina)
  },
  cellText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  textX: {
    color: '#1976d2', // Azul oscuro para X
  },
  textO: {
    color: '#d32f2f', // Rojo oscuro para O
  },
});

export default Cell;
