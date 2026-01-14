import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar, NativeModules, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { AppView, UserStats, Language } from './types';
import HomeView from './views/HomeView';
import GamesView from './views/GamesView';
import SettingsView from './views/SettingsView';
import ProgressView from './views/ProgressView';
import BesaCasaMataView from './views/BesaCasaMataView';
import QuizMapView from './views/QuizMapView';
import QuizPlayView from './views/QuizPlayView';
import QuizResultView from './views/QuizResultView';
import WouldYouRatherView from './views/WouldYouRatherView';
import CharacterQuizPlayView from './views/CharacterQuizPlayView';
import CharacterQuizResultView from './views/CharacterQuizResultView';
import CharacterGuessMenuView from './views/CharacterGuessMenuView';
import CharacterGuessPlayView from './views/CharacterGuessPlayView';
import NavigationBar from './components/NavigationBar';
import { UI_STRINGS } from './translations';
import { ACHIEVEMENTS, CHARACTER_QUIZ_QUESTIONS } from './constants';
import { theme } from './styles/theme';

const DEFAULT_STATS: UserStats = {
  globalScore: 0,
  quizLevels: {},
  bkmHistory: { besado: 0, casado: 0, matado: 0 },
  wyrHistory: { total: 0, matches: 0 },
  characterQuizHistory: {},
  characterGuessProgress: {},
  achievements: []
};

const BACKGROUND_MUSIC_URL = 'https://cdn.pixabay.com/audio/2022/10/25/audio_51f04313d3.mp3';

