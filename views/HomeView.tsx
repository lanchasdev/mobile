import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Dimensions, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getNeonShadow, getPrimaryColor, theme } from '../styles/theme';
import { UI_STRINGS } from '../translations';
import { AppView, Language } from '../types';

const { width, height } = Dimensions.get('window');

interface Props {
  onNavigate: (view: AppView) => void;
  language: Language;
  setLanguage?: (lang: Language) => void;
  onUserInteraction?: () => void;
  isUpsideDown?: boolean;
}

const STRANGER_QUOTES: Record<Language, string[]> = {
  ES: ["Los amigos no mienten.", "Mañanas para café y contemplación.", "Atrapado en el Upside Down."],
  EN: ["Friends don't lie.", "Mornings are for coffee and contemplation.", "Stuck in the Upside Down."],
  FR: ["Les amis ne mentent pas.", "Le matin c'est pour le café.", "Coincé dans l'Upside Down."],
  PT: ["Amigos não mentem.", "Manhãs são para café.", "Preso no Mundo Invertido."],
  IT: ["Gli amici non mentono.", "Le mattine sono per il caffè.", "Bloccato nel Sottosopra."],
  DE: ["Freunde lügen nicht.", "Morgens Kaffee und Nachdenken.", "In der Schattenwelt gefangen."],
  ZH: ["朋友不会撒谎。", "早上是用来喝咖啡和思考的。", "被困在颠倒世界里了。"]
};

const HomeView: React.FC<Props> = ({ onNavigate, language, setLanguage, onUserInteraction, isUpsideDown = false }) => {
  const [quote, setQuote] = useState("");
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const t = UI_STRINGS[language].home;
  const flickerAnim = useMemo(() => new Animated.Value(1), []);

  const languages = [
    { code: 'ES' as Language, name: 'ES', fullName: 'Español', flag: '🇪🇸' },
    { code: 'EN' as Language, name: 'EN', fullName: 'English', flag: '🇬🇧' },
    { code: 'FR' as Language, name: 'FR', fullName: 'Français', flag: '🇫🇷' },
    { code: 'PT' as Language, name: 'PT', fullName: 'Português', flag: '🇵🇹' },
    { code: 'IT' as Language, name: 'IT', fullName: 'Italiano', flag: '🇮🇹' },
    { code: 'DE' as Language, name: 'DE', fullName: 'Deutsch', flag: '🇩🇪' },
    { code: 'ZH' as Language, name: 'ZH', fullName: '中文', flag: '🇨🇳' },
  ];

  const currentLanguage = languages.find(l => l.code === language) || languages[0];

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

      {/* Language Switch - Sutil en la esquina superior */}
      {setLanguage && (
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => setShowLanguageModal(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.languageFlag}>{currentLanguage.flag}</Text>
          <Text style={styles.languageButtonText}>{currentLanguage.name}</Text>
        </TouchableOpacity>
      )}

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
              borderColor: isUpsideDown ? 'rgba(77, 208, 225, 0.3)' : 'rgba(236, 19, 19, 0.3)',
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

      {/* Modal de Selección de Idioma */}
      {setLanguage && (
        <Modal
          visible={showLanguageModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowLanguageModal(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowLanguageModal(false)}
          >
            <Pressable
              style={[
                styles.languageModalContent,
                { ...neonShadow }
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.languageModalHeader}>
                <MaterialIcons name="language" size={24} color={primaryColor} />
                <Text style={styles.languageModalTitle}>Idioma</Text>
              </View>
              <View style={styles.languageList}>
                {languages.map((lang) => (
                  <TouchableOpacity
                    key={lang.code}
                    style={[
                      styles.languageOption,
                      language === lang.code && {
                        borderColor: primaryColor,
                        backgroundColor: theme.colors.white10,
                      }
                    ]}
                    onPress={() => {
                      setLanguage(lang.code);
                      setShowLanguageModal(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.languageOptionLeft}>
                      <Text style={styles.languageOptionFlag}>{lang.flag}</Text>
                      <Text style={[
                        styles.languageOptionText,
                        language === lang.code && styles.languageOptionTextSelected
                      ]}>
                        {lang.fullName}
                      </Text>
                    </View>
                    {language === lang.code && (
                      <MaterialIcons name="check" size={20} color={primaryColor} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                style={styles.languageModalClose}
                onPress={() => setShowLanguageModal(false)}
              >
                <Text style={styles.languageModalCloseText}>Cerrar</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>
      )}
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
    maxWidth: 320,
    alignItems: 'center',
    zIndex: 10,
    paddingHorizontal: theme.spacing.sm,
  },
  titleContainer: {
    marginBottom: theme.spacing.xxl,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    width: '100%',
  },
  title: {
    fontSize: theme.fontSize['5xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    letterSpacing: 0,
    lineHeight: 56,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 25,
    includeFontPadding: false,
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
  languageButton: {
    position: 'absolute',
    top: 20,
    right: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1,
    borderColor: theme.colors.white20,
    zIndex: 20,
  },
  languageFlag: {
    fontSize: 20,
  },
  languageButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  languageModalContent: {
    width: '100%',
    maxWidth: 300,
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 2,
    borderColor: theme.colors.white10,
    padding: theme.spacing.lg,
  },
  languageModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
  },
  languageModalTitle: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  languageList: {
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    backgroundColor: 'transparent',
  },
  languageOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  languageOptionFlag: {
    fontSize: 24,
  },
  languageOptionText: {
    fontSize: theme.fontSize.base,
    fontWeight: '700',
    color: theme.colors.white60,
  },
  languageOptionTextSelected: {
    fontWeight: '900',
    color: theme.colors.white,
  },
  languageModalClose: {
    marginTop: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.colors.white10,
    paddingTop: theme.spacing.sm,
  },
  languageModalCloseText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white40,
  },
});

export default HomeView;

