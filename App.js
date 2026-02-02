/**
 * APP.JS
 * 
 * Componente principal de la aplicaciónTres en Raya
 * 
 * CONCEPTOS CLAVE:
 * - Estado global de la aplicación
 * - Ciclo de vida del juego
 * - Interacción entre componentes
 * - Navegación entre pantallas (juego/estadísticas)
 * 
 */

import React, {useState, useEffect} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Modal,
} from 'react-native';
import Board from './components/Board';
import GameStats from './components/GameStats';
import {
  createEmptyBoard,
  checkWinner,
  checkDraw,
  getGameResult,
} from './utils/gameLogic';
import {getAIMove} from './utils/ai';
import {initDatabase, saveGameResult} from './utils/database';

/**
 * App
 * 
 */
const App = () => {
  /**
   * board: Array de 9 elementos que representa el tablero
   * Valores posibles: null (vacío), 'X' (jugador), 'O' (máquina)
   */
  const [board, setBoard] = useState(createEmptyBoard());

  /**
   * currentPlayer: Jugador actual ('X' = humano, 'O' = máquina)
   */
  const [currentPlayer, setCurrentPlayer] = useState('X');

  /**
   * gameMode: Modo de juego actual
   * - 'normal': IA aleatoria (fácil)
   * - 'dificil': IA con Minimax (difícil)
   */
  const [gameMode, setGameMode] = useState('normal');

  /**
   * gameActive: Indica si el juego está en curso
   */
  const [gameActive, setGameActive] = useState(true);

  /**
   * screen: Pantalla actual ('menu', 'game', 'stats')
   */
  const [screen, setScreen] = useState('menu');

  /**
   * statsRefresh: Flag para forzar actualización de estadísticas
   */
  const [statsRefresh, setStatsRefresh] = useState(0);

  /**
   * useEffect: Inicializar la base de datos cuando se monta el componente
   * 
   */
  useEffect(() => {
    initDatabase().catch(error => {
      console.error('Error al inicializar la base de datos:', error);
      Alert.alert('Error', 'No se pudo inicializar la base de datos');
    });
  }, []);

  /**
   * useEffect: Gestionar el turno de la IA
   * 
   */
  useEffect(() => {
    if (currentPlayer === 'O' && gameActive) {
      // Retardo de 500ms para que se vea más natural
      const timer = setTimeout(() => {
        makeAIMove();
      }, 500);

      // Cleanup: Cancelar el timer si el componente se desmonta
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, gameActive]);
  /**
   * FUNCION: handleCellPress
   * 
   * Maneja el evento cuando el jugador humano presiona una casilla.
   * 
   * PROPS:
   * @param {number} index - Índice de la casilla presionada (0-8)
   * 
   * FLUJO:
   * 1. Verificar que el juego esté activo y sea turno del jugador
   * 2. Verificar que la casilla esté vacía
   * 3. Colocar la ficha del jugador
   * 4. Verificar si hay ganador o empate
   * 5. Cambiar turno a la máquina
   * 
   */
  const handleCellPress = (index) => {
    // Validaciones
    if (!gameActive || currentPlayer !== 'X' || board[index] !== null) {
      return;
    }

    // Crear nuevo tablero con el movimiento del jugador
    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);

    // Verificar fin del juego
    if (checkGameEnd(newBoard)) {
      return;
    }

    // Cambiar turno a la máquina
    setCurrentPlayer('O');
  };

  /**
   * FUNCION: makeAIMove
   * 
   * Ejecuta el movimiento de la IA según el modo de juego.
   * 
   * FLUJO:
   * 1. Obtener el mejor movimiento según el modo (normal o difícil)
   * 2. Colocar la ficha de la máquina
   * 3. Verificar si hay ganador o empate
   * 4. Cambiar turno al jugador
   * 
   */
  const makeAIMove = () => {
    // Obtener movimiento de la IA según dificultad
    const aiMove = getAIMove(board, gameMode);

    if (aiMove === null) {
      return; // No hay movimientos disponibles
    }

    // Crear nuevo tablero con el movimiento de la IA
    const newBoard = [...board];
    newBoard[aiMove] = 'O';
    setBoard(newBoard);

    // Verificar fin del juego
    if (checkGameEnd(newBoard)) {
      return;
    }

    // Cambiar turno al jugador
    setCurrentPlayer('X');
  };

  /**
   * FUNCION: checkGameEnd
   * 
   * Verifica si el juego ha terminado y maneja el resultado.
   * 
   * PROPS:
   * @param {Array} currentBoard - Tablero actual
   * 
   * FLUJO:
   * 1. Verificar si hay ganador
   * 2. Verificar si hay empate
   * 3. Guardar resultado en la base de datos
   * 4. Mostrar mensaje al jugador
   * 
   */
  const checkGameEnd = (currentBoard) => {
    const winner = checkWinner(currentBoard);
    const isDraw = checkDraw(currentBoard);

    if (winner || isDraw) {
      setGameActive(false);

      // Obtener resultado del juego
      const result = getGameResult(currentBoard);

      // Guardar en la base de datos
      if (result) {
        saveGameResult(gameMode, result)
          .then(() => {
            console.log('✅ Resultado guardado en la base de datos');
            setStatsRefresh(prev => prev + 1); // Actualizar estadísticas
          })
          .catch(error => {
            console.error('❌ Error al guardar resultado:', error);
          });
      }

      // Mostrar mensaje al jugador
      let message = '';
      if (winner === 'X') {
        message = '🎉 ¡Felicidades! Has ganado';
      } else if (winner === 'O') {
        message = '😔 La máquina ha ganado';
      } else {
        message = '🤝 Empate';
      }

      // Mostrar alerta con opción de jugar de nuevo
      setTimeout(() => {
        Alert.alert(
          'Fin del Juego',
          message,
          [
            {
              text: 'Ver Estadísticas',
              onPress: () => setScreen('stats'),
            },
            {
              text: 'Jugar de Nuevo',
              onPress: resetGame,
            },
          ],
        );
      }, 500);

      return true;
    }

    return false;
  };

  /**
   * FUNCION: resetGame
   * 
   * Reinicia el juego manteniendo el mismo modo de dificultad.
   * 
   */
  const resetGame = () => {
    setBoard(createEmptyBoard());
    setCurrentPlayer('X');
    setGameActive(true);
  };

  /**
   * FUNCION: startNewGame
   * 
   * Inicia un nuevo juego con el modo de dificultad seleccionado.
   * 
   * PROPS:
   * @param {string} mode - Modo de juego ('normal' o 'dificil')
   * 
   */
  const startNewGame = (mode) => {
    setGameMode(mode);
    setBoard(createEmptyBoard());
    setCurrentPlayer('X');
    setGameActive(true);
    setScreen('game');
  };

  /**
   * PANTALLA: Menú Principal
   * 
   */
  const renderMenu = () => (
    <View style={styles.menuContainer}>
      <Text style={styles.title}>Tres en Raya</Text>
      <Text style={styles.subtitle}>Elige el modo de juego</Text>

      <TouchableOpacity
        style={[styles.menuButton, styles.normalButton]}
        onPress={() => startNewGame('normal')}>
        <Text style={styles.menuButtonText}>🎯 Modo Normal</Text>
        <Text style={styles.menuButtonSubtext}>IA Aleatoria - Fácil</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.menuButton, styles.difficultButton]}
        onPress={() => startNewGame('dificil')}>
        <Text style={styles.menuButtonText}>🔥 Modo Difícil</Text>
        <Text style={styles.menuButtonSubtext}>IA Minimax - Casi Imposible</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.menuButton, styles.statsButton]}
        onPress={() => setScreen('stats')}>
        <Text style={styles.menuButtonText}>📊 Ver Estadísticas</Text>
      </TouchableOpacity>

    </View>
  );

  /**
   * PANTALLA: Juego
   * 
   */
  const renderGame = () => (
    <View style={styles.gameContainer}>
      <View style={styles.header}>
        <Text style={styles.gameTitle}>Tres en Raya</Text>
        <Text style={styles.modeLabel}>
          {gameMode === 'normal' ? '🎯 Modo Normal' : '🔥 Modo Difícil'}
        </Text>
      </View>

      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>
          {gameActive
            ? currentPlayer === 'X'
              ? '🎮 Tu turno (X)'
              : '🤖 Turno de la máquina (O)'
            : '🏁 Juego terminado'}
        </Text>
      </View>

      <Board
        board={board}
        onCellPress={handleCellPress}
        disabled={!gameActive || currentPlayer !== 'X'}
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={resetGame}>
          <Text style={styles.actionButtonText}>🔄 Reiniciar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => setScreen('menu')}>
          <Text style={styles.actionButtonText}>🏠 Menú</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, {backgroundColor: '#1976d2'}]} />
          <Text style={styles.legendText}>X = Tú (Jugador)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, {backgroundColor: '#d32f2f'}]} />
          <Text style={styles.legendText}>O = Máquina (IA)</Text>
        </View>
      </View>
    </View>
  );

  /**
   * PANTALLA: Estadísticas
   * 
   */
  const renderStats = () => (
    <View style={styles.statsContainer}>
      <GameStats refresh={statsRefresh} />
      
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setScreen('menu')}>
        <Text style={styles.backButtonText}>⬅️ Volver al Menú</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f0f0f0" />
      
      {screen === 'menu' && renderMenu()}
      {screen === 'game' && renderGame()}
      {screen === 'stats' && renderStats()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
  },
  
  // Estilos del Menú
  menuContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
  },
  menuButton: {
    width: '100%',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  normalButton: {
    backgroundColor: '#4CAF50',
  },
  difficultButton: {
    backgroundColor: '#F44336',
  },
  statsButton: {
    backgroundColor: '#2196F3',
  },
  menuButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  menuButtonSubtext: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  infoBox: {
    marginTop: 40,
    padding: 15,
    backgroundColor: '#e3f2fd',
    borderRadius: 10,
  },
  infoText: {
    fontSize: 12,
    color: '#1976d2',
    textAlign: 'center',
    marginBottom: 3,
  },

  // Estilos del Juego
  gameContainer: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  gameTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  modeLabel: {
    fontSize: 18,
    color: '#666',
    marginTop: 5,
  },
  statusContainer: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
    elevation: 3,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    elevation: 3,
  },
  secondaryButton: {
    backgroundColor: '#2196F3',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  legendContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 10,
  },
  legendText: {
    fontSize: 16,
    color: '#333',
  },

  // Estilos de Estadísticas
  statsContainer: {
    flex: 1,
  },
  backButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    margin: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default App;
