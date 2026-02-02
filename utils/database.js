
import * as SQLite from 'expo-sqlite';

let database = null;

export const initDatabase = async () => {
  try {
    database = await SQLite.openDatabaseAsync('TresEnRaya.db');
    
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS game_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        mode TEXT NOT NULL,
        result TEXT NOT NULL,
        date TEXT NOT NULL
      );
    `);

    console.log('✅ Base de datos inicializada');
    return database;
  } catch (error) {
    console.error('❌ Error al inicializar BD:', error);
    throw error;
  }
};

export const saveGameResult = async (mode, result) => {
  try {
    if (!database) await initDatabase();
    
    const date = new Date().toISOString();
    await database.runAsync(
      'INSERT INTO game_stats (mode, result, date) VALUES (?, ?, ?)',
      [mode, result, date]
    );
    
    console.log(`✅ Guardado: ${mode} - ${result}`);
  } catch (error) {
    console.error('❌ Error al guardar:', error);
  }
};

export const getStatistics = async () => {
  try {
    if (!database) await initDatabase();
    
    const results = await database.getAllAsync(`
      SELECT mode, result, COUNT(*) as count
      FROM game_stats
      GROUP BY mode, result
    `);

    const stats = {
      normal: { victoria: 0, derrota: 0, empate: 0, total: 0 },
      dificil: { victoria: 0, derrota: 0, empate: 0, total: 0 },
    };

    results.forEach(row => {
      if (stats[row.mode]) {
        stats[row.mode][row.result] = row.count;
        stats[row.mode].total += row.count;
      }
    });

    return stats;
  } catch (error) {
    console.error('❌ Error al obtener stats:', error);
    return {
      normal: { victoria: 0, derrota: 0, empate: 0, total: 0 },
      dificil: { victoria: 0, derrota: 0, empate: 0, total: 0 },
    };
  }
};

export const resetStatistics = async () => {
  try {
    if (!database) await initDatabase();
    await database.runAsync('DELETE FROM game_stats');
    console.log('✅ Estadísticas reseteadas');
  } catch (error) {
    console.error('❌ Error al resetear:', error);
  }
};

export const closeDatabase = async () => {
  if (database) {
    try {
      await database.closeAsync();
      database = null;
      console.log('✅ BD cerrada');
    } catch (error) {
      console.error('❌ Error al cerrar:', error);
    }
  }
};
