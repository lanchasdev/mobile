import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { AppView, Character, Language } from '../types';
import { CHARACTERS } from '../constants';
import { UI_STRINGS } from '../translations';
import { theme } from '../styles/theme';
import { playFeedbackSound } from '../utils/audioHelper';
import { getCharacterImageSource } from '../utils/imageHelper';

interface Props {
  isUpsideDown?: boolean;
  onNavigate: (view: AppView) => void;
  onSave: (choices: Record<string, string>) => void;
  language: Language;
  soundEnabled: boolean;
}

type Action = 'BESA' | 'CASA' | 'MATA';

const BesaCasaMataView: React.FC<Props> = ({ onNavigate, onSave, language, soundEnabled, isUpsideDown = false }) => {
  const t = UI_STRINGS[language].bkm;
  const insets = useSafeAreaInsets();
  const getRandomChars = () => [...CHARACTERS].sort(() => 0.5 - Math.random()).slice(0, 3);
  const [selectedChars, setSelectedChars] = useState<Character[]>(getRandomChars);
  const [assignments, setAssignments] = useState<Record<string, Action | null>>(() => ({
    [selectedChars[0].id]: null,
    [selectedChars[1].id]: null,
    [selectedChars[2].id]: null,
  }));

  const [showResults, setShowResults] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [animateBars, setAnimateBars] = useState(false);

  const playActionSound = useCallback(async (action: Action) => {
    await playFeedbackSound(action, soundEnabled);
  }, [soundEnabled]);

  const handleAction = (charId: string, action: Action) => {
    const currentAssignment = assignments[charId];
    
    if (currentAssignment !== action) {
      playActionSound(action);
    }

    if (currentAssignment === action) {
      setAssignments(prev => ({ ...prev, [charId]: null }));
      return;
    }
    setAssignments(prev => {
      const next = { ...prev };
      const previousOwner = Object.keys(next).find(id => next[id] === action);
      if (previousOwner) next[previousOwner] = null;
      next[charId] = action;
      return next;
    });
  };

  const handleShowResults = async () => {
    setIsRevealing(true);
    const finalChoices: Record<string, string> = {};
    Object.entries(assignments).forEach(([id, act]) => { if (act) finalChoices[id] = act; });
    onSave(finalChoices);
    setTimeout(() => { setShowResults(true); setIsRevealing(false); setTimeout(() => setAnimateBars(true), 100); }, 1200);
  };

  const handleNewRound = () => {
    const newChars = getRandomChars();
    setSelectedChars(newChars);
    setAssignments({ [newChars[0].id]: null, [newChars[1].id]: null, [newChars[2].id]: null });
    setShowResults(false); setAnimateBars(false); setIsRevealing(false);
  };

  const isComplete = Object.values(assignments).every(v => v !== null);
  const getActionColor = (action: Action | null) => {
    switch (action) { 
      case 'BESA': return '#db2777'; 
      case 'CASA': return '#2563eb'; 
      case 'MATA': return theme.colors.primary; 
      default: return theme.colors.white10; 
    }
  };

  const getActionIcon = (action: Action) => {
    switch (action) {
      case 'BESA': return 'favorite';
      case 'CASA': return 'ring-volume';
      case 'MATA': return 'close';
    }
  };

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  if (showResults) {
    return (
      <View style={[containerStyle, { paddingTop: insets.top + theme.spacing.md }]}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.resultsTitle}>{t.consenso}</Text>
        {selectedChars.map((char) => {
          const userChoice = assignments[char.id];
          const stats = { BESA: 45, CASA: 30, MATA: 25 };
          return (
            <View key={char.id} style={[styles.resultCard, { borderColor: getActionColor(userChoice) }]}>
              <View style={styles.resultHeader}>
                <Image source={getCharacterImageSource(char.image)} style={[styles.resultImage, { borderColor: getActionColor(userChoice) }]} />
                <View style={styles.resultInfo}>
                  <Text style={styles.resultName}>{char.name[language]}</Text>
                  <View style={[styles.choiceBadge, { backgroundColor: getActionColor(userChoice) }]}>
                    <Text style={styles.choiceText}>{t.chosen}: {userChoice}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.barsContainer}>
                {(['BESA', 'CASA', 'MATA'] as Action[]).map(act => (
                  <View key={act} style={styles.barContainer}>
                    <View style={styles.barBackground}>
                      <View style={[styles.barFill, { width: animateBars ? `${stats[act]}%` : '0%', backgroundColor: getActionColor(act) }]} />
                    </View>
                    <View style={styles.barLabels}>
                      <Text style={styles.barLabel}>{t[act.toLowerCase()]}</Text>
                      <Text style={styles.barLabel}>{stats[act]}%</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
        <TouchableOpacity style={styles.button} onPress={handleNewRound}>
          <Text style={styles.buttonText}>{t.newRound}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => onNavigate('GAMES')}>
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>{t.back}</Text>
        </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[containerStyle, { paddingTop: insets.top + theme.spacing.md }]}>
      {isRevealing && (
        <View style={styles.revealingOverlay}>
          <Text style={styles.revealingText}>{t.revealing}</Text>
        </View>
      )}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t.title}</Text>
          <View style={styles.underline} />
        </View>
        {selectedChars.map((char) => {
          const selection = assignments[char.id];
          return (
            <View key={char.id} style={[styles.charCard, selection && { borderColor: getActionColor(selection), transform: [{ scale: 1.02 }] }]}>
              <View style={styles.charContent}>
                <Image source={getCharacterImageSource(char.image)} style={[styles.charImage, selection && { borderColor: theme.colors.white }]} />
                <View style={styles.charInfo}>
                  <Text style={styles.charName}>{char.name[language]}</Text>
                  <Text style={styles.charDesc}>{char.description[language]}</Text>
                  <View style={styles.actionsRow}>
                    {(['BESA', 'CASA', 'MATA'] as Action[]).map(act => (
                      <View key={act} style={styles.actionContainer}>
                        <TouchableOpacity
                          onPress={() => handleAction(char.id, act)}
                          style={[styles.actionButton, selection === act && { backgroundColor: getActionColor(act), borderColor: 'rgba(255,255,255,0.5)' }]}
                        >
                          <MaterialIcons name={getActionIcon(act) as any} size={20} color={selection === act ? theme.colors.white : theme.colors.white20} />
                        </TouchableOpacity>
                        <Text style={styles.actionLabel}>{t[act.toLowerCase()]}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </View>
          );
        })}
        <TouchableOpacity
          disabled={!isComplete || isRevealing}
          style={[styles.revealButton, (!isComplete || isRevealing) && styles.revealButtonDisabled]}
          onPress={handleShowResults}
        >
          <Text style={[styles.revealButtonText, (!isComplete || isRevealing) && styles.revealButtonTextDisabled]}>
            {isRevealing ? t.deciphering : t.reveal}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundDark,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    paddingTop: 0,
  },
  title: {
    fontSize: theme.fontSize['2xl'],
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    color: theme.colors.white,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  underline: {
    width: 40,
    height: 3,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
  },
  charCard: {
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.white10,
  },
  charContent: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  charImage: {
    width: 90,
    height: 90,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.white10,
  },
  charInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  charName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
  },
  charDesc: {
    fontSize: theme.fontSize.xs - 1,
    color: theme.colors.white30,
    textTransform: 'uppercase',
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: theme.spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  actionContainer: {
    flex: 1,
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  actionButton: {
    width: '100%',
    height: 36,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 2,
    borderColor: theme.colors.white10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: theme.fontSize.xs - 2,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white,
  },
  revealButton: {
    width: '100%',
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: theme.spacing.md,
    ...theme.shadow.neon,
  },
  revealButtonDisabled: {
    backgroundColor: theme.colors.white10,
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  revealButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 6,
    color: theme.colors.white,
  },
  revealButtonTextDisabled: {
    color: theme.colors.white10,
  },
  revealingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  revealingText: {
    fontSize: theme.fontSize['4xl'],
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    letterSpacing: 4,
    color: theme.colors.primary,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 25,
  },
  resultsTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  resultCard: {
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    borderWidth: 2,
    opacity: 1,
    ...theme.shadow.neon,
  },
  resultHeader: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  resultInfo: {
    flex: 1,
  },
  resultImage: {
    width: 50,
    height: 50,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    ...theme.shadow.neon,
  },
  resultName: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    textTransform: 'uppercase',
    fontStyle: 'italic',
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  choiceBadge: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  choiceText: {
    fontSize: theme.fontSize.xs - 3,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2,
  },
  barsContainer: {
    gap: theme.spacing.xs,
  },
  barContainer: {
    marginBottom: theme.spacing.xs,
  },
  barBackground: {
    height: 14,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  barFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  barLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.xs,
    marginTop: 2,
  },
  barLabel: {
    fontSize: theme.fontSize.xs - 2,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white,
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  button: {
    width: '100%',
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    ...theme.shadow.neon,
  },
  buttonSecondary: {
    backgroundColor: theme.colors.white10,
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  buttonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.white,
  },
  buttonTextSecondary: {
    color: theme.colors.white60,
  },
});

export default BesaCasaMataView;

