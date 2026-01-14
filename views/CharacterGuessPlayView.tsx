import React, { useState, useEffect, useMemo, Fragment, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions, Share, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { AppView, Language, Character } from '../types';
import { UI_STRINGS } from '../translations';
import { theme, getPrimaryColor, getNeonShadow } from '../styles/theme';
import { CHARACTERS } from '../constants';
import { getCharacterImageSource } from '../utils/imageHelper';
import { playFeedbackSound } from '../utils/audioHelper';

const { width } = Dimensions.get('window');

interface Props {
  onNavigate: (view: AppView, data?: any) => void;
  language: Language;
  soundEnabled: boolean;
  isUpsideDown?: boolean;
  characterId?: string;
  onComplete?: (characterId: string) => void;
  userStats?: { characterGuessProgress?: Record<string, boolean> };
}

const CharacterGuessPlayView: React.FC<Props> = ({ 
  onNavigate, 
  language, 
  soundEnabled,
  isUpsideDown = false,
  characterId,
  onComplete,
  userStats
}) => {
  const t = UI_STRINGS[language].characterGuess || UI_STRINGS[language].games;
  const insets = useSafeAreaInsets();
  const primaryColor = getPrimaryColor(isUpsideDown);
  const neonShadow = getNeonShadow(isUpsideDown);

  const character = useMemo(() => {
    return CHARACTERS.find(c => c.id === characterId) || CHARACTERS[0];
  }, [characterId]);

  // Obtener el nombre del personaje correctamente - separar en palabras para mostrar en líneas
  // Para chino, usar el nombre en inglés
  const { characterNameArray, wordBoundaries } = useMemo(() => {
    if (!character?.name) return { characterNameArray: [], wordBoundaries: [] };
    const nameLanguage = language === 'ZH' ? 'EN' : language;
    const name = character.name[nameLanguage].toUpperCase();
    const words = name.split(' ').filter(w => w.length > 0); // Separar por espacios
    const wordBoundaries: number[] = []; // Posiciones donde empieza cada palabra
    const nameArray: string[] = [];
    
    // Construir array de letras y marcar dónde empieza cada palabra
    words.forEach((word, wordIdx) => {
      wordBoundaries.push(nameArray.length); // Marcar inicio de esta palabra
      // Agregar las letras de esta palabra
      word.split('').forEach(char => nameArray.push(char));
    });
    
    return { characterNameArray: nameArray, wordBoundaries };
  }, [character?.id, character?.name, language]);

  // Generar letras mezcladas UNA SOLA VEZ cuando cambia el personaje
  const [availableLetters, setAvailableLetters] = useState<string[]>([]);

  useEffect(() => {
    if (!character || characterNameArray.length === 0) {
      setAvailableLetters([]);
      return;
    }
    
    const correctLetters = [...characterNameArray];
    const extraLetters: string[] = [];
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    
    // Agregar letras aleatorias que no estén en el nombre
    const lettersNotInName = alphabet.filter(letter => !correctLetters.includes(letter));
    const numExtra = Math.max(3, Math.floor(correctLetters.length * 0.5)); // 50% extra o mínimo 3
    
    for (let i = 0; i < numExtra; i++) {
      const randomIndex = Math.floor(Math.random() * lettersNotInName.length);
      extraLetters.push(lettersNotInName[randomIndex]);
    }
    
    // Mezclar todas las letras
    const allLetters = [...correctLetters, ...extraLetters];
    for (let i = allLetters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allLetters[i], allLetters[j]] = [allLetters[j], allLetters[i]];
    }
    
    setAvailableLetters(allLetters);
  }, [character?.id]); // Solo cuando cambia el personaje - las letras se mantienen fijas

  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [selectedLetterIndices, setSelectedLetterIndices] = useState<number[]>([]); // Índices de las letras usadas en availableLetters
  const [score, setScore] = useState(1250);
  const [gameWon, setGameWon] = useState(false);
  const [gameLost, setGameLost] = useState(false);
  const [revealedImage, setRevealedImage] = useState(false);
  const [wrongAttempt, setWrongAttempt] = useState(false);
  
  // Animación de error
  const errorShakeAnim = useRef(new Animated.Value(0)).current;

  // Resetear estado del juego cuando cambia el personaje
  useEffect(() => {
    setSelectedLetters([]);
    setSelectedLetterIndices([]);
    setScore(1250);
    setGameWon(false);
    setGameLost(false);
    setRevealedImage(false);
    setWrongAttempt(false);
  }, [character?.id]);

  // Verificar si la palabra está completa y es correcta
  useEffect(() => {
    if (selectedLetters.length === characterNameArray.length && !gameWon && !gameLost) {
      const selectedWord = selectedLetters.join('');
      const correctWord = characterNameArray.join('');
      
      if (selectedWord === correctWord) {
        // Palabra correcta
        setGameWon(true);
        setRevealedImage(true);
        playFeedbackSound('SUCCESS', soundEnabled);
        if (onComplete) {
          onComplete(character.id);
        }
      } else {
        // Palabra incorrecta - animación sutil con haptics
        setWrongAttempt(true);
        setScore(prev => Math.max(0, prev - 100));
        playFeedbackSound('ERROR', soundEnabled);
        
        // Haptics sutil
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        
        // Animación de error sutil (shake)
        errorShakeAnim.setValue(0);
        Animated.sequence([
          Animated.timing(errorShakeAnim, {
            toValue: 10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(errorShakeAnim, {
            toValue: -10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(errorShakeAnim, {
            toValue: 5,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(errorShakeAnim, {
            toValue: 0,
            duration: 50,
            useNativeDriver: true,
          }),
        ]).start();
        
        // Después de un momento, permitir continuar (NO borrar las letras)
        setTimeout(() => {
          setWrongAttempt(false);
        }, 800);
      }
    }
  }, [selectedLetters, characterNameArray, character.id, onComplete, soundEnabled, gameWon, gameLost]);

  const handleLetterPress = async (letter: string, letterIndex: number) => {
    if (gameWon || gameLost || wrongAttempt) return;
    
    // Verificar si ya seleccionamos todas las letras necesarias
    if (selectedLetters.length >= characterNameArray.length) return;
    
    // Verificar si esta letra específica (por índice) ya está usada
    if (selectedLetterIndices.includes(letterIndex)) return;
    
    // Agregar la letra y su índice a las seleccionadas
    setSelectedLetters(prev => [...prev, letter]);
    setSelectedLetterIndices(prev => [...prev, letterIndex]);
    
    // No mostrar feedback de sonido ni puntuación hasta completar la palabra
    // Esto evita spoilers sobre si la letra es correcta o no
  };

  const handleBackspace = () => {
    if (selectedLetters.length > 0 && !gameWon && !gameLost && !wrongAttempt) {
      setSelectedLetters(prev => prev.slice(0, -1));
      setSelectedLetterIndices(prev => prev.slice(0, -1));
    }
  };

  const handleClear = () => {
    if (!gameWon && !gameLost && !wrongAttempt) {
      setSelectedLetters([]);
      setSelectedLetterIndices([]);
    }
  };

  const handleAskFriend = async () => {
    try {
      // Crear el mensaje con las letras disponibles y el estado actual
      const availableLettersStr = availableLetters.join(' ');
      
      // Mostrar el estado actual de la palabra con espacios visuales
      let currentWordDisplay = '';
      wordBoundaries.forEach((startIdx, wordIdx) => {
        if (wordIdx > 0) currentWordDisplay += ' ';
        const endIdx = wordIdx < wordBoundaries.length - 1 
          ? wordBoundaries[wordIdx + 1] 
          : characterNameArray.length;
        for (let i = startIdx; i < endIdx; i++) {
          currentWordDisplay += i < selectedLetters.length ? selectedLetters[i] : '_';
        }
      });
      
      const message = `¡Ayúdame a adivinar este personaje de Stranger Things!\n\n` +
        `Letras disponibles: ${availableLettersStr}\n` +
        `Palabra actual: ${currentWordDisplay}\n\n` +
        `Descarga la app: https://strangergames.app`;
      
      await Share.share({
        message: message,
        title: 'Adivina el Personaje - Stranger Things'
      });
    } catch (error) {
      console.error('Error al compartir:', error);
    }
  };

  const isLetterUsed = (index: number) => {
    // Verificar si este índice específico ya está en las letras usadas
    return selectedLetterIndices.includes(index);
  };

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  // Calcular nivel basado en el índice del personaje
  const characterIndex = CHARACTERS.findIndex(c => c.id === character.id);
  const level = characterIndex + 1;

  return (
    <View style={containerStyle}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
        <TouchableOpacity onPress={() => onNavigate('CHARACTER_GUESS_MENU')}>
          <MaterialIcons name="arrow-back" size={24} color={primaryColor} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.levelText, { color: primaryColor }]}>{t.level || 'NIVEL'} {level}</Text>
          <Text style={styles.scoreText}>{t.score || 'Score'}: {score}</Text>
        </View>
        <TouchableOpacity
          onPress={handleAskFriend}
          style={styles.askFriendButton}
        >
          <MaterialIcons name="share" size={20} color={primaryColor} />
          <Text style={[styles.askFriendText, { color: primaryColor }]}>
            {t.askFriend || 'PREGUNTAR A UN AMIGO'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Image Area */}
      <View style={styles.imageContainer}>
        <View style={styles.imageBox}>
          <Image 
            source={getCharacterImageSource(character.image)} 
            style={[
              styles.characterImage,
              !revealedImage && styles.characterImageBlurred
            ]}
            resizeMode="cover"
            blurRadius={revealedImage ? 0 : 20}
          />
          {!revealedImage && (
            <View style={styles.blurOverlay} />
          )}
        </View>
      </View>

      {/* Word Display - Palabra que está formando */}
      <Animated.View 
        style={[
          styles.wordContainer,
          {
            transform: [
              {
                translateX: errorShakeAnim
              }
            ]
          }
        ]}
      >
        {/* Separar en palabras y mostrar cada una en su propia línea */}
        {(() => {
          const words: Array<{ startIdx: number; endIdx: number; letters: string[] }> = [];
          
          // Agrupar letras por palabras
          wordBoundaries.forEach((startIdx, wordIdx) => {
            const endIdx = wordIdx < wordBoundaries.length - 1 
              ? wordBoundaries[wordIdx + 1] 
              : characterNameArray.length;
            const letters = characterNameArray.slice(startIdx, endIdx);
            words.push({ startIdx, endIdx, letters });
          });
          
          return (
            <View style={styles.wordsContainer}>
              {words.map((word, wordIdx) => (
                <View key={wordIdx} style={styles.wordRow}>
                  {word.letters.map((char, charIdx) => {
                    const globalIdx = word.startIdx + charIdx;
                    const isFilled = globalIdx < selectedLetters.length;
                    
                    return (
                      <View 
                        key={globalIdx}
                        style={[
                          styles.letterSlot,
                          isFilled && styles.letterSlotFilled,
                          wrongAttempt && globalIdx === selectedLetters.length && styles.letterSlotError
                        ]}
                      >
                        <Text style={styles.letterText}>
                          {isFilled ? selectedLetters[globalIdx] : '_'}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          );
        })()}
        <Text style={[styles.guessLabel, { color: primaryColor }]}>
          {t.guessLabel || 'ADIVINA EL PERSONAJE'}
        </Text>
        
        {/* Botones de acción - siempre visibles en horizontal */}
        <View style={styles.actionButtonsTop}>
          <TouchableOpacity
            onPress={handleClear}
            disabled={selectedLetters.length === 0 || gameWon || gameLost || wrongAttempt}
            style={[
              styles.actionButtonTop,
              selectedLetters.length > 0 && !gameWon && !gameLost && !wrongAttempt 
                ? { backgroundColor: primaryColor, borderColor: primaryColor }
                : { backgroundColor: theme.colors.white10, borderColor: theme.colors.white20 },
              (selectedLetters.length === 0 || gameWon || gameLost || wrongAttempt) && styles.actionButtonTopDisabled
            ]}
            activeOpacity={0.7}
          >
            <MaterialIcons 
              name="refresh" 
              size={18} 
              color={selectedLetters.length > 0 && !gameWon && !gameLost && !wrongAttempt ? theme.colors.white : theme.colors.white40} 
            />
            <Text style={[
              styles.actionButtonTopText,
              { color: selectedLetters.length > 0 && !gameWon && !gameLost && !wrongAttempt ? theme.colors.white : theme.colors.white40 }
            ]}>
              {t.clear || 'LIMPIAR'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleBackspace}
            disabled={selectedLetters.length === 0 || gameWon || gameLost || wrongAttempt}
            style={[
              styles.actionButtonTop,
              selectedLetters.length > 0 && !gameWon && !gameLost && !wrongAttempt 
                ? { backgroundColor: primaryColor, borderColor: primaryColor }
                : { backgroundColor: theme.colors.white10, borderColor: theme.colors.white20 },
              (selectedLetters.length === 0 || gameWon || gameLost || wrongAttempt) && styles.actionButtonTopDisabled
            ]}
            activeOpacity={0.7}
          >
            <MaterialIcons 
              name="backspace" 
              size={18} 
              color={selectedLetters.length > 0 && !gameWon && !gameLost && !wrongAttempt ? theme.colors.white : theme.colors.white40} 
            />
            <Text style={[
              styles.actionButtonTopText,
              { color: selectedLetters.length > 0 && !gameWon && !gameLost && !wrongAttempt ? theme.colors.white : theme.colors.white40 }
            ]}>
              {t.delete || 'BORRAR'}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Available Letters Grid */}
      <View style={styles.lettersContainer}>
        <View style={styles.lettersGrid}>
          {availableLetters.map((letter, index) => {
            const used = isLetterUsed(index);
            return (
              <TouchableOpacity
                key={`${letter}-${index}`}
                onPress={() => handleLetterPress(letter, index)}
                disabled={used || gameWon || gameLost || wrongAttempt}
                style={[
                  styles.letterButton,
                  used && styles.letterButtonUsed,
                  (wrongAttempt || gameWon || gameLost) && styles.letterButtonDisabled
                ]}
              >
                <Text style={[
                  styles.letterButtonText,
                  used && styles.letterButtonTextUsed
                ]}>
                  {letter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Game Over Modal */}
      {(gameWon || gameLost) && (() => {
        // Calcular el siguiente personaje si se ganó
        let nextCharacter: Character | null = null;
        
        if (gameWon) {
          const currentIndex = CHARACTERS.findIndex(c => c.id === character.id);
          if (currentIndex >= 0 && currentIndex < CHARACTERS.length - 1) {
            nextCharacter = CHARACTERS[currentIndex + 1];
          }
        }
        
        // El siguiente personaje está desbloqueado si el actual está completado
        // Como acabamos de completar el nivel actual, el siguiente se desbloquea automáticamente
        const progress = userStats?.characterGuessProgress || {};
        const isNextUnlocked = gameWon && nextCharacter && progress[character.id] === true;
        
        return (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {gameWon && (
                <View style={styles.modalImageContainer}>
                  <Image 
                    source={getCharacterImageSource(character.image)} 
                    style={styles.modalCharacterImage}
                    resizeMode="cover"
                  />
                </View>
              )}
              <Text style={[styles.modalTitle, { color: primaryColor }]}>
                {gameWon ? (t.correct || '¡CORRECTO!') : (t.gameOver || 'GAME OVER')}
              </Text>
              <Text style={styles.modalSubtitle}>
                {gameWon 
                  ? (t.correctMessage || '¡Es {name}!').replace('{name}', character.name[language === 'ZH' ? 'EN' : language])
                  : (t.wrongMessage || 'El personaje era {name}').replace('{name}', character.name[language === 'ZH' ? 'EN' : language])
                }
              </Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  onPress={() => onNavigate('CHARACTER_GUESS_MENU')}
                  style={[styles.modalButton, { borderColor: primaryColor }]}
                >
                  <Text style={[styles.modalButtonText, { color: primaryColor }]}>{t.menu || 'MENÚ'}</Text>
                </TouchableOpacity>
                {gameWon && nextCharacter && isNextUnlocked && (
                  <TouchableOpacity
                    onPress={() => {
                      // Navegar al siguiente personaje (solo si está desbloqueado)
                      onNavigate('CHARACTER_GUESS_PLAY', { characterId: nextCharacter!.id });
                    }}
                    style={[styles.modalButton, styles.modalButtonPrimary, { backgroundColor: primaryColor }]}
                  >
                    <Text style={styles.modalButtonTextPrimary}>{t.next || 'SIGUIENTE'}</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        );
      })()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundDark,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
  },
  headerCenter: {
    alignItems: 'center',
  },
  levelText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scoreText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '700',
    color: theme.colors.white,
    marginTop: 2,
  },
  askFriendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    padding: theme.spacing.xs,
  },
  askFriendText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  imageContainer: {
    padding: theme.spacing.sm,
    alignItems: 'center',
  },
  imageBox: {
    width: width - theme.spacing.md * 2,
    aspectRatio: 16 / 9, // Formato horizontal
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: theme.colors.white10,
    position: 'relative',
  },
  characterImage: {
    width: '100%',
    height: '100%',
  },
  characterImageBlurred: {
    opacity: 0.7,
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 1,
  },
  wordContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    alignItems: 'center',
  },
  wordsContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
    gap: theme.spacing.sm,
  },
  wordRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'nowrap', // Intentar mantener cada palabra en una línea
  },
  letterSlot: {
    minWidth: 28,
    width: 28,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 3,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    borderColor: theme.colors.white20,
    backgroundColor: theme.colors.white10,
  },
  letterSlotFilled: {
    borderColor: theme.colors.white60,
    backgroundColor: theme.colors.white20,
  },
  letterText: {
    fontSize: theme.fontSize.xl,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
  },
  actionButtonsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
    width: '100%',
    paddingHorizontal: theme.spacing.xs,
  },
  actionButtonTop: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    minHeight: 40,
  },
  actionButtonTopDisabled: {
    opacity: 0.5,
  },
  actionButtonTopText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  guessLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  lettersContainer: {
    padding: theme.spacing.sm,
    flex: 1,
    justifyContent: 'flex-start',
    paddingBottom: 100, // Espacio para evitar que quede por encima
  },
  lettersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  letterButton: {
    width: 36,
    height: 36,
    backgroundColor: theme.colors.white10,
    borderRadius: theme.borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.white20,
  },
  letterButtonUsed: {
    backgroundColor: theme.colors.white10,
    opacity: 0.3,
    borderColor: theme.colors.white10,
  },
  letterButtonDisabled: {
    opacity: 0.5,
  },
  letterButtonText: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
  },
  letterButtonTextUsed: {
    color: theme.colors.white40,
  },
  letterSlotError: {
    borderColor: '#ef4444',
    backgroundColor: '#ef444420',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.white10,
    width: '100%',
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: theme.spacing.sm,
  },
  modalSubtitle: {
    fontSize: theme.fontSize.base,
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  modalImageContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.white10,
  },
  modalCharacterImage: {
    width: '100%',
    height: '100%',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    borderWidth: 0,
  },
  modalButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  modalButtonTextPrimary: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white,
  },
});

export default CharacterGuessPlayView;


