import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import AnimatedCircle from '../components/AnimatedCircle';
import { ACHIEVEMENTS, QUIZ_LEVELS } from '../constants';
import { theme } from '../styles/theme';
import { UI_STRINGS } from '../translations';
import { AppView, Language, UserStats } from '../types';

const { width } = Dimensions.get('window');

interface Props {
  stats: UserStats;
  onNavigate: (view: AppView) => void;
  language: Language;
  isUpsideDown?: boolean;
}

const ProgressView: React.FC<Props> = ({ stats, onNavigate, language, isUpsideDown = false }) => {
  const t = UI_STRINGS[language].progress;
  const tAch = UI_STRINGS[language].achievements;
  const [selectedAchievement, setSelectedAchievement] = useState<string | null>(null);

  const quizLevelsCompleted = Object.values(stats.quizLevels).filter(l => l.completed).length;
  const quizPercentage = Math.round((quizLevelsCompleted / QUIZ_LEVELS.length) * 100);

  const bkmTotal = stats.bkmHistory.besado + stats.bkmHistory.casado + stats.bkmHistory.matado;
  const wyrPercentage = stats.wyrHistory.total > 0
    ? Math.round((stats.wyrHistory.matches / stats.wyrHistory.total) * 100)
    : 0;


  const getBKMPath = () => {
    if (bkmTotal === 0) return null;
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const besaSize = (stats.bkmHistory.besado / bkmTotal) * circumference;
    const casaSize = (stats.bkmHistory.casado / bkmTotal) * circumference;
    const mataSize = (stats.bkmHistory.matado / bkmTotal) * circumference;
    const besaOffset = 0;
    const casaOffset = -besaSize;
    const mataOffset = -(besaSize + casaSize);
    return { besaSize, casaSize, mataSize, circumference, besaOffset, casaOffset, mataOffset };
  };

  const bkmPaths = getBKMPath();
  const besaAnim = useRef(new Animated.Value(0)).current;
  const casaAnim = useRef(new Animated.Value(0)).current;
  const mataAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scorePulseAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (bkmPaths) {
      Animated.parallel([
        Animated.timing(besaAnim, {
          toValue: bkmPaths.besaSize,
          duration: 700,
          useNativeDriver: false,
        }),
        Animated.timing(casaAnim, {
          toValue: bkmPaths.casaSize,
          duration: 700,
          useNativeDriver: false,
        }),
        Animated.timing(mataAnim, {
          toValue: bkmPaths.mataSize,
          duration: 700,
          useNativeDriver: false,
        }),
      ]).start();
    }

    Animated.loop(
      Animated.sequence([
        Animated.timing(scorePulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scorePulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -4,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [bkmPaths, besaAnim, casaAnim, mataAnim, pulseAnim, scorePulseAnim, bounceAnim]);

  const getRank = () => {
    if (stats.globalScore > 10000) return t.hero;
    if (stats.globalScore > 5000) return t.paladin;
    return t.novice;
  };

  const handleOpenApp = async (appName: string, packageName: string, storeUrl: string) => {
    try {
      // Intentar abrir la app usando el package name
      const appUrl = `${packageName}://`;
      const canOpen = await Linking.canOpenURL(appUrl);

      if (canOpen) {
        await Linking.openURL(appUrl);
      } else {
        // Si no está instalada, abrir la tienda
        const canOpenStore = await Linking.canOpenURL(storeUrl);
        if (canOpenStore) {
          await Linking.openURL(storeUrl);
        } else {
          Alert.alert(
            appName,
            `No se pudo abrir ${appName}. Por favor, instálala desde la tienda de aplicaciones.`
          );
        }
      }
    } catch (error) {
      console.error(`Error opening ${appName}:`, error);
      Alert.alert(
        'Error',
        `No se pudo abrir ${appName}. Por favor, verifica que esté instalada.`
      );
    }
  };

  const getAchievementColor = (color: string) => {
    const colorMap: Record<string, string> = {
      'blue-500': '#3b82f6',
      'primary': theme.colors.primary,
      'pink-500': '#ec4899',
      'blue-400': '#60a5fa',
      'purple-500': '#a855f7',
      'yellow-500': '#eab308',
      'green-500': '#22c55e',
    };
    return colorMap[color] || theme.colors.primary;
  };

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  return (
    <ScrollView style={containerStyle} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t.title}</Text>
          <Text style={styles.status}>Status: User_Data_Sync_OK</Text>
        </View>
        <TouchableOpacity onPress={() => onNavigate('HOME')} style={styles.closeButton}>
          <MaterialIcons name="close" size={20} color={theme.colors.white40} />
        </TouchableOpacity>
      </View>

      {/* Score Card Principal */}
      <View style={styles.scoreCard}>
        {/* Grid Background */}
        <View style={styles.gridOverlay} />
        <View style={styles.scoreContent}>
          <Text style={styles.scoreLabel}>{t.totalExp}</Text>
          <Animated.Text style={[styles.scoreValue, { transform: [{ scale: scorePulseAnim }] }]}>
            {stats.globalScore.toLocaleString()}
          </Animated.Text>
          <View style={styles.rankBadge}>
            <Animated.View style={{ transform: [{ translateY: bounceAnim }] }}>
              <MaterialIcons name="military-tech" size={20} color={theme.colors.primary} />
            </Animated.View>
            <Text style={styles.rankText}>
              {t.range}: {getRank()}
            </Text>
          </View>
        </View>
      </View>

      {/* Medallas de Hawkins (Logros) */}
      <View style={styles.achievementsSection}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="military-tech" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>{t.achievements}</Text>
        </View>
        <View style={styles.achievementsGrid}>
          {ACHIEVEMENTS.map((ach) => {
            const isUnlocked = stats.achievements.includes(ach.id);
            const metadata = tAch[ach.id];
            const achColor = getAchievementColor(ach.color);
            return (
              <TouchableOpacity
                key={ach.id}
                style={styles.achievementWrapper}
                onPress={() => setSelectedAchievement(ach.id)}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.achievementItem,
                  isUnlocked && {
                    borderColor: achColor,
                    backgroundColor: `${achColor}1A`,
                    ...theme.shadow.neon,
                  },
                  !isUnlocked && styles.achievementLocked,
                ]}>
                  <MaterialIcons
                    name={ach.icon as any}
                    size={32}
                    color={isUnlocked ? achColor : theme.colors.white20}
                  />
                  {isUnlocked && (
                    <View style={styles.achievementCheck}>
                      <MaterialIcons name="check" size={10} color={theme.colors.white} />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Modal de Detalles de Medalla */}
      <Modal
        visible={selectedAchievement !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedAchievement(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSelectedAchievement(null)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            {selectedAchievement && (() => {
              const ach = ACHIEVEMENTS.find(a => a.id === selectedAchievement);
              if (!ach) return null;
              const isUnlocked = stats.achievements.includes(ach.id);
              const metadata = tAch[ach.id];
              const achColor = getAchievementColor(ach.color);
              return (
                <>
                  <View style={styles.modalHeader}>
                    <View style={[
                      styles.modalIconContainer,
                      isUnlocked && {
                        borderColor: achColor,
                        backgroundColor: `${achColor}1A`,
                      },
                      !isUnlocked && styles.modalIconLocked,
                    ]}>
                      <MaterialIcons
                        name={ach.icon as any}
                        size={48}
                        color={isUnlocked ? achColor : theme.colors.white20}
                      />
                      {isUnlocked && (
                        <View style={styles.modalCheck}>
                          <MaterialIcons name="check" size={16} color={theme.colors.white} />
                        </View>
                      )}
                    </View>
                    <TouchableOpacity
                      style={styles.modalCloseButton}
                      onPress={() => setSelectedAchievement(null)}
                    >
                      <MaterialIcons name="close" size={24} color={theme.colors.white40} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.modalBody}>
                    <Text style={styles.modalTitle}>
                      {metadata?.name || ach.id}
                    </Text>
                    <Text style={styles.modalDescription}>
                      {metadata?.desc || ''}
                    </Text>
                    <View style={styles.modalStatus}>
                      <View style={[
                        styles.modalStatusBadge,
                        isUnlocked && { backgroundColor: '#22c55e' },
                        !isUnlocked && { backgroundColor: theme.colors.white10 },
                      ]}>
                        <Text style={[
                          styles.modalStatusText,
                          isUnlocked && { color: theme.colors.white },
                          !isUnlocked && { color: theme.colors.white40 },
                        ]}>
                          {isUnlocked ? t.unlocked : t.lockedStatus}
                        </Text>
                      </View>
                    </View>
                  </View>
                </>
              );
            })()}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Trivia Progress */}
      <View style={styles.triviaSection}>
        <View style={styles.triviaHeader}>
          <View style={styles.triviaHeaderLeft}>
            <MaterialIcons name="history-edu" size={20} color={theme.colors.primary} />
            <Text style={styles.sectionTitle}>{t.trivia}</Text>
          </View>
          <Text style={styles.quizPercentage}>{quizPercentage}%</Text>
        </View>
        <View style={styles.levelsList}>
          {QUIZ_LEVELS.map((level) => {
            const userLevel = stats.quizLevels[level.id];
            const isCompleted = userLevel?.completed;
            return (
              <View key={level.id} style={styles.levelRow}>
                <View style={styles.levelRowHeader}>
                  <Text style={styles.levelName} numberOfLines={1}>
                    {level.title[language]}
                  </Text>
                  <Text style={[styles.levelStatus, isCompleted && styles.levelStatusCompleted]}>
                    {isCompleted ? `HIGHSCORE: ${userLevel.highScore}` : t.locked}
                  </Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBarBackground}>
                    <Animated.View
                      style={[
                        styles.progressBarFill,
                        isCompleted && styles.progressBarFillCompleted,
                        {
                          width: isCompleted ? '100%' : '0%',
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* BKM & WYR Stats */}
      <View style={styles.statsRow}>
        {/* BKM Stats */}
        <View style={styles.statCard}>
          <LinearGradient
            colors={['transparent', 'rgba(236, 19, 19, 0.2)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.statCardGradient}
          />
          <Text style={styles.statTitle}>{t.bkmStats}</Text>

          <View style={styles.circleContainer}>
            <Svg width={128} height={128} style={styles.circleSvg}>
              <Circle
                cx="64"
                cy="64"
                r="40"
                stroke={theme.colors.white10}
                strokeWidth="8"
                fill="transparent"
              />
              {bkmPaths ? (
                <>
                  <AnimatedCircle
                    cx="64"
                    cy="64"
                    r="40"
                    stroke="#db2777"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={[besaAnim as any, bkmPaths.circumference]}
                    strokeDashoffset={bkmPaths.besaOffset}
                    transform="rotate(-90 64 64)"
                  />
                  <AnimatedCircle
                    cx="64"
                    cy="64"
                    r="40"
                    stroke="#2563eb"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={[casaAnim as any, bkmPaths.circumference]}
                    strokeDashoffset={bkmPaths.casaOffset}
                    transform="rotate(-90 64 64)"
                  />
                  <AnimatedCircle
                    cx="64"
                    cy="64"
                    r="40"
                    stroke={theme.colors.primary}
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={[mataAnim as any, bkmPaths.circumference]}
                    strokeDashoffset={bkmPaths.mataOffset}
                    transform="rotate(-90 64 64)"
                  />
                </>
              ) : (
                <Circle
                  cx="64"
                  cy="64"
                  r="40"
                  stroke={theme.colors.primary}
                  strokeWidth="1"
                  strokeDasharray="2 10"
                  fill="transparent"
                  opacity={0.2}
                />
              )}
            </Svg>
            <View style={styles.circleCenter}>
              <Text style={styles.circleTotal}>{bkmTotal}</Text>
            </View>
          </View>

          <View style={styles.statDetails}>
            <View style={styles.statDetailRow}>
              <View style={styles.statDetailLeft}>
                <View style={[styles.statDot, { backgroundColor: '#db2777' }]} />
                <Text style={styles.statDetailLabel}>{t.besos}</Text>
              </View>
              <Text style={[styles.statDetailValue, { color: '#db2777' }]}>{stats.bkmHistory.besado}</Text>
            </View>
            <View style={styles.statDetailRow}>
              <View style={styles.statDetailLeft}>
                <View style={[styles.statDot, { backgroundColor: '#2563eb' }]} />
                <Text style={styles.statDetailLabel}>{t.casas}</Text>
              </View>
              <Text style={[styles.statDetailValue, { color: '#2563eb' }]}>{stats.bkmHistory.casado}</Text>
            </View>
            <View style={styles.statDetailRow}>
              <View style={styles.statDetailLeft}>
                <View style={[styles.statDot, { backgroundColor: theme.colors.primary }]} />
                <Text style={styles.statDetailLabel}>{t.bajas}</Text>
              </View>
              <Text style={[styles.statDetailValue, { color: theme.colors.primary }]}>{stats.bkmHistory.matado}</Text>
            </View>
          </View>
        </View>

        {/* WYR Stats */}
        <View style={styles.statCard}>
          <LinearGradient
            colors={['transparent', 'rgba(37, 99, 235, 0.2)', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.statCardGradient}
          />
          <Text style={styles.statTitle}>{t.consenso}</Text>
          <View style={styles.wyrContainer}>
            <View style={styles.wyrPercentageWrapper}>
              <Animated.View style={[styles.wyrPulseBg, { transform: [{ scale: pulseAnim }] }]} />
              <Text style={styles.wyrPercentage}>
                {wyrPercentage}
                <Text style={styles.wyrPercentageSymbol}>%</Text>
              </Text>
            </View>
            <Text style={styles.wyrMatchLabel}>{t.match}</Text>

            <View style={styles.activityBox}>
              <Text style={styles.activityLabel}>{t.activity}</Text>
              <Text style={styles.activityValue}>{stats.wyrHistory.total} {t.rounds}</Text>
            </View>
            <Text style={styles.syncText}>{t.sync}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundDark,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
  },
  title: {
    fontSize: theme.fontSize.xl,
    fontWeight: '900',
    letterSpacing: 2,
    color: theme.colors.white,
    textTransform: 'uppercase',
    fontStyle: 'italic',
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  status: {
    fontSize: theme.fontSize.xs - 2,
    fontFamily: 'monospace',
    color: theme.colors.primary,
    opacity: 0.6,
    marginTop: 4,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.white10,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCard: {
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    borderWidth: 2,
    borderColor: `${theme.colors.primary}66`,
    overflow: 'hidden',
    ...theme.shadow.neon,
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
    backgroundColor: 'transparent',
    // Grid pattern simulation
    borderWidth: 1,
    borderColor: `${theme.colors.primary}33`,
    borderStyle: 'dashed',
  },
  scoreContent: {
    alignItems: 'center',
    zIndex: 10,
  },
  scoreLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.primary,
    opacity: 0.6,
    fontWeight: '900',
    letterSpacing: 8,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.sm,
  },
  scoreValue: {
    fontSize: theme.fontSize['6xl'],
    fontWeight: '900',
    color: theme.colors.white,
    fontStyle: 'italic',
    marginBottom: theme.spacing.md,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 25,
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    borderWidth: 2,
    borderColor: theme.colors.white10,
  },
  rankText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    color: theme.colors.white,
    opacity: 0.9,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  achievementsSection: {
    backgroundColor: `${theme.colors.cardDark}99`,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    fontStyle: 'italic',
    textTransform: 'uppercase',
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    justifyContent: 'space-between',
  },
  achievementWrapper: {
    width: (width - theme.spacing.lg * 2 - theme.spacing.lg * 2 - theme.spacing.md * 3) / 4,
    alignItems: 'center',
  },
  achievementItem: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.white10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    position: 'relative',
  },
  achievementLocked: {
    borderColor: theme.colors.white10,
    opacity: 0.3,
  },
  achievementCheck: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#22c55e',
    borderWidth: 2,
    borderColor: theme.colors.backgroundDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementTooltip: {
    position: 'absolute',
    top: -64,
    left: '50%',
    transform: [{ translateX: -64 }],
    width: 128,
    backgroundColor: 'rgba(0,0,0,0.9)',
    borderWidth: 1,
    borderColor: theme.colors.white10,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    zIndex: 20,
    opacity: 0,
  },
  achievementTooltipName: {
    fontSize: theme.fontSize.xs - 2,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 2,
  },
  achievementTooltipDesc: {
    fontSize: theme.fontSize.xs - 4,
    color: theme.colors.white40,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  triviaSection: {
    backgroundColor: `${theme.colors.cardDark}99`,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  triviaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: theme.spacing.md,
  },
  triviaHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  quizPercentage: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    color: theme.colors.primary,
    fontStyle: 'italic',
  },
  levelsList: {
    gap: theme.spacing.lg,
  },
  levelRow: {
    marginBottom: theme.spacing.md,
  },
  levelRowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  levelName: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    color: theme.colors.white40,
    textTransform: 'uppercase',
    letterSpacing: 4,
    maxWidth: 120,
  },
  levelStatus: {
    fontSize: theme.fontSize.xs - 1,
    fontFamily: 'monospace',
    color: theme.colors.white10,
  },
  levelStatusCompleted: {
    color: '#22c55e',
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.white10,
    padding: 0.5,
  },
  progressBarBackground: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: theme.colors.white10,
    borderRadius: theme.borderRadius.full,
  },
  progressBarFillCompleted: {
    backgroundColor: theme.colors.primary,
    ...theme.shadow.neon,
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: `${theme.colors.cardDark}99`,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.white10,
    overflow: 'hidden',
  },
  statCardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  statTitle: {
    fontSize: theme.fontSize.xs - 1,
    color: theme.colors.primary,
    opacity: 0.6,
    fontWeight: '900',
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.md,
    textAlign: 'center',
    minHeight: 32,
    textAlignVertical: 'center',
  },
  circleContainer: {
    width: 128,
    height: 128,
    marginBottom: theme.spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleSvg: {
    transform: [{ rotate: '-90deg' }],
  },
  circleCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleTotal: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    color: theme.colors.white,
    textShadowColor: theme.colors.black,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  circleLabel: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white30,
    marginTop: theme.spacing.xs,
  },
  statDetails: {
    width: '100%',
    gap: theme.spacing.xs,
  },
  statDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statDetailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  statDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statDetailLabel: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white60,
  },
  statDetailValue: {
    fontSize: theme.fontSize.xs - 1,
    fontFamily: 'monospace',
    fontWeight: '900',
  },
  wyrContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    width: '100%',
  },
  wyrPercentageWrapper: {
    alignItems: 'center',
    position: 'relative',
    marginBottom: theme.spacing.sm,
  },
  wyrPulseBg: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(236, 19, 19, 0.1)',
    opacity: 0.5,
  },
  wyrPercentage: {
    fontSize: theme.fontSize['5xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    color: theme.colors.white,
    textShadowColor: theme.colors.black,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  wyrPercentageSymbol: {
    fontSize: theme.fontSize.xl,
    color: theme.colors.primary,
  },
  wyrMatchLabel: {
    fontSize: theme.fontSize.xs - 2,
    color: theme.colors.white40,
    fontWeight: '900',
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  activityBox: {
    width: '100%',
    backgroundColor: theme.colors.white10,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    marginTop: theme.spacing.md,
    alignItems: 'center',
  },
  activityLabel: {
    fontSize: theme.fontSize.xs - 3,
    color: theme.colors.white30,
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.xs,
  },
  activityValue: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    color: theme.colors.white80,
    textAlign: 'center',
  },
  syncText: {
    fontSize: theme.fontSize.xs - 1,
    fontFamily: 'monospace',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    letterSpacing: 1,
    color: theme.colors.white20,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 2,
    borderColor: theme.colors.white10,
    overflow: 'hidden',
    ...theme.shadow.neon,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.white10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    position: 'relative',
  },
  modalIconLocked: {
    borderColor: theme.colors.white10,
    opacity: 0.3,
  },
  modalCheck: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#22c55e',
    borderWidth: 2,
    borderColor: theme.colors.cardDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.white10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  modalDescription: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.white60,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: theme.spacing.lg,
  },
  modalStatus: {
    width: '100%',
    alignItems: 'center',
  },
  modalStatusBadge: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
  },
  modalStatusText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  externalAppsSection: {
    backgroundColor: `${theme.colors.cardDark}99`,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginTop: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  appsContainer: {
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  appButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: theme.colors.white10,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.white20,
  },
  appIconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  appIconImage: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.md,
  },
  appTextContainer: {
    flex: 1,
    gap: 2,
  },
  appName: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  appDescription: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white40,
  },
});

export default ProgressView;
