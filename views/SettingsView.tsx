import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Image, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { getNeonShadow, getPrimaryColor, theme } from '../styles/theme';
import { UI_STRINGS } from '../translations';
import { AppView, Language } from '../types';

interface Props {
  language: Language;
  setLanguage: (lang: Language) => void;
  isUpsideDown: boolean;
  setIsUpsideDown: (val: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  musicEnabled: boolean;
  setMusicEnabled: (val: boolean) => void;
  onNavigate: (view: AppView) => void;
  onResetProgress: () => void;
}

const SettingsView: React.FC<Props> = ({
  language,
  setLanguage,
  isUpsideDown,
  setIsUpsideDown,
  soundEnabled,
  setSoundEnabled,
  musicEnabled,
  setMusicEnabled,
  onNavigate,
  onResetProgress
}) => {
  const t = UI_STRINGS[language].settings;
  const primaryColor = getPrimaryColor(isUpsideDown);
  const neonShadow = getNeonShadow(isUpsideDown);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const handleReset = () => {
    setShowResetModal(true);
  };

  const confirmReset = () => {
    onResetProgress();
    setShowResetModal(false);
  };

  const handleRateUs = async () => {
    try {
      const appStoreUrl = Platform.OS === 'ios' 
        ? 'https://apps.apple.com/app/id6756980245'
        : 'https://play.google.com/store/apps/details?id=com.strangergames.hawkins';
      
      const canOpen = await Linking.canOpenURL(appStoreUrl);
      if (canOpen) {
        await Linking.openURL(appStoreUrl);
      } else {
        Alert.alert(
          t.rateUs || 'Valóranos',
          'No se pudo abrir la tienda de aplicaciones.'
        );
      }
    } catch (error) {
      console.error('Error opening app store:', error);
      Alert.alert(
        'Error',
        'No se pudo abrir la tienda de aplicaciones.'
      );
    }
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

  const languages = [
    { code: 'ES' as Language, name: 'Español' },
    { code: 'EN' as Language, name: 'English' },
    { code: 'FR' as Language, name: 'Français' },
    { code: 'PT' as Language, name: 'Português' },
    { code: 'IT' as Language, name: 'Italiano' },
    { code: 'DE' as Language, name: 'Deutsch' },
    { code: 'ZH' as Language, name: '中文' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={[styles.title, { textShadowColor: primaryColor }]}>{t.title}</Text>
        <Text style={styles.subtitle}>{t.subtitle}</Text>
      </View>

      {/* Sección de Valoración */}
      <View style={styles.ratingCard}>
        <View style={styles.ratingContent}>
          <View style={styles.starsContainer}>
            <MaterialIcons name="star" size={28} color={primaryColor} />
            <MaterialIcons name="star" size={28} color={primaryColor} />
            <MaterialIcons name="star" size={28} color={primaryColor} />
            <MaterialIcons name="star" size={28} color={primaryColor} />
            <MaterialIcons name="star" size={28} color={primaryColor} />
          </View>
          <TouchableOpacity
            style={[styles.rateButton, { backgroundColor: primaryColor, ...neonShadow }]}
            onPress={handleRateUs}
            activeOpacity={0.8}
          >
            <MaterialIcons name="rate-review" size={20} color={theme.colors.white} />
            <Text style={styles.rateButtonText}>{t.rateUs}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.settingsCard}>
        {/* Language Setting */}
        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => setShowLanguageModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingLeft}>
            <MaterialIcons name="language" size={24} color={primaryColor} />
            <Text style={styles.settingLabel}>{t.language}</Text>
          </View>
          <View style={styles.languageButton}>
            <Text style={styles.languageButtonText}>
              {languages.find(l => l.code === language)?.name || 'English'}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={24} color={theme.colors.white} />
          </View>
        </TouchableOpacity>

        {/* Upside Down Mode */}
        <View style={[styles.settingRow, styles.settingRowBorder]}>
          <View style={styles.settingLeft}>
            <MaterialIcons name="contrast" size={24} color={primaryColor} />
            <View>
              <Text style={styles.settingLabel}>{t.upsideDown}</Text>
              <Text style={styles.settingDesc}>{t.upsideDownDesc}</Text>
            </View>
          </View>
          <Switch
            value={isUpsideDown}
            onValueChange={setIsUpsideDown}
            trackColor={{ false: theme.colors.white10, true: primaryColor }}
            thumbColor={theme.colors.white}
          />
        </View>

        {/* Sound Effects */}
        <View style={[styles.settingRow, styles.settingRowBorder]}>
          <View style={styles.settingLeft}>
            <MaterialIcons name="volume-up" size={24} color={primaryColor} />
            <Text style={styles.settingLabel}>{t.sound}</Text>
          </View>
          <Switch
            value={soundEnabled}
            onValueChange={setSoundEnabled}
            trackColor={{ false: theme.colors.white10, true: primaryColor }}
            thumbColor={theme.colors.white}
          />
        </View>

        {/* Background Music */}
        <View style={[styles.settingRow, styles.settingRowBorder]}>
          <View style={styles.settingLeft}>
            <MaterialIcons name="music-note" size={24} color={primaryColor} />
            <Text style={styles.settingLabel}>{t.music}</Text>
          </View>
          <Switch
            value={musicEnabled}
            onValueChange={setMusicEnabled}
            trackColor={{ false: theme.colors.white10, true: primaryColor }}
            thumbColor={theme.colors.white}
          />
        </View>
      </View>

      {/* Botón de Reset */}
      <View style={styles.resetSection}>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleReset}
          activeOpacity={0.7}
        >
          <MaterialIcons name="refresh" size={20} color={theme.colors.white} />
          <Text style={styles.resetButtonText}>{t.resetProgress}</Text>
        </TouchableOpacity>
        <Text style={styles.resetWarning}>{t.resetWarning}</Text>
      </View>

      {/* Botones de Aplicaciones Externas */}
      <View style={styles.externalAppsSection}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="apps" size={20} color={primaryColor} />
          <Text style={styles.sectionTitle}>{t.moreApps}</Text>
        </View>
        <View style={styles.appsContainer}>
          <TouchableOpacity
            style={styles.appButton}
            onPress={() => handleOpenApp(
              'Stranger Food',
              'com.strangerfood.app',
              Platform.OS === 'ios'
                ? 'https://apps.apple.com/app/id6756660665'
                : 'https://play.google.com/store/apps/details?id=com.strangerfood.app'
            )}
            activeOpacity={0.7}
          >
            <View style={styles.appIconContainer}>
              <Image
                source={require('../assets/icon-stranger.png')}
                style={styles.appIconImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.appTextContainer}>
              <Text style={styles.appName}>{t.strangerFoodName}</Text>
              <Text style={styles.appDescription}>{t.strangerFoodDesc}</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color={theme.colors.white40} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.appButton}
            onPress={() => handleOpenApp(
              'Anime Recipes',
              'com.animerecipes.app',
              Platform.OS === 'ios'
                ? 'https://apps.apple.com/app/id6755445114'
                : 'https://play.google.com/store/apps/details?id=com.animerecipes.app'
            )}
            activeOpacity={0.7}
          >
            <View style={styles.appIconContainer}>
              <Image
                source={require('../assets/icon-recipes.png')}
                style={styles.appIconImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.appTextContainer}>
              <Text style={styles.appName}>{t.animeRecipesName}</Text>
              <Text style={styles.appDescription}>{t.animeRecipesDesc}</Text>
            </View>
            <MaterialIcons name="arrow-forward" size={20} color={theme.colors.white40} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal de Selección de Idioma */}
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
              <MaterialIcons name="language" size={28} color={primaryColor} />
              <Text style={styles.languageModalTitle}>{t.language}</Text>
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
                  <Text style={[
                    styles.languageOptionText,
                    language === lang.code && styles.languageOptionTextSelected
                  ]}>
                    {lang.name}
                  </Text>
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
              <Text style={styles.languageModalCloseText}>{t.cancel}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal de Confirmación */}
      <Modal
        visible={showResetModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowResetModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowResetModal(false)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <MaterialIcons name="warning" size={32} color={theme.colors.primary} />
              <Text style={styles.modalTitle}>{t.resetConfirmTitle}</Text>
            </View>
            <Text style={styles.modalMessage}>{t.resetConfirmMessage}</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowResetModal(false)}
              >
                <Text style={styles.modalButtonCancelText}>{t.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={confirmReset}
              >
                <Text style={styles.modalButtonConfirmText}>{t.confirm}</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    color: theme.colors.white,
    fontStyle: 'italic',
    // textShadowColor se aplica dinámicamente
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
  settingsCard: {
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    overflow: 'hidden',
    marginBottom: theme.spacing.xl,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
  },
  settingRowBorder: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.white10,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    flex: 1,
  },
  settingLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white,
  },
  settingDesc: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white40,
    marginTop: 2,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.white20,
    backgroundColor: theme.colors.white10,
  },
  languageButtonText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white,
    letterSpacing: 1,
  },
  languageModalContent: {
    width: '100%',
    maxWidth: 350,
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
    marginBottom: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
  },
  languageModalTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  languageList: {
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md,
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
    marginTop: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.colors.white10,
    paddingTop: theme.spacing.md,
  },
  languageModalCloseText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white40,
  },
  resetSection: {
    marginBottom: theme.spacing.xl,
    alignItems: 'center',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    ...theme.shadow.neon,
  },
  resetButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white,
  },
  resetWarning: {
    fontSize: theme.fontSize.xs - 2,
    color: theme.colors.white40,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
    fontStyle: 'italic',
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
    padding: theme.spacing.lg,
    ...theme.shadow.neon,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  modalMessage: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.white60,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: theme.spacing.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: theme.colors.white10,
    borderWidth: 1,
    borderColor: theme.colors.white20,
  },
  modalButtonConfirm: {
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    ...theme.shadow.neon,
  },
  modalButtonCancelText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.white,
  },
  modalButtonConfirmText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.white,
  },
  externalAppsSection: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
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
  appsContainer: {
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  appButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: 'transparent',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.white10,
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
  ratingCard: {
    backgroundColor: theme.colors.cardDark,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.white10,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    alignItems: 'center',
  },
  ratingContent: {
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  rateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  rateButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: theme.colors.white,
  },
});

export default SettingsView;