// Función para obtener el idioma del dispositivo
const getDeviceLanguage = (): Language => {
  let locale = 'en';
  
  try {
    // Intentar obtener el locale usando Intl (disponible en JavaScript moderno)
    if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
      const resolvedLocale = Intl.DateTimeFormat().resolvedOptions().locale;
      if (resolvedLocale) {
        locale = resolvedLocale;
      }
    }
    
    // Si Intl no está disponible o no funcionó, intentar con NativeModules
    if (locale === 'en' || !locale) {
      if (Platform.OS === 'ios') {
        const I18nManager = NativeModules.I18nManager;
        if (I18nManager?.localeIdentifier) {
          locale = I18nManager.localeIdentifier;
        } else if (I18nManager?.locale) {
          locale = I18nManager.locale;
        }
      } else if (Platform.OS === 'android') {
        const I18nManager = NativeModules.I18nManager;
        if (I18nManager?.localeIdentifier) {
          locale = I18nManager.localeIdentifier;
        } else {
          // Fallback para Android
          const PlatformConstants = NativeModules.PlatformConstants;
          if (PlatformConstants?.systemLocale) {
            locale = PlatformConstants.systemLocale;
          }
        }
      }
    }
  } catch (error) {
    console.log('Error detecting device language, using default (EN):', error);
    locale = 'en';
  }
  
  // Normalizar el locale (ej: 'es-ES' -> 'es', 'en-US' -> 'en', 'pt-BR' -> 'pt')
  const languageCode = locale.split('-')[0].toLowerCase();
  
  // Mapear a los idiomas soportados
  const languageMap: Record<string, Language> = {
    'es': 'ES',
    'en': 'EN',
    'fr': 'FR',
    'pt': 'PT',
    'it': 'IT',
    'de': 'DE'
  };
  
  return languageMap[languageCode] || 'EN'; // Por defecto inglés si no está soportado
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('HOME');
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [activeCharacterId, setActiveCharacterId] = useState<string>('1');
  const [isUpsideDown, setIsUpsideDown] = useState(false);
  const [language, setLanguage] = useState<Language>(getDeviceLanguage());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false); // Desactivado por defecto - se activa manualmente desde Settings
  
  const [userStats, setUserStats] = useState<UserStats>(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(true);

  const [lastQuizResult, setLastQuizResult] = useState({
    score: 0,
    correct: 0,
    total: 0,
    time: "00:00",
    bonus: 0,
    levelId: 1
  });

  const [lastCharacterQuizResult, setLastCharacterQuizResult] = useState<{
    characterScores: Record<string, number>;
  }>({
    characterScores: {}
  });

  const musicSoundRef = useRef<Audio.Sound | null>(null);
  const musicStartedRef = useRef(false);

  // Load stats and settings from AsyncStorage
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load stats
        const savedStats = await AsyncStorage.getItem('hawkins_user_stats');
        if (savedStats) {
          setUserStats(JSON.parse(savedStats));
        }
        
        // Load settings
        const savedLanguage = await AsyncStorage.getItem('hawkins_language');
        if (savedLanguage) {
          setLanguage(savedLanguage as Language);
        } else {
          // Si no hay idioma guardado, usar el del dispositivo
          const deviceLang = getDeviceLanguage();
          setLanguage(deviceLang);
          await AsyncStorage.setItem('hawkins_language', deviceLang);
        }
        
        const savedUpsideDown = await AsyncStorage.getItem('hawkins_upside_down');
        if (savedUpsideDown !== null) {
          setIsUpsideDown(savedUpsideDown === 'true');
        }
        
        const savedSound = await AsyncStorage.getItem('hawkins_sound');
        if (savedSound !== null) {
          setSoundEnabled(savedSound === 'true');
        }
        
        const savedMusic = await AsyncStorage.getItem('hawkins_music');
        if (savedMusic !== null) {
          setMusicEnabled(savedMusic === 'true');
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Save stats to AsyncStorage
  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem('hawkins_user_stats', JSON.stringify(userStats)).catch(console.error);
    }
  }, [userStats, isLoading]);

  // Save settings to AsyncStorage
  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem('hawkins_language', language).catch(console.error);
    }
  }, [language, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem('hawkins_upside_down', String(isUpsideDown)).catch(console.error);
    }
  }, [isUpsideDown, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem('hawkins_sound', String(soundEnabled)).catch(console.error);
    }
  }, [soundEnabled, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem('hawkins_music', String(musicEnabled)).catch(console.error);
    }
  }, [musicEnabled, isLoading]);

  // Initialize audio
  useEffect(() => {
    const loadAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });
      } catch (error) {
        console.error('Error setting audio mode:', error);
      }
    };
    loadAudio();

    return () => {
      if (musicSoundRef.current) {
        musicSoundRef.current.unloadAsync().catch(() => {
          // Ignorar errores al limpiar
        });
      }
    };
  }, []);

  // Función para cargar música solo cuando el usuario la active desde Settings
  const loadMusic = useCallback(async () => {
    if (musicSoundRef.current) {
      return true; // Ya está cargada
    }

    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: BACKGROUND_MUSIC_URL },
        { shouldPlay: false, isLooping: true, volume: 0.3 }
      );
      musicSoundRef.current = sound;
      musicStartedRef.current = true;
      return true;
    } catch (error: any) {
      // Error silencioso - la música es opcional
      // El error 403 puede ocurrir si el servidor bloquea la solicitud
      // Esto es normal y no afecta la funcionalidad de la app
      console.log('Music unavailable (this is normal if URL is blocked):', error?.message || 'Unknown error');
      musicSoundRef.current = null;
      musicStartedRef.current = true; // Marcar como iniciado para no intentar de nuevo
      return false;
    }
  }, []);

  // Handle music playback - solo cuando el usuario activa música desde Settings
  useEffect(() => {
    const handleMusic = async () => {
      if (musicEnabled) {
        // Si la música está habilitada pero no está cargada, cargarla primero
        if (!musicSoundRef.current) {
          const loaded = await loadMusic();
          if (!loaded) {
            return; // No se pudo cargar, salir silenciosamente
          }
        }
        
        // Intentar reproducir si está cargada
        if (musicSoundRef.current) {
          try {
            await musicSoundRef.current.setIsLoopingAsync(true);
            await musicSoundRef.current.setVolumeAsync(0.3);
            await musicSoundRef.current.playAsync();
          } catch (error: any) {
            // Error silencioso - la música es opcional
            console.log('Music playback error (ignored):', error?.message || 'Unknown error');
          }
        }
      } else {
        // Pausar si está reproduciéndose
        if (musicSoundRef.current) {
          try {
            await musicSoundRef.current.pauseAsync();
          } catch (error: any) {
            // Ignorar errores al pausar
          }
        }
      }
    };
    handleMusic();
  }, [musicEnabled, loadMusic]);

  const checkAchievements = useCallback((stats: UserStats) => {
    const unlockedNow: string[] = [];
    ACHIEVEMENTS.forEach(ach => {
      if (!stats.achievements.includes(ach.id) && ach.requirement(stats)) {
        unlockedNow.push(ach.id);
      }
    });

    if (unlockedNow.length > 0) {
      setUserStats(prev => ({
        ...prev,
        achievements: [...prev.achievements, ...unlockedNow]
      }));
    }
  }, []);

  const handleUserInteraction = () => {
    // Ya no cargamos música automáticamente - solo cuando el usuario la active desde Settings
    // Esto evita errores 403 al iniciar la aplicación
  };

  const updateQuizProgress = (levelId: number, score: number) => {
    setUserStats(prev => {
      const currentLevel = prev.quizLevels[levelId] || { completed: false, highScore: 0 };
      const newHighScore = Math.max(currentLevel.highScore, score);
      const newStats = {
        ...prev,
        globalScore: prev.globalScore + score,
        quizLevels: {
          ...prev.quizLevels,
          [levelId]: { completed: true, highScore: newHighScore }
        }
      };
      setTimeout(() => checkAchievements(newStats), 500);
      return newStats;
    });
  };

  const updateBKMStats = (choices: Record<string, string>) => {
    setUserStats(prev => {
      const counts = { ...prev.bkmHistory };
      Object.values(choices).forEach(choice => {
        if (choice === 'BESA') counts.besado++;
        if (choice === 'CASA') counts.casado++;
        if (choice === 'MATA') counts.matado++;
      });
      const newStats = { ...prev, bkmHistory: counts };
      setTimeout(() => checkAchievements(newStats), 500);
      return newStats;
    });
  };

  const updateWYRStats = (match: boolean) => {
    setUserStats(prev => {
      const newStats = {
        ...prev,
        wyrHistory: {
          total: prev.wyrHistory.total + 1,
          matches: prev.wyrHistory.matches + (match ? 1 : 0)
        }
      };
      setTimeout(() => checkAchievements(newStats), 500);
      return newStats;
    });
  };

  const updateCharacterQuizStats = (characterScores: Record<string, number>) => {
    // Calcular el personaje ganador (mismo lógica que en CharacterQuizResultView)
    const maxScore = Math.max(...Object.values(characterScores));
    const topCharacters = Object.entries(characterScores)
      .filter(([_, score]) => score === maxScore)
      .map(([id]) => id);

    let winnerId = topCharacters[0];
    if (topCharacters.length > 1) {
      // Desempate usando isVillain y leadership
      const { CHARACTERS } = require('./constants');
      const charactersWithTie = topCharacters.map(id => 
        CHARACTERS.find((c: any) => c.id === id)
      ).filter(Boolean);
      
      const sorted = charactersWithTie.sort((a: any, b: any) => {
        if (a.isVillain && !b.isVillain) return -1;
        if (!a.isVillain && b.isVillain) return 1;
        return (b.leadership || 0) - (a.leadership || 0);
      });
      
      winnerId = sorted[0]?.id || topCharacters[0];
    }

    setUserStats(prev => {
      const newStats = {
        ...prev,
        characterQuizHistory: {
          ...(prev.characterQuizHistory || {}),
          [winnerId]: ((prev.characterQuizHistory || {})[winnerId] || 0) + 1
        }
      };
      AsyncStorage.setItem('hawkins_user_stats', JSON.stringify(newStats));
      setTimeout(() => checkAchievements(newStats), 500);
      return newStats;
    });
  };

  const updateCharacterGuessProgress = (characterId: string) => {
    setUserStats(prev => {
      const newStats = {
        ...prev,
        characterGuessProgress: {
          ...(prev.characterGuessProgress || {}),
          [characterId]: true
        }
      };
      AsyncStorage.setItem('hawkins_user_stats', JSON.stringify(newStats));
      return newStats;
    });
  };

  const resetProgress = async () => {
    try {
      // Resetear estadísticas a valores por defecto
      setUserStats(DEFAULT_STATS);
      // Borrar de AsyncStorage
      await AsyncStorage.removeItem('hawkins_user_stats');
    } catch (error) {
      console.error('Error resetting progress:', error);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'HOME': return <HomeView onNavigate={setCurrentView} language={language} setLanguage={setLanguage} onUserInteraction={handleUserInteraction} isUpsideDown={isUpsideDown} />;
      case 'GAMES': return <GamesView onNavigate={setCurrentView} language={language} isUpsideDown={isUpsideDown} />;
      case 'PROGRESS': return <ProgressView stats={userStats} onNavigate={setCurrentView} language={language} isUpsideDown={isUpsideDown} />;
      case 'SETTINGS': return <SettingsView language={language} setLanguage={setLanguage} isUpsideDown={isUpsideDown} setIsUpsideDown={setIsUpsideDown} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} musicEnabled={musicEnabled} setMusicEnabled={setMusicEnabled} onNavigate={setCurrentView} onResetProgress={resetProgress} />;
      case 'BKM': return <BesaCasaMataView onNavigate={setCurrentView} onSave={updateBKMStats} language={language} soundEnabled={soundEnabled} isUpsideDown={isUpsideDown} />;
      case 'QUIZ_MAP': return <QuizMapView stats={userStats} onNavigate={(view, lid) => { if(lid) setActiveLevelId(lid); setCurrentView(view); }} language={language} isUpsideDown={isUpsideDown} />;
      case 'QUIZ_PLAY': return <QuizPlayView language={language} activeLevelId={activeLevelId} soundEnabled={soundEnabled} onNavigate={(view, data) => { if (data) { setLastQuizResult(data); updateQuizProgress(data.levelId, data.score); } setCurrentView(view); }} isUpsideDown={isUpsideDown} />;
      case 'QUIZ_RESULT': return <QuizResultView language={language} result={lastQuizResult} onNavigate={setCurrentView} isUpsideDown={isUpsideDown} />;
      case 'WYR_MODES': return <WouldYouRatherView language={language} mode="SELECT" onNavigate={setCurrentView} soundEnabled={soundEnabled} isUpsideDown={isUpsideDown} />;
      case 'WYR_PLAY': return <WouldYouRatherView language={language} mode="PLAY" onNavigate={setCurrentView} onSave={updateWYRStats} soundEnabled={soundEnabled} isUpsideDown={isUpsideDown} />;
      case 'CHARACTER_QUIZ_PLAY': return <CharacterQuizPlayView language={language} soundEnabled={soundEnabled} onNavigate={(view, data) => { if (data) { setLastCharacterQuizResult(data); updateCharacterQuizStats(data.characterScores); } setCurrentView(view); }} questions={CHARACTER_QUIZ_QUESTIONS} isUpsideDown={isUpsideDown} />;
      case 'CHARACTER_QUIZ_RESULT': return <CharacterQuizResultView language={language} result={lastCharacterQuizResult} onNavigate={setCurrentView} isUpsideDown={isUpsideDown} />;
      case 'CHARACTER_GUESS_MENU': return <CharacterGuessMenuView onNavigate={(view, data) => { if (data?.characterId) { setActiveCharacterId(data.characterId); setCurrentView(view); } else { setCurrentView(view); } }} language={language} isUpsideDown={isUpsideDown} userStats={userStats} activeCharacterId={activeCharacterId} />;
      case 'CHARACTER_GUESS_PLAY': return <CharacterGuessPlayView onNavigate={(view, data) => { if (data?.characterId) { setActiveCharacterId(data.characterId); setCurrentView(view); } else { setCurrentView(view); } }} language={language} soundEnabled={soundEnabled} isUpsideDown={isUpsideDown} characterId={activeCharacterId} onComplete={updateCharacterGuessProgress} userStats={userStats} />;
      default: return <HomeView onNavigate={setCurrentView} language={language} onUserInteraction={handleUserInteraction} isUpsideDown={isUpsideDown} />;
    }
  };

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="light-content" />
          <View style={[styles.container, styles.loadingContainer]}>
            {/* Loading screen can be added here */}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={containerStyle}>
        <StatusBar barStyle="light-content" />
        <View style={containerStyle}>
          <View style={styles.content}>{renderView()}</View>
          <NavigationBar 
            currentView={currentView} 
            onNavigate={setCurrentView} 
            language={language} 
            isUpsideDown={isUpsideDown}
          />
          {isUpsideDown && <View style={styles.upsideDownOverlay} pointerEvents="none" />}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundDark,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  upsideDownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 255, 255, 0.15)', // Cyan tint más visible para efecto upside down (simula hue-rotate(180deg))
    opacity: 0.6,
  },
});

export default App;
