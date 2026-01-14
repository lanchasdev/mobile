import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Share, Platform, Clipboard, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppView, Language } from '../types';
import { UI_STRINGS } from '../translations';
import { theme } from '../styles/theme';

interface ResultData {
  score: number;
  correct: number;
  total: number;
  time: string;
  bonus: number;
}

interface Props {
  result: ResultData;
  onNavigate: (view: AppView) => void;
  language: Language;
  isUpsideDown?: boolean;
}

const QuizResultView: React.FC<Props> = ({ result, onNavigate, language, isUpsideDown = false }) => {
  const [showToast, setShowToast] = useState(false);
  const percentage = (result.correct / result.total) * 100;

  const gradeInfo = useMemo(() => {
    const t = UI_STRINGS[language].quiz;
    if (percentage === 100) return { letter: 'A+', badge: t.badges.hero, color: theme.colors.white, message: t.grade.legendary, sub: t.grade.legendarySub };
    if (percentage >= 80) return { letter: 'A', badge: t.badges.paladin, color: theme.colors.white, message: t.grade.excellent, sub: t.grade.excellentSub };
    if (percentage >= 60) return { letter: 'B', badge: t.badges.survivor, color: '#cbd5e1', message: t.grade.good, sub: t.grade.goodSub };
    if (percentage >= 40) return { letter: 'C', badge: t.badges.rookie, color: '#94a3b8', message: t.grade.bad, sub: t.grade.badSub };
    return { letter: 'F', badge: t.badges.lost, color: theme.colors.primary, message: t.grade.fail, sub: t.grade.failSub };
  }, [percentage, language]);

  const t = UI_STRINGS[language].quiz;

  const handleShare = async () => {
    const appStoreUrl = Platform.OS === 'ios' 
      ? 'https://apps.apple.com/app/id6756980245'
      : 'https://play.google.com/store/apps/details?id=com.strangergames.hawkins';
    
    const shareText = `${t.shareText} ${appStoreUrl}`;

    try {
      if (Platform.OS !== 'web' && Share) {
        await Share.share({
          message: shareText,
          url: appStoreUrl,
        });
      } else {
        // Fallback para web o si Share no está disponible
        await Clipboard.setString(shareText);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2000);
      }
    } catch (error) {
      // Si falla, copiar al portapapeles
      try {
        await Clipboard.setString(shareText);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2000);
      } catch (clipboardError) {
        console.error('Error sharing:', clipboardError);
      }
    }
  };

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  return (
    <View style={containerStyle}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => onNavigate('QUIZ_MAP')}>
          <MaterialIcons name="arrow-back" size={28} color={theme.colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.results}</Text>
        <TouchableOpacity onPress={handleShare}>
          <MaterialIcons name="share" size={24} color={theme.colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.gradeContainer}>
          <View style={styles.gradeCircle}>
            <Text style={[styles.gradeLetter, { color: gradeInfo.color }]}>{gradeInfo.letter}</Text>
            <View style={styles.badgeRibbon}>
              <Text style={styles.badgeText}>{gradeInfo.badge}</Text>
            </View>
          </View>
          <View style={styles.starsContainer}>
            {[...Array(5)].map((_, i) => (
              <MaterialIcons
                key={i}
                name="star"
                size={24}
                color={i < Math.round(percentage/20) ? '#fbbf24' : theme.colors.white10}
              />
            ))}
          </View>
        </View>

        <Text style={styles.message}>{gradeInfo.message}</Text>
        <Text style={styles.subMessage}>{gradeInfo.sub}</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>{t.scoreLabel}</Text>
            <Text style={styles.statValue}>{result.score.toLocaleString()}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>{t.correctLabel}</Text>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>
              {result.correct}/{result.total}
            </Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statRow}>
              <MaterialIcons name="timer" size={20} color={theme.colors.white40} />
              <Text style={styles.statValueSmall}>{result.time}</Text>
            </View>
            <Text style={styles.statLabelSmall}>{t.timeLabel}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statRow}>
              <MaterialIcons name="bolt" size={20} color="#fbbf24" />
              <Text style={styles.statValueSmall}>+{result.bonus}</Text>
            </View>
            <Text style={styles.statLabelSmall}>{t.bonusLabel}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate('QUIZ_MAP')}>
          <Text style={styles.backButtonText}>{t.backToMap}</Text>
          <MaterialIcons name="map" size={20} color={theme.colors.white} />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.playAgainButton} onPress={() => onNavigate('QUIZ_PLAY')}>
          <MaterialIcons name="replay" size={18} color={theme.colors.white60} />
          <Text style={styles.playAgainText}>{t.playAgain}</Text>
        </TouchableOpacity>
      </ScrollView>

      {showToast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{t.copied}</Text>
        </View>
      )}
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
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
  },
  headerTitle: {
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  gradeContainer: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl,
    alignItems: 'center',
  },
  gradeCircle: {
    width: 176,
    height: 176,
    borderRadius: 88,
    borderWidth: 4,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.cardDark,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 10,
  },
  gradeLetter: {
    fontSize: theme.fontSize['6xl'] + 8,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: -4,
  },
  badgeRibbon: {
    position: 'absolute',
    top: -4,
    right: -16,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.full,
    borderWidth: 2,
    borderColor: theme.colors.backgroundDark,
    transform: [{ rotate: '12deg' }],
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  badgeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.lg,
  },
  message: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    color: theme.colors.white,
    marginBottom: theme.spacing.sm,
  },
  subMessage: {
    fontSize: theme.fontSize.base,
    color: theme.colors.white60,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 22,
    marginBottom: theme.spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    width: '100%',
    marginBottom: theme.spacing.xl,
  },
  statCard: {
    width: '47%',
    backgroundColor: theme.colors.cardDark,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.white40,
    marginBottom: theme.spacing.xs,
  },
  statValue: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    color: theme.colors.white,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  statValueSmall: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white80,
  },
  statLabelSmall: {
    fontSize: theme.fontSize.xs - 2,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.white40,
  },
  backButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadow.neon,
  },
  backButtonText: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 4,
  },
  playAgainButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    borderRadius: theme.borderRadius.lg,
  },
  playAgainText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '700',
    color: theme.colors.white60,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  toast: {
    position: 'absolute',
    top: 100,
    left: '50%',
    transform: [{ translateX: -100 }],
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(236, 19, 19, 0.4)',
    ...theme.shadow.neon,
  },
  toastText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 4,
  },
});

export default QuizResultView;

