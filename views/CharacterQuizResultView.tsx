import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Share, Platform, Clipboard } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppView, Language, Character } from '../types';
import { CHARACTERS } from '../constants';
import { UI_STRINGS } from '../translations';
import { theme } from '../styles/theme';
import { getCharacterImageSource } from '../utils/imageHelper';

interface ResultData {
  characterScores: Record<string, number>;
}

interface Props {
  result: ResultData;
  onNavigate: (view: AppView) => void;
  language: Language;
  isUpsideDown?: boolean;
}

const CharacterQuizResultView: React.FC<Props> = ({ 
  result, 
  onNavigate, 
  language, 
  isUpsideDown = false 
}) => {
  const t = UI_STRINGS[language].characterQuiz;
  const [showToast, setShowToast] = useState(false);

  // Calcular el personaje ganador
  const winner = useMemo(() => {
    const scores = result.characterScores;
    const maxScore = Math.max(...Object.values(scores));
    const topCharacters = Object.entries(scores)
      .filter(([_, score]) => score === maxScore)
      .map(([id, score]) => ({ id, score }));

    if (topCharacters.length === 1) {
      return CHARACTERS.find(c => c.id === topCharacters[0].id);
    }

    // Desempate: villanos tienen más afinidad oscura, héroes tienen más liderazgo
    const charactersWithTie = topCharacters.map(({ id }) => 
      CHARACTERS.find(c => c.id === id)
    ).filter(Boolean) as Character[];

    // Si hay empate, priorizar villanos (isVillain: true) o héroes con más liderazgo
    const sorted = charactersWithTie.sort((a, b) => {
      if (a.isVillain && !b.isVillain) return -1;
      if (!a.isVillain && b.isVillain) return 1;
      return (b.leadership || 0) - (a.leadership || 0);
    });

    return sorted[0] || CHARACTERS[0];
  }, [result.characterScores]);

  // Calcular porcentaje de match (aumentado porque si salió este personaje es porque realmente hay coincidencia)
  const matchPercentage = useMemo(() => {
    if (!winner) return 0;
    const winnerScore = result.characterScores[winner.id] || 0;
    // Calcular el máximo posible que este personaje podría haber obtenido
    // (si todas las respuestas le hubieran dado puntos: 15 preguntas * 2 puntos = 30)
    const maxPossibleForCharacter = 15 * 2; // 30 puntos máximo
    const basePercentage = Math.round((winnerScore / maxPossibleForCharacter) * 100);
    
    // Asegurar que el porcentaje mínimo sea 75% (porque si ganó, hay coincidencia real)
    // Y escalar para que refleje mejor la coincidencia
    const adjustedPercentage = Math.max(75, Math.min(98, basePercentage + 10));
    
    return adjustedPercentage;
  }, [winner, result.characterScores]);

  const handleShare = async () => {
    const appStoreUrl = Platform.OS === 'ios' 
      ? 'https://apps.apple.com/app/id6756980245'
      : 'https://play.google.com/store/apps/details?id=com.strangergames.hawkins';
    
    const shareText = `${t.shareResult}: ${winner.name[language]} - ${appStoreUrl}`;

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

  if (!winner) return null;

  return (
    <View style={containerStyle}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => onNavigate('GAMES')}>
          <MaterialIcons name="arrow-back" size={28} color={theme.colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.resultTitle}</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.characterContainer}>
          <View style={styles.imageWrapper}>
            <Image 
              source={getCharacterImageSource(winner.image)} 
              style={styles.characterImage}
              resizeMode="cover"
            />
            <View style={styles.matchBadge}>
              <Text style={styles.matchBadgeText}>{matchPercentage}% MATCH</Text>
            </View>
          </View>
          <Text style={styles.characterName}>{winner.name[language].toUpperCase()}</Text>
        </View>

        <View style={styles.descriptionContainer}>
          <Text style={styles.descriptionTitle}>{t.personalityTitle}</Text>
          <Text style={styles.characterDescription}>
            {winner.description[language]}
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.shareButton}
          onPress={handleShare}
        >
          <MaterialIcons name="share" size={20} color={theme.colors.white} />
          <Text style={styles.shareButtonText}>{t.shareResult}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.playAgainButton}
          onPress={() => onNavigate('CHARACTER_QUIZ_PLAY')}
        >
          <MaterialIcons name="refresh" size={20} color={theme.colors.white60} />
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
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    letterSpacing: 2,
    color: theme.colors.white,
    textTransform: 'uppercase',
    fontStyle: 'italic',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    alignItems: 'center',
    paddingBottom: theme.spacing.xxl + 100,
  },
  characterContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  imageWrapper: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    position: 'relative',
  },
  characterImage: {
    width: '100%',
    height: '100%',
  },
  matchBadge: {
    position: 'absolute',
    top: theme.spacing.md,
    left: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    borderColor: theme.colors.white,
    zIndex: 10,
  },
  matchBadgeText: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  characterName: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  descriptionContainer: {
    width: '100%',
    marginBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  descriptionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  characterDescription: {
    fontSize: theme.fontSize.base + 1,
    color: theme.colors.white90,
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    width: '100%',
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    ...theme.shadow.neon,
  },
  shareButtonText: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  playAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    width: '100%',
    paddingVertical: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    borderRadius: theme.borderRadius.md,
  },
  playAgainText: {
    fontSize: theme.fontSize.sm,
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

export default CharacterQuizResultView;

