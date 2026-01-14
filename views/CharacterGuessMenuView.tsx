import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { AppView, Language, Character } from '../types';
import { UI_STRINGS } from '../translations';
import { theme, getPrimaryColor, getNeonShadow } from '../styles/theme';
import { CHARACTERS } from '../constants';
import { getCharacterImageSource } from '../utils/imageHelper';

interface Props {
  onNavigate: (view: AppView, data?: any) => void;
  language: Language;
  isUpsideDown?: boolean;
  userStats?: any; // Para trackear progreso
  activeCharacterId?: string; // Personaje que se está jugando actualmente
}

// Organizar personajes por temporadas (simplificado - todos en temp 1 por ahora)
const SEASON_1_CHARACTERS = CHARACTERS.slice(0, 8);
const SEASON_2_CHARACTERS = CHARACTERS.slice(8);

const CharacterGuessMenuView: React.FC<Props> = ({ 
  onNavigate, 
  language, 
  isUpsideDown = false,
  userStats,
  activeCharacterId
}) => {
  const t = UI_STRINGS[language].characterGuess || UI_STRINGS[language].games;
  const insets = useSafeAreaInsets();
  const primaryColor = getPrimaryColor(isUpsideDown);
  const neonShadow = getNeonShadow(isUpsideDown);

  // Obtener personajes desbloqueados del progreso guardado
  const unlockedCharacters = useMemo(() => {
    const unlocked: Record<string, boolean> = {};
    const progress = userStats?.characterGuessProgress || {};
    
    // Desbloquear personajes basándose en el progreso - SOLO si el anterior está COMPLETADO
    CHARACTERS.forEach((char, index) => {
      if (index === 0) {
        // Primer personaje siempre desbloqueado
        unlocked[char.id] = true;
      } else {
        // Solo desbloquear si el personaje anterior está COMPLETADO
        const previousChar = CHARACTERS[index - 1];
        if (progress[previousChar.id]) {
          unlocked[char.id] = true;
        }
      }
    });
    
    return unlocked;
  }, [userStats]);

  const getCharacterProgress = () => {
    const total = CHARACTERS.length;
    const progress = userStats?.characterGuessProgress || {};
    const completed = Object.keys(progress).length;
    return { completed, total, percentage: Math.round((completed / total) * 100) };
  };

  const progress = getCharacterProgress();

  const handleCharacterPress = (character: Character) => {
    if (unlockedCharacters[character.id]) {
      onNavigate('CHARACTER_GUESS_PLAY', { characterId: character.id });
    }
  };

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  const renderCharacterCard = (character: Character, index: number, isLocked: boolean) => {
    const level = index + 1;
    const progress = userStats?.characterGuessProgress || {};
    const isCompleted = progress[character.id] || false;
    const isActive = activeCharacterId === character.id; // Personaje que se está jugando actualmente
    
    return (
      <TouchableOpacity
        key={character.id}
        onPress={() => !isLocked && handleCharacterPress(character)}
        style={[
          styles.characterCard,
          !isLocked && {
            borderColor: primaryColor,
            ...neonShadow,
          },
          isLocked && styles.characterCardLocked
        ]}
        disabled={isLocked}
        activeOpacity={0.8}
      >
        {isLocked ? (
          // Bloqueado: placeholder con candado
          <>
            <View style={styles.levelBadgeLocked}>
              <Text style={styles.levelBadgeTextLocked}>LVL {String(level).padStart(2, '0')}</Text>
            </View>
            <View style={styles.lockedImageContainer}>
              <View style={styles.lockedImagePlaceholder}>
                <MaterialIcons name="lock" size={40} color={theme.colors.white10} />
              </View>
            </View>
            <Text style={styles.lockedText}>?? ??</Text>
          </>
        ) : isCompleted ? (
          // Completado: foto normal y nombre completo
          <>
            <View style={styles.levelBadge}>
              <Text style={[styles.levelBadgeText, { color: primaryColor }]}>LVL {String(level).padStart(2, '0')}</Text>
            </View>
            <View style={styles.checkIcon}>
              <MaterialIcons name="check-circle" size={20} color="#22c55e" />
            </View>
            <Image 
              source={getCharacterImageSource(character.image)} 
              style={styles.characterImage}
              resizeMode="contain"
            />
            <Text style={styles.characterName}>{character.name[language === 'ZH' ? 'EN' : language].toUpperCase()}</Text>
          </>
        ) : (
          // Desbloqueado pero no completado: foto oscurecida y ?? (o completamente negro si es el activo)
          <>
            <View style={styles.levelBadge}>
              <Text style={[styles.levelBadgeText, { color: primaryColor }]}>LVL {String(level).padStart(2, '0')}</Text>
            </View>
            {isActive ? (
              // Nivel activo: imagen con blur
              <View style={styles.activeImageContainer}>
                <Image 
                  source={getCharacterImageSource(character.image)} 
                  style={styles.activeCharacterImage}
                  resizeMode="contain"
                  blurRadius={20}
                />
                <View style={styles.blurOverlay} />
                <View style={styles.questionMarkOverlay}>
                  <Text style={styles.questionMarkText}>??</Text>
                </View>
              </View>
            ) : (
              // Nivel desbloqueado pero no activo: foto oscurecida
              <View style={styles.darkenedImageContainer}>
                <Image 
                  source={getCharacterImageSource(character.image)} 
                  style={styles.darkenedCharacterImage}
                  resizeMode="contain"
                />
                <View style={styles.darkenedOverlay} />
                <View style={styles.questionMarkOverlay}>
                  <Text style={styles.questionMarkText}>??</Text>
                </View>
              </View>
            )}
            <Text style={styles.lockedText}>?? ??</Text>
          </>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={containerStyle}>
      <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
        <TouchableOpacity onPress={() => onNavigate('GAMES')}>
          <MaterialIcons name="arrow-back" size={24} color={primaryColor} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.hawkinsText, { color: primaryColor }]}>HAWKINS 1983</Text>
          <Text style={styles.title}>{t.characters || 'PERSONAJES'}</Text>
        </View>
        <TouchableOpacity>
          <MaterialIcons name="search" size={24} color={theme.colors.white} />
        </TouchableOpacity>
      </View>

      {/* Progress Section */}
      <View style={styles.progressSection}>
        <View style={styles.progressLeft}>
          <Text style={[styles.collectionLabel, { color: primaryColor }]}>{t.collection || 'COLECCIÓN'}</Text>
          <Text style={styles.progressText}>
            {progress.completed} / {progress.total}
          </Text>
        </View>
        <View style={styles.progressRight}>
          <Text style={styles.percentageText}>{progress.percentage}{t.percentageCompleted || '% Completado'}</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBarFill, { 
          width: `${progress.percentage}%`,
          backgroundColor: primaryColor 
        }]} />
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Nivel 1 */}
        <View style={styles.seasonSection}>
          <View style={styles.seasonHeader}>
            <View style={[styles.seasonDot, { backgroundColor: primaryColor }]} />
            <Text style={styles.seasonTitle}>{t.levelLabel || 'Nivel'} 1</Text>
          </View>
          <View style={styles.charactersGrid}>
            {SEASON_1_CHARACTERS.map((char, idx) => {
              const globalIndex = CHARACTERS.findIndex(c => c.id === char.id);
              return renderCharacterCard(char, globalIndex, !unlockedCharacters[char.id]);
            })}
          </View>
        </View>

        {/* Nivel 2 */}
        <View style={styles.seasonSection}>
          <View style={styles.seasonHeader}>
            <MaterialIcons name="lock" size={16} color={theme.colors.white20} />
            <Text style={[styles.seasonTitle, styles.seasonTitleLocked]}>{t.levelLabel || 'Nivel'} 2</Text>
          </View>
          <View style={styles.charactersGrid}>
            {SEASON_2_CHARACTERS.map((char, idx) => {
              const globalIndex = CHARACTERS.findIndex(c => c.id === char.id);
              return renderCharacterCard(char, globalIndex, true);
            })}
          </View>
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
  hawkinsText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  title: {
    fontSize: theme.fontSize['2xl'],
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
  progressSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  progressLeft: {
    flex: 1,
  },
  collectionLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 4,
  },
  progressText: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    color: theme.colors.white,
  },
  progressRight: {
    alignItems: 'flex-end',
  },
  percentageText: {
    fontSize: theme.fontSize.base,
    fontWeight: '700',
    color: theme.colors.white,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: theme.colors.white10,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    paddingBottom: 100,
  },
  seasonSection: {
    marginBottom: theme.spacing.xl,
  },
  seasonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md,
  },
  seasonDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  seasonTitle: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  seasonTitleLocked: {
    color: theme.colors.white40,
  },
  charactersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    justifyContent: 'space-between',
  },
  characterCard: {
    width: '47%',
    aspectRatio: 0.75,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.white20,
    backgroundColor: theme.colors.cardDark,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.sm,
  },
  characterCardLocked: {
    borderColor: theme.colors.white10,
    backgroundColor: theme.colors.white10,
    opacity: 0.5,
  },
  levelBadge: {
    position: 'absolute',
    top: theme.spacing.xs,
    left: theme.spacing.xs,
    backgroundColor: theme.colors.backgroundDark,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    zIndex: 10,
  },
  levelBadgeText: {
    fontSize: theme.fontSize.xs - 2,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  levelBadgeLocked: {
    position: 'absolute',
    top: theme.spacing.xs,
    left: theme.spacing.xs,
    backgroundColor: theme.colors.white10,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    zIndex: 10,
  },
  levelBadgeTextLocked: {
    fontSize: theme.fontSize.xs - 2,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white20,
  },
  checkIcon: {
    position: 'absolute',
    top: theme.spacing.xs,
    right: theme.spacing.xs,
    zIndex: 10,
  },
  characterImage: {
    width: '100%',
    height: '70%',
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.xs,
  },
  characterName: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    textAlign: 'center',
    letterSpacing: 1,
  },
  lockIconContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedImageContainer: {
    width: '100%',
    height: '70%',
    marginBottom: theme.spacing.xs,
  },
  lockedImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.black,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.white10,
  },
  darkenedImageContainer: {
    width: '100%',
    height: '70%',
    marginBottom: theme.spacing.xs,
    position: 'relative',
    borderRadius: theme.borderRadius.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: theme.colors.white10,
  },
  darkenedCharacterImage: {
    width: '100%',
    height: '100%',
  },
  activeImageContainer: {
    width: '100%',
    height: '70%',
    marginBottom: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: theme.colors.white10,
    position: 'relative',
  },
  activeCharacterImage: {
    width: '100%',
    height: '100%',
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
  darkenedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    zIndex: 1,
  },
  questionMarkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  questionMarkText: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    color: theme.colors.white20,
    textTransform: 'uppercase',
    letterSpacing: 4,
  },
  lockedText: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    color: theme.colors.white20,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
});

export default CharacterGuessMenuView;

