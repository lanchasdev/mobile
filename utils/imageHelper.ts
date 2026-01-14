// Mapeo de imágenes locales de personajes
const characterImages: Record<string, any> = {
  './assets/characters/eleven.png': require('../assets/characters/eleven.png'),
  './assets/characters/steve.png': require('../assets/characters/steve.png'),
  './assets/characters/billy.png': require('../assets/characters/billy.png'),
  './assets/characters/vecna.png': require('../assets/characters/vecna.png'),
  './assets/characters/dustin.png': require('../assets/characters/dustin.png'),
  './assets/characters/hopper.png': require('../assets/characters/hopper.png'),
  './assets/characters/joyce.png': require('../assets/characters/joyce.png'),
  './assets/characters/mike.png': require('../assets/characters/mike.png'),
  './assets/characters/will.png': require('../assets/characters/will.png'),
  './assets/characters/lucas.png': require('../assets/characters/lucas.png'),
  './assets/characters/max.png': require('../assets/characters/max.png'),
  './assets/characters/nancy.png': require('../assets/characters/nancy.png'),
  './assets/characters/jonathan.png': require('../assets/characters/jonathan.png'),
  './assets/characters/robin.png': require('../assets/characters/robin.png'),
  './assets/characters/demogorgon.png': require('../assets/characters/demogorgon.png'),
  './assets/characters/alexei.png': require('../assets/characters/alexei.png'),
};

// Mapeo de imágenes locales de juegos
const gameImages: Record<string, any> = {
  './assets/games/bkm.png': require('../assets/games/bkm.png'),
  './assets/games/quiz.png': require('../assets/games/quiz.png'),
  './assets/games/wyr.png': require('../assets/games/wyr.png'),
  './assets/games/guess-ch.png': require('../assets/games/guess-ch.png'),
};

/**
 * Obtiene la fuente de imagen correcta para un personaje
 * Si es una ruta local, devuelve el require correspondiente
 * Si es una URL, devuelve la URI directamente
 */
export const getCharacterImageSource = (imagePath: string): any => {
  // Si es una ruta local (empieza con ./assets)
  if (imagePath.startsWith('./assets/')) {
    const localImage = characterImages[imagePath];
    if (localImage) {
      return localImage;
    }
  }
  
  // Si es una URL o ruta no reconocida, devolver como URI
  return { uri: imagePath };
};

/**
 * Obtiene la fuente de imagen correcta para un juego
 * Si es una ruta local, devuelve el require correspondiente
 * Si es una URL, devuelve la URI directamente
 */
export const getGameImageSource = (imagePath: string): any => {
  // Si es una ruta local (empieza con ./assets)
  if (imagePath.startsWith('./assets/')) {
    const localImage = gameImages[imagePath];
    if (localImage) {
      return localImage;
    }
  }
  
  // Si es una URL o ruta no reconocida, devolver como URI
  return { uri: imagePath };
};

