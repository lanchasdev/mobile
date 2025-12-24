import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ImageBackground } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AppView, Language } from '../types';
import { UI_STRINGS } from '../translations';
import { theme } from '../styles/theme';
import { getGameImageSource } from '../utils/imageHelper';

interface Props {
  onNavigate: (view: AppView) => void;
  language: Language;
  isUpsideDown?: boolean;
}

const GamesView: React.FC<Props> = ({ onNavigate, language, isUpsideDown = false }) => {
  const t = UI_STRINGS[language].games;

  const games = [
    { 
      id: 'BKM', 
      title: t.bkm, 
      desc: t.bkmDesc, 
      icon: 'favorite', 
      image: './assets/games/bkm.png' 
    },
    { 
      id: 'QUIZ_MAP', 
      title: t.quiz, 
      desc: t.quizDesc, 
      icon: 'psychology', 
      image: './assets/games/quiz.png' 
    },
    { 
      id: 'WYR_MODES', 
      title: t.wyr, 
      desc: t.wyrDesc, 
      icon: 'thumbs-up-down', 
      image: './assets/games/wyr.png' 
    },
  ];

  const getIconName = (icon: string): any => {
    const iconMap: Record<string, any> = {
      'favorite': 'favorite',
      'psychology': 'psychology',
      'thumbs-up-down': 'thumbs-up-down',
    };
    return iconMap[icon] || 'help';
  };

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  return (
    <ScrollView style={containerStyle} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.title}</Text>
        <Text style={styles.subtitle}>{t.subtitle}</Text>
      </View>

      <View style={styles.gamesContainer}>
        {games.map((game) => (
          <TouchableOpacity
            key={game.id}
            style={styles.gameCard}
            onPress={() => onNavigate(game.id as AppView)}
            activeOpacity={0.7}
            delayPressIn={0}
          >
            <ImageBackground
              source={getGameImageSource(game.image)}
              style={styles.gameImage}
              imageStyle={styles.gameImageStyle}
            >
              <LinearGradient
                colors={['rgba(26, 11, 11, 0.8)', 'rgba(26, 11, 11, 0.6)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
              />
              <View style={styles.gameContent}>
                <View style={styles.gameHeader}>
                  <MaterialIcons name={getIconName(game.icon)} size={20} color={theme.colors.primary} />
                  <Text style={styles.modeLabel}>{t.modeLabel}</Text>
                </View>
                <Text style={styles.gameTitle}>{game.title}</Text>
                <Text style={styles.gameDesc}>{game.desc}</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        ))}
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
    padding: theme.spacing.md,
    paddingTop: theme.spacing.xl,
    paddingBottom: 120,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.white,
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white40,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  gamesContainer: {
    gap: theme.spacing.lg,
  },
  gameCard: {
    height: 160,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  gameImage: {
    flex: 1,
    justifyContent: 'center',
  },
  gameImageStyle: {
    opacity: 0.4,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  },
  gameContent: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.xl,
  },
  gameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  modeLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.primary,
  },
  gameTitle: {
    fontSize: theme.fontSize['2xl'],
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
  },
  gameDesc: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white60,
  },
});

export default GamesView;

