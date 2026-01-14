import React, { useMemo, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Dimensions, Animated } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, Filter, FeGaussianBlur, FeComposite } from 'react-native-svg';
import { AppView, UserStats, Language } from '../types';
import { QUIZ_LEVELS } from '../constants';
import { theme } from '../styles/theme';
import { UI_STRINGS } from '../translations';

const { width, height } = Dimensions.get('window');

interface Props {
  stats: UserStats;
  onNavigate: (view: AppView, levelId?: number) => void;
  language: Language;
  isUpsideDown?: boolean;
}

const QuizMapView: React.FC<Props> = ({ stats, onNavigate, language, isUpsideDown = false }) => {
  const [isLoading, setIsLoading] = React.useState(true);
  const scrollViewRef = useRef<ScrollView>(null);
  
  const spores = useMemo(() => {
    return [...Array(40)].map((_, i) => ({
      id: i,
      left: Math.random() * width,
      top: Math.random() * height * 2,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.8 ? '#ec1313' : '#ffffff',
      delay: Math.random() * -30,
      duration: Math.random() * 15 + 10,
    }));
  }, []);

  const sporeAnimations = useRef(
    spores.map(() => ({
      translateY: new Animated.Value(0),
      opacity: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    // Inicializar animaciones de forma asíncrona sin bloquear el render
    const timeoutId = setTimeout(() => {
      spores.forEach((spore, idx) => {
        const anim = sporeAnimations[idx];
        anim.opacity.setValue(spore.opacity);
        
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim.translateY, {
              toValue: -height * 2,
              duration: spore.duration * 1000,
              delay: spore.delay * 1000,
              useNativeDriver: true,
            }),
            Animated.timing(anim.translateY, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        ).start();
      });
      
      // Marcar como cargado después de inicializar animaciones
      setIsLoading(false);
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, []);
  
  // Calcular el siguiente nivel desbloqueado para hacer scroll automático
  useEffect(() => {
    if (!isLoading && scrollViewRef.current) {
      // Encontrar el primer nivel no completado
      let targetLevelIndex = -1;
      for (let i = 0; i < QUIZ_LEVELS.length; i++) {
        const level = QUIZ_LEVELS[i];
        const isPlayable = i === 0 || stats.quizLevels[QUIZ_LEVELS[i-1].id]?.completed;
        const isCompleted = stats.quizLevels[level.id]?.completed;
        
        if (isPlayable && !isCompleted && level.season !== 5) {
          targetLevelIndex = i;
          break;
        }
      }
      
      // Si no hay nivel pendiente, ir al último completado o al primero
      if (targetLevelIndex === -1) {
        for (let i = QUIZ_LEVELS.length - 1; i >= 0; i--) {
          if (stats.quizLevels[QUIZ_LEVELS[i].id]?.completed) {
            targetLevelIndex = i;
            break;
          }
        }
        if (targetLevelIndex === -1) {
          targetLevelIndex = 0;
        }
      }
      
      // Calcular posición Y para el scroll
      if (targetLevelIndex >= 0) {
        const levelSize = 128;
        const levelSpacing = 48;
        const levelInfoHeight = 80;
        const padding = 24;
        const headerHeight = 100;
        
        const scrollY = padding + (targetLevelIndex * (levelSize + levelSpacing + levelInfoHeight)) - headerHeight;
        
        // Hacer scroll después de un pequeño delay para asegurar que el layout esté listo
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({
            y: Math.max(0, scrollY),
            animated: true,
          });
        }, 300);
      }
    }
  }, [isLoading, stats]);

  const flickerAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Flicker animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(flickerAnim, {
          toValue: 0.8,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(flickerAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
      ])
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -16,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const getPathData = (idx: number) => {
    // Posiciones Y basadas en el espaciado real de los niveles
    const levelSize = 128; // Tamaño del nivel
    const levelSpacing = 48; // theme.spacing.xxl
    const headerHeight = 100; // Altura aproximada del header
    const levelInfoHeight = 80; // Altura aproximada de la info del nivel
    const padding = 24; // theme.spacing.lg
    const levelWrapperPadding = 40; // theme.spacing.xl para los niveles alineados
    
    // Y del centro del nivel actual (desde el inicio del contenido del ScrollView)
    const yStart = padding + (idx * (levelSize + levelSpacing + levelInfoHeight)) + (levelSize / 2);
    // Y del centro del siguiente nivel
    const yEnd = padding + ((idx + 1) * (levelSize + levelSpacing + levelInfoHeight)) + (levelSize / 2);
    
    // X del centro del nivel actual
    const currentAlign = idx % 4;
    const xStart = currentAlign === 1 
      ? width - levelWrapperPadding - 64  // Derecha
      : currentAlign === 2 
      ? levelWrapperPadding + 64  // Izquierda
      : width * 0.5;  // Centro
    
    // X del centro del siguiente nivel
    const nextAlign = (idx + 1) % 4;
    const xEnd = nextAlign === 1 
      ? width - levelWrapperPadding - 64  // Derecha
      : nextAlign === 2 
      ? levelWrapperPadding + 64  // Izquierda
      : width * 0.5;  // Centro
    
    // Curva suave que conecta los puntos
    const controlOffset = Math.abs(yEnd - yStart) * 0.4;
    return `M ${xStart} ${yStart} C ${xStart} ${yStart + controlOffset}, ${xEnd} ${yEnd - controlOffset}, ${xEnd} ${yEnd}`;
  };

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  // Mostrar pantalla de carga mientras se inicializa
  if (isLoading) {
    return (
      <View style={containerStyle}>
        <View style={styles.loadingContainer}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <MaterialIcons name="psychology" size={64} color={theme.colors.primary} />
          </Animated.View>
          <Animated.Text style={[styles.loadingText, { opacity: flickerAnim }]}>
            Hawkins Arcade
          </Animated.Text>
          <Text style={styles.loadingSubtext}>Cargando...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      {/* Grid Background */}
      <View style={styles.gridContainer} pointerEvents="none">
        {[...Array(20)].map((_, i) => (
          <View key={`h-${i}`} style={[styles.gridLine, styles.gridLineHorizontal, { top: i * 50 }]} />
        ))}
        {[...Array(10)].map((_, i) => (
          <View key={`v-${i}`} style={[styles.gridLine, styles.gridLineVertical, { left: i * 50 }]} />
        ))}
      </View>

      {/* Spores */}
      {spores.map((spore, idx) => {
        const anim = sporeAnimations[idx];
        return (
          <Animated.View
            key={spore.id}
            style={[
              styles.spore,
              {
                left: spore.left,
                top: spore.top,
                width: spore.size,
                height: spore.size,
                backgroundColor: spore.color,
                opacity: anim.opacity,
                transform: [{ translateY: anim.translateY }],
                shadowColor: spore.color === '#ec1313' ? '#ec1313' : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: spore.color === '#ec1313' ? 0.5 : 0,
                shadowRadius: 8,
              },
            ]}
            pointerEvents="none"
          />
        );
      })}

      {/* Gradients */}
      <LinearGradient
        colors={['rgba(236, 19, 19, 0.1)', 'transparent', 'rgba(236, 19, 19, 0.1)']}
        style={styles.verticalGradient}
        pointerEvents="none"
      />

      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollView} 
        contentContainerStyle={styles.contentContainer}
      >
        {/* SVG Paths - Dentro del ScrollView para que se muevan con el scroll */}
        <View style={styles.pathsContainer} pointerEvents="none">
          <Svg width={width} height={height * 3} style={styles.svg}>
            <Defs>
              <Filter id="glow">
                <FeGaussianBlur stdDeviation="2.5" result="blur" />
                <FeComposite in="SourceGraphic" in2="blur" operator="over" />
              </Filter>
            </Defs>
            {QUIZ_LEVELS.slice(0, -1).map((level, idx) => {
              const isUnlocked = idx === 0 || stats.quizLevels[level.id]?.completed;
              if (!isUnlocked) return null;
              const pathData = getPathData(idx);
              return (
                <React.Fragment key={`path-${level.id}`}>
                  <Path
                    d={pathData}
                    fill="none"
                    stroke="#ec1313"
                    strokeOpacity="0.1"
                    strokeWidth="4"
                  />
                  <Path
                    d={pathData}
                    fill="none"
                    stroke="#ec1313"
                    strokeWidth="2.5"
                    strokeDasharray="10 20"
                    filter="url(#glow)"
                  />
                </React.Fragment>
              );
            })}
          </Svg>
        </View>
        <View style={styles.header}>
          <View>
            <Animated.Text style={[styles.title, { opacity: flickerAnim }]}>
              {UI_STRINGS[language].quiz.mapTitle}
            </Animated.Text>
            <Text style={styles.status}>{UI_STRINGS[language].quiz.status}</Text>
          </View>
          <View style={styles.scoreBadge}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <MaterialIcons name="stars" size={16} color={theme.colors.primary} />
            </Animated.View>
            <Text style={styles.scoreText}>{stats.globalScore.toLocaleString()} EXP</Text>
          </View>
        </View>

        <View style={styles.levelsContainer}>
          {QUIZ_LEVELS.map((level, idx) => {
            const userLevel = stats.quizLevels[level.id];
            const isPlayable = idx === 0 || stats.quizLevels[QUIZ_LEVELS[idx-1].id]?.completed;
            const isCompleted = userLevel?.completed;
            const isComingSoon = level.season === 5;
            const isAlternate = idx % 4 === 1 || idx % 4 === 2;
            const alignRight = idx % 4 === 1;
            const alignLeft = idx % 4 === 2;
            
            return (
              <View
                key={level.id}
                style={[
                  styles.levelWrapper,
                  alignRight && styles.levelWrapperRight,
                  alignLeft && styles.levelWrapperLeft,
                ]}
              >
                {isPlayable && !isCompleted && !isComingSoon && (
                  <Animated.View
                    style={[
                      styles.playBadgeContainer,
                      { transform: [{ translateY: bounceAnim }] },
                    ]}
                  >
                    <View style={styles.playBadge}>
                      <Text style={styles.playBadgeText}>Jugar</Text>
                    </View>
                    <View style={styles.playBadgeArrow} />
                  </Animated.View>
                )}

                {isComingSoon && (
                  <View style={styles.comingSoonBadge}>
                    <Text style={styles.comingSoonText}>{UI_STRINGS[language].quiz.comingSoon}</Text>
                  </View>
                )}
                
                <Animated.View
                  style={[
                    isPlayable && !isCompleted && !isComingSoon && { opacity: flickerAnim },
                  ]}
                >
                  <TouchableOpacity
                    disabled={!isPlayable || isComingSoon}
                    onPress={() => isPlayable && !isComingSoon && onNavigate('QUIZ_PLAY', level.id)}
                    style={[
                      styles.levelButton,
                      isCompleted && styles.levelButtonCompleted,
                      isComingSoon && styles.levelButtonComingSoon,
                      !isPlayable && styles.levelButtonLocked,
                    ]}
                    activeOpacity={0.9}
                  >
                    <Image source={{ uri: level.image }} style={styles.levelImage} />
                    <View style={[styles.levelOverlay, isComingSoon && styles.levelOverlayComingSoon]} />
                    <View style={styles.levelIconContainer}>
                      <Animated.View style={isPlayable && !isCompleted && !isComingSoon && { transform: [{ scale: pulseAnim }] }}>
                        <MaterialIcons
                          name={isCompleted ? 'check-circle' : isComingSoon ? 'lock-clock' : isPlayable ? 'bolt' : 'lock'}
                          size={48}
                          color={theme.colors.white}
                        />
                      </Animated.View>
                      {isCompleted && (
                        <View style={styles.highScoreBadge}>
                          <Text style={styles.highScoreText}>{userLevel.highScore}</Text>
                        </View>
                      )}
                    </View>
                    {isPlayable && !isComingSoon && (
                      <LinearGradient
                        colors={['transparent', 'rgba(255,255,255,0.05)', 'transparent']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={styles.levelShine}
                      />
                    )}
                  </TouchableOpacity>
                </Animated.View>
                
                <View style={styles.levelInfo}>
                  <Text style={[
                    styles.seasonLabel,
                    isComingSoon && styles.seasonLabelComingSoon,
                    !isPlayable && styles.seasonLabelLocked,
                  ]}>
                    S{level.season}
                  </Text>
                  <Text style={[
                    styles.levelTitle,
                    isComingSoon && styles.levelTitleComingSoon,
                    !isPlayable && styles.levelTitleLocked,
                  ]}>
                    {level.title[language]}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundDark,
  },
  gridContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(236, 19, 19, 0.03)',
  },
  gridLineHorizontal: {
    left: 0,
    right: 0,
    height: 1,
  },
  gridLineVertical: {
    top: 0,
    bottom: 0,
    width: 1,
  },
  spore: {
    position: 'absolute',
    borderRadius: 999,
  },
  verticalGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  pathsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '100%',
    zIndex: 0,
    pointerEvents: 'none',
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: width,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
    backgroundColor: 'rgba(26, 11, 11, 0.9)',
    zIndex: 40,
  },
  title: {
    fontSize: theme.fontSize.xl,
    fontWeight: '900',
    letterSpacing: 4,
    color: theme.colors.primary,
    textTransform: 'uppercase',
    fontStyle: 'italic',
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  status: {
    fontSize: theme.fontSize.xs - 2,
    fontFamily: 'monospace',
    color: theme.colors.white30,
    marginTop: 4,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  scoreText: {
    fontSize: theme.fontSize.xs,
    fontFamily: 'monospace',
    fontWeight: '900',
    color: theme.colors.white,
    opacity: 0.9,
  },
  levelsContainer: {
    padding: theme.spacing.lg,
    alignItems: 'center',
    gap: theme.spacing.xxl,
    minHeight: height * 2,
  },
  levelWrapper: {
    alignItems: 'center',
    zIndex: 10,
  },
  levelWrapperRight: {
    alignSelf: 'flex-end',
    paddingRight: theme.spacing.xl,
  },
  levelWrapperLeft: {
    alignSelf: 'flex-start',
    paddingLeft: theme.spacing.xl,
  },
  playBadgeContainer: {
    position: 'absolute',
    top: -64,
    alignItems: 'center',
    zIndex: 20,
  },
  playBadge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    ...theme.shadow.neon,
    borderWidth: 1,
    borderColor: 'rgba(236, 19, 19, 0.4)',
  },
  playBadgeText: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 4,
  },
  playBadgeArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: theme.colors.primary,
    marginTop: -1,
  },
  comingSoonBadge: {
    position: 'absolute',
    top: -48,
    backgroundColor: '#06b6d4',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    borderWidth: 1,
    borderColor: '#67e8f9',
    zIndex: 20,
  },
  comingSoonText: {
    fontSize: theme.fontSize.xs - 2,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  levelButton: {
    width: 128,
    height: 128,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 4,
    borderColor: theme.colors.primary,
    overflow: 'hidden',
    ...theme.shadow.neon,
  },
  levelButtonCompleted: {
    borderColor: '#22c55e',
  },
  levelButtonComingSoon: {
    borderColor: '#06b6d4',
    opacity: 0.8,
  },
  levelButtonLocked: {
    borderColor: theme.colors.white10,
    opacity: 0.3,
  },
  levelImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  levelOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  levelOverlayComingSoon: {
    backgroundColor: 'rgba(6, 182, 212, 0.7)',
  },
  levelIconContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  highScoreBadge: {
    marginTop: theme.spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: '#22c55e',
    opacity: 0.5,
  },
  highScoreText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    color: '#22c55e',
    fontFamily: 'monospace',
  },
  levelShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    zIndex: 5,
  },
  levelInfo: {
    marginTop: theme.spacing.lg,
    alignItems: 'center',
  },
  seasonLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 8,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  seasonLabelComingSoon: {
    color: '#06b6d4',
    opacity: 0.6,
  },
  seasonLabelLocked: {
    color: theme.colors.white10,
  },
  levelTitle: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white,
    textAlign: 'center',
    maxWidth: 140,
  },
  levelTitleComingSoon: {
    color: '#67e8f9',
    opacity: 0.4,
  },
  levelTitleLocked: {
    color: theme.colors.white10,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.backgroundDark,
  },
  loadingText: {
    fontSize: theme.fontSize.xl,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.primary,
    marginTop: theme.spacing.md,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  loadingSubtext: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.white40,
    marginTop: theme.spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
});

export default QuizMapView;
