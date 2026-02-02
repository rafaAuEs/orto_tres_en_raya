/**
 * GAMESTATS.JS
 * 
 * Componente de visualización de estadísticas del juego
 * 
 */

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {getStatistics, resetStatistics} from '../utils/database';

/**
 * COMPONENTE: GameStats
 *
 * PROPS:
 * @param {boolean} refresh - Flag para forzar actualización de estadísticas
 * 
 * ESTADO:
 * - stats: Objeto con las estadísticas de ambos modos
 * 
 * EXPLICACIÓN HOOKS:
 * - useState: Gestiona el estado local del componente
 * - useEffect: Ejecuta código cuando el componente se monta o actualiza
 *
 */
const GameStats = ({refresh}) => {
  const [stats, setStats] = useState({
    normal: {victoria: 0, derrota: 0, empate: 0, total: 0},
    dificil: {victoria: 0, derrota: 0, empate: 0, total: 0},
  });

  /**
   * Cargar estadísticas de la base de datos
   */
  useEffect(() => {
    loadStatistics();
  }, [refresh]);

  /**
   * Función asíncrona para cargar las estadísticas
   */
  const loadStatistics = async () => {
    try {
      const data = await getStatistics();
      setStats(data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  /**
   * Función para resetear las estadísticas
   * Muestra un diálogo de confirmación antes de proceder
   */
  const handleReset = () => {
    Alert.alert(
      'Resetear Estadísticas',
      '¿Estás seguro de que quieres borrar todas las estadísticas?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Confirmar',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetStatistics();
              await loadStatistics();
              Alert.alert('Éxito', 'Estadísticas reseteadas correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudieron resetear las estadísticas');
            }
          },
        },
      ],
    );
  };

  /**
   * Calcula el porcentaje de victorias
   */
  const getWinRate = (mode) => {
    const {victoria, total} = stats[mode];
    if (total === 0) return 0;
    return ((victoria / total) * 100).toFixed(1);
  };

  /**
   * Renderiza las estadísticas de un modo específico
   */
  const renderModeStats = (mode, title, color) => {
    const {victoria, derrota, empate, total} = stats[mode];
    const winRate = getWinRate(mode);

    return (
      <View style={[styles.modeContainer, {borderLeftColor: color}]}>
        <Text style={[styles.modeTitle, {color: color}]}>{title}</Text>
        
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Victorias</Text>
            <Text style={[styles.statValue, styles.victoryText]}>{victoria}</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Derrotas</Text>
            <Text style={[styles.statValue, styles.defeatText]}>{derrota}</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Empates</Text>
            <Text style={[styles.statValue, styles.drawText]}>{empate}</Text>
          </View>
        </View>

        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>Total: {total} partidas</Text>
          <Text style={styles.winRateText}>Tasa de victoria: {winRate}%</Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>📊 Estadísticas del Juego</Text>

      {renderModeStats('normal', '🎮 Modo Normal', '#4CAF50')}
      {renderModeStats('dificil', '🔥 Modo Difícil', '#F44336')}

      <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
        <Text style={styles.resetButtonText}>🔄 Resetear Estadísticas</Text>
      </TouchableOpacity></ScrollView>
  );
};

/**
 * ESTILOS DEL COMPONENTE
 * 
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 15,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  modeContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  modeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  victoryText: {
    color: '#4CAF50',
  },
  defeatText: {
    color: '#F44336',
  },
  drawText: {
    color: '#FF9800',
  },
  totalContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 10,
    alignItems: 'center',
  },
  totalText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  winRateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  resetButton: {
    backgroundColor: '#F44336',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 20,
  },
  resetButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameStats;
