import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getNeonShadow, getPrimaryColor, theme } from '../styles/theme';
import { UI_STRINGS } from '../translations';
import { AppView, Language } from '../types';

const { width, height } = Dimensions.get('window');

interface Props {
  onNavigate: (view: AppView) => void;
  language: Language;
  onUserInteraction?: () => void;
  isUpsideDown?: boolean;
}

const STRANGER_QUOTES: Record<Language, string[]> = {
  ES: ["Los amigos no mienten.", "Mañanas para café y contemplación.", "Atrapado en el Upside Down."],
  EN: ["Friends don't lie.", "Mornings are for coffee and contemplation.", "Stuck in the Upside Down."],
  FR: ["Les amis ne mentent pas.", "Le matin c'est pour le café.", "Coincé dans l'Upside Down."],
  PT: ["Amigos não mentem.", "Manhãs são para café.", "Preso no Mundo Invertido."],
  IT: ["Gli amici non mentono.", "Le mattine sono per il caffè.", "Bloccato nel Sottosopra."],
  DE: ["Freunde lügen nicht.", "Morgens Kaffee und Nachdenken.", "In der Schattenwelt gefangen."]
};

const HomeView: React.FC<Props> = ({ onNavigate, language, onUserInteraction, isUpsideDown = false }) => {
  const [quote, setQuote] = useState("");
  const t = UI_STRINGS[language].home;
  const flickerAnim = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    const quotes = STRANGER_QUOTES[language] || STRANGER_QUOTES.EN;
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
  }, [language]);

  useEffect(() => {
    const flicker = Animated.loop(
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
    );
    flicker.start();
    return () => flicker.stop();
  }, []);

  const spores = useMemo(() => {
    return [...Array(35)].map((_, i) => ({
      id: i,
      startX: Math.random() * width,
      startY: Math.random() * height,
      size: Math.random() * 4 + 1,
      opacity: Math.random() * 0.4 + 0.1,
      speedX: (Math.random() - 0.5) * 2, // Velocidad horizontal (-1 a 1)
      speedY: (Math.random() - 0.5) * 2, // Velocidad vertical (-1 a 1)
      animX: new Animated.Value(Math.random() * width),
      animY: new Animated.Value(Math.random() * height),
    }));
  }, []);

  useEffect(() => {
    const animationIntervals: NodeJS.Timeout[] = [];

    spores.forEach((spore) => {
      const interval = setInterval(() => {
        // Obtener valores actuales usando getValue() o accediendo directamente
        const currentX = (spore.animX as any)._value ?? spore.startX;
        const currentY = (spore.animY as any)._value ?? spore.startY;

        // Calcular nueva posición
        let newX = currentX + spore.speedX;
        let newY = currentY + spore.speedY;

        // Si sale de la pantalla, reaparecer en el otro lado
        if (newX < -10) newX = width + 10;
        if (newX > width + 10) newX = -10;
        if (newY < -10) newY = height + 10;
        if (newY > height + 10) newY = -10;

        // Actualizar valores animados
        spore.animX.setValue(newX);
        spore.animY.setValue(newY);
      }, 50); // Actualizar cada 50ms para movimiento suave

      animationIntervals.push(interval);
    });

    return () => {
      animationIntervals.forEach((interval) => clearInterval(interval));
    };
  }, [spores]);

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  const primaryColor = getPrimaryColor(isUpsideDown);
  const neonShadow = getNeonShadow(isUpsideDown);

  return (
    <View style={containerStyle}>
      {/* Background gradients */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,1)', 'transparent']}
        locations={[0, 0.5, 1]}
        style={styles.bottomGradient}
      />
      <LinearGradient
        colors={['rgba(0,0,0,0.6)', 'transparent']}
        style={styles.topGradient}
      />

      {/* Spores */}
      {spores.map((s) => (
        <Animated.View
          key={s.id}
          style={[
            styles.spore,
            {
              left: s.animX,
              top: s.animY,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
            },
          ]}
        />
      ))}

      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Animated.Text style={[
            styles.title,
            {
              opacity: flickerAnim,
              color: primaryColor,
              textShadowColor: primaryColor,
            }
          ]}>
            STRANGER
          </Animated.Text>
          <Text style={styles.subtitle}>{t.games}</Text>
          <View style={[
            styles.underline,
            {
              backgroundColor: primaryColor,
              shadowColor: primaryColor,
            }
          ]} />
        </View>

        <TouchableOpacity
          style={[
            styles.arcadeButton,
            {
              backgroundColor: primaryColor,
              borderColor: isUpsideDown ? 'rgba(19, 236, 236, 0.3)' : 'rgba(236, 19, 19, 0.3)',
              ...neonShadow,
            }
          ]}
          onPress={() => {
            onUserInteraction?.();
            onNavigate('GAMES');
          }}
          activeOpacity={0.8}
        >
          <MaterialIcons name="sports-esports" size={36} color={theme.colors.white} />
          <Text style={styles.arcadeButtonText}>{t.arcade}</Text>
        </TouchableOpacity>

        <View style={styles.quoteContainer}>
          <Text style={styles.quote}>"{quote}"</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundDark,
    paddingHorizontal: theme.spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  content: {
    width: '100%',
    maxWidth: 280,
    alignItems: 'center',
    zIndex: 10,
  },
  titleContainer: {
    marginBottom: theme.spacing.xxl,
    alignItems: 'center',
  },
  title: {
    fontSize: theme.fontSize['5xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    letterSpacing: -2,
    lineHeight: 40,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 25,
  },
  subtitle: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '700',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 4,
    marginTop: theme.spacing.md,
  },
  underline: {
    width: 80,
    height: 4,
    marginTop: theme.spacing.md,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 8,
  },
  arcadeButton: {
    width: '100%',
    paddingVertical: theme.spacing.lg,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    borderWidth: 2,
  },
  arcadeButtonText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 6,
  },
  quoteContainer: {
    marginTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  quote: {
    fontSize: theme.fontSize.xl,
    fontStyle: 'italic',
    color: theme.colors.primary,
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 28,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height / 2,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height / 3,
  },
  spore: {
    position: 'absolute',
    backgroundColor: theme.colors.white,
    borderRadius: 999,
    shadowColor: theme.colors.white,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});

export default HomeView;

