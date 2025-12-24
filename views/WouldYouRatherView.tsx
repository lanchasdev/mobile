import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, ImageBackground } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppView, Character, Situation, Language } from '../types';
import { CHARACTERS, SITUATIONS } from '../constants';
import { UI_STRINGS } from '../translations';
import { theme } from '../styles/theme';
import { playFeedbackSound } from '../utils/audioHelper';
import { getCharacterImageSource } from '../utils/imageHelper';

interface Props {
  mode: 'SELECT' | 'PLAY';
  onNavigate: (view: AppView) => void;
  onSave?: (match: boolean) => void;
  language: Language;
  soundEnabled: boolean;
  isUpsideDown?: boolean;
}

const WouldYouRatherView: React.FC<Props> = ({ mode, onNavigate, onSave, language, soundEnabled, isUpsideDown = false }) => {
  const insets = useSafeAreaInsets();
  const [subMode, setSubMode] = useState<'CHARS' | 'SITS'>('CHARS');
  const [showResult, setShowResult] = useState(false);
  const [userChoice, setUserChoice] = useState<number | null>(null);
  const [majorityStats, setMajorityStats] = useState({ a: 72, b: 28 });
  
  const [currentPair, setCurrentPair] = useState<{ chars: Character[], sit: Situation } | null>(null);

  const generateNewPair = useCallback(() => {
    const chars = [...CHARACTERS].sort(() => 0.5 - Math.random()).slice(0, 2);
    const sit = SITUATIONS[Math.floor(Math.random() * SITUATIONS.length)];
    setCurrentPair({ chars, sit });
  }, []);

  useEffect(() => {
    if (!currentPair && mode === 'PLAY') {
      generateNewPair();
    }
  }, [mode, currentPair, generateNewPair]);

  const handleChoice = async (idx: number) => {
    if (showResult) return;

    const aVal = Math.floor(Math.random() * 60) + 20;
    const stats = { a: aVal, b: 100 - aVal };
    setMajorityStats(stats);
    setUserChoice(idx);
    setShowResult(true);

    const pickedVal = idx === 0 ? stats.a : stats.b;
    const isMatch = pickedVal >= 50;

    await playFeedbackSound(isMatch ? 'MAJORITY' : 'MINORITY', soundEnabled);

    if (onSave) onSave(isMatch);
  };

  const handleNext = () => {
    setShowResult(false);
    setUserChoice(null);
    generateNewPair();
  };

  const t = UI_STRINGS[language].wyr;

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  if (mode === 'SELECT') {
    return (
      <View style={containerStyle}>
        <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
          <TouchableOpacity onPress={() => onNavigate('GAMES')}>
            <MaterialIcons name="arrow-back" size={20} color={theme.colors.white40} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Modos</Text>
          <TouchableOpacity onPress={() => onNavigate('HOME')}>
            <MaterialIcons name="home" size={20} color={theme.colors.white40} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          <Text style={styles.title}>{t.title}</Text>
          <TouchableOpacity
            style={styles.modeCard}
            onPress={() => { setSubMode('CHARS'); onNavigate('WYR_PLAY'); }}
          >
            <View style={styles.modeIcon}>
              <MaterialIcons name="person-search" size={40} color={theme.colors.primary} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={styles.modeTitle}>{t.charDuel}</Text>
              <Text style={styles.modeSubtitle}>{t.charDuelSub}</Text>
            </View>
          </TouchableOpacity>
          <View style={[styles.modeCard, styles.modeCardDisabled]}>
            <View style={[styles.modeIcon, styles.modeIconDisabled]}>
              <MaterialIcons name="warning" size={40} color={theme.colors.white20} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeTitle, styles.modeTitleDisabled]}>{t.sitDuel}</Text>
              <Text style={[styles.modeSubtitle, styles.modeSubtitleDisabled]}>{t.sitDuelSub}</Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>{t.comingSoon}</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (!currentPair) return null;

  const isPickedA = userChoice === 0;
  const isPickedB = userChoice === 1;
  const isMatch = (isPickedA && majorityStats.a >= 50) || (isPickedB && majorityStats.b >= 50);

  const getBorderStyle = (isSelected: boolean) => {
    if (!showResult) return { borderColor: theme.colors.white10 };
    if (!isSelected) return { borderColor: theme.colors.white10, opacity: 0.2, transform: [{ scale: 0.98 }] };
    return isMatch 
      ? { borderColor: '#22c55e', shadowColor: '#22c55e', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 25 }
      : { borderColor: theme.colors.primary, ...theme.shadow.neon };
  };

  return (
    <View style={containerStyle}>
      <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
        <TouchableOpacity onPress={() => onNavigate('WYR_MODES')}>
          <MaterialIcons name="arrow-back" size={20} color={theme.colors.white40} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.title}</Text>
        <View style={{ width: 20 }} />
      </View>

      <View style={styles.playContainer}>
        {showResult && (
          <View style={styles.resultOverlay}>
            <View style={[styles.resultBadge, isMatch && styles.resultBadgeMatch]}>
              <Text style={styles.resultText}>{isMatch ? t.majority : t.minority}</Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          disabled={showResult}
          onPress={() => handleChoice(0)}
          style={[styles.optionCard, getBorderStyle(isPickedA)]}
        >
          <ImageBackground
            source={subMode === 'CHARS' ? getCharacterImageSource(currentPair.chars[0].image) : { uri: currentPair.sit.imageA }}
            style={styles.optionImage}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              style={styles.optionGradient}
            />
            <View style={styles.optionContent}>
              {showResult && (
                <Text style={[styles.percentage, isPickedA && isMatch && { color: '#22c55e' }]}>
                  {majorityStats.a}%
                </Text>
              )}
              <Text style={styles.optionTitle}>
                {subMode === 'CHARS' ? currentPair.chars[0].name : currentPair.sit.optionA[language]}
              </Text>
              {subMode === 'SITS' && !showResult && (
                <Text style={styles.optionContext}>{currentPair.sit.contextA[language]}</Text>
              )}
            </View>
          </ImageBackground>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          disabled={showResult}
          onPress={() => handleChoice(1)}
          style={[styles.optionCard, getBorderStyle(isPickedB)]}
        >
          <ImageBackground
            source={subMode === 'CHARS' ? getCharacterImageSource(currentPair.chars[1].image) : { uri: currentPair.sit.imageB }}
            style={styles.optionImage}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              style={styles.optionGradient}
            />
            <View style={styles.optionContent}>
              {showResult && (
                <Text style={[styles.percentage, isPickedB && isMatch && { color: '#22c55e' }]}>
                  {majorityStats.b}%
                </Text>
              )}
              <Text style={styles.optionTitle}>
                {subMode === 'CHARS' ? currentPair.chars[1].name : currentPair.sit.optionB[language]}
              </Text>
              {subMode === 'SITS' && !showResult && (
                <Text style={styles.optionContext}>{currentPair.sit.contextB[language]}</Text>
              )}
            </View>
          </ImageBackground>
        </TouchableOpacity>

        {showResult && (
          <>
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>{t.next}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.nextButton, styles.homeButton]} onPress={() => onNavigate('HOME')}>
              <Text style={[styles.nextButtonText, styles.homeButtonText]}>Volver a Inicio</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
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
    paddingVertical: theme.spacing.sm,
    minHeight: 50,
  },
  headerTitle: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    letterSpacing: 6,
    color: theme.colors.white,
    textTransform: 'uppercase',
    fontStyle: 'italic',
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    justifyContent: 'center',
  },
  title: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    fontStyle: 'italic',
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    height: 100,
    backgroundColor: theme.colors.cardDark,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  modeIcon: {
    width: 50,
    height: 50,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: 'rgba(236, 19, 19, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(236, 19, 19, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeInfo: {
    flex: 1,
  },
  modeTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
  },
  modeSubtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white40,
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 2,
  },
  modeCardDisabled: {
    opacity: 0.5,
    borderColor: theme.colors.white5,
  },
  modeIconDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modeTitleDisabled: {
    color: theme.colors.white20,
  },
  modeSubtitleDisabled: {
    color: theme.colors.white10,
  },
  comingSoonBadge: {
    position: 'absolute',
    top: theme.spacing.xs,
    right: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs / 2,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  comingSoonText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.white,
  },
  playContainer: {
    flex: 1,
    padding: theme.spacing.sm,
    paddingTop: theme.spacing.xl,
    gap: theme.spacing.xs,
    justifyContent: 'flex-start',
  },
  optionCard: {
    height: 240,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 2,
  },
  optionImage: {
    height: '100%',
    justifyContent: 'flex-end',
  },
  optionGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  optionContent: {
    padding: theme.spacing.sm,
    alignItems: 'center',
  },
  percentage: {
    fontSize: theme.fontSize['2xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    color: theme.colors.white,
    marginBottom: 2,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  optionTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    color: theme.colors.white,
    textAlign: 'center',
    lineHeight: 16,
  },
  optionContext: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white40,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: theme.spacing.xs,
  },
  divider: {
    height: 2,
    width: '25%',
    backgroundColor: theme.colors.white10,
    borderRadius: theme.borderRadius.full,
    alignSelf: 'center',
  },
  resultOverlay: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
    transform: [{ translateY: -20 }],
  },
  resultBadge: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    borderWidth: 3,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
    ...theme.shadow.neon,
  },
  resultBadgeMatch: {
    borderColor: '#22c55e',
    backgroundColor: '#22c55e',
    shadowColor: '#22c55e',
  },
  resultText: {
    fontSize: theme.fontSize.md,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.white,
  },
  nextButton: {
    width: '100%',
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
    marginTop: theme.spacing.xs,
    ...theme.shadow.neon,
  },
  nextButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    color: theme.colors.black,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  homeButton: {
    backgroundColor: theme.colors.white10,
    borderWidth: 1,
    borderColor: theme.colors.white20,
  },
  homeButtonText: {
    color: theme.colors.white,
  },
});

export default WouldYouRatherView;

