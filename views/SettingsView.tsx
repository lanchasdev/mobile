import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Modal, Pressable, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { AppView, Language } from '../types';
import { UI_STRINGS } from '../translations';
import { theme, getPrimaryColor } from '../styles/theme';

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
  const [showResetModal, setShowResetModal] = useState(false);

  const handleReset = () => {
    setShowResetModal(true);
  };

  const confirmReset = () => {
    onResetProgress();
    setShowResetModal(false);
  };

  const languages = [
    { code: 'ES' as Language, name: 'Español' },
    { code: 'EN' as Language, name: 'English' },
    { code: 'FR' as Language, name: 'Français' },
    { code: 'PT' as Language, name: 'Português' },
    { code: 'IT' as Language, name: 'Italiano' },
    { code: 'DE' as Language, name: 'Deutsch' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={[styles.title, { textShadowColor: primaryColor }]}>{t.title}</Text>
        <Text style={styles.subtitle}>{t.subtitle}</Text>
      </View>

      <View style={styles.settingsCard}>
        {/* Language Setting */}
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <MaterialIcons name="language" size={24} color={primaryColor} />
            <Text style={styles.settingLabel}>{t.language}</Text>
          </View>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={language}
              onValueChange={(value) => {
                if (value) {
                  setLanguage(value as Language);
                }
              }}
              style={styles.picker}
              dropdownIconColor={theme.colors.white}
              mode="dropdown"
            >
              {languages.map((lang) => (
                <Picker.Item 
                  key={lang.code} 
                  label={lang.name} 
                  value={lang.code} 
                  color={theme.colors.white} 
                />
              ))}
            </Picker>
          </View>
        </View>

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

      <View style={styles.footer}>
        <Text style={styles.version}>{t.version}</Text>
        <Text style={styles.copyright}>{t.copyright}</Text>
      </View>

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
  pickerContainer: {
    minWidth: 120,
    maxWidth: 150,
  },
  picker: {
    color: theme.colors.white,
    backgroundColor: 'transparent',
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  footer: {
    marginTop: theme.spacing.xl,
    paddingTop: theme.spacing.xl,
    borderTopWidth: 1,
    borderTopColor: theme.colors.white10,
    alignItems: 'center',
  },
  version: {
    fontSize: theme.fontSize.xs,
    fontFamily: 'monospace',
    color: theme.colors.white20,
    textTransform: 'uppercase',
    letterSpacing: 8,
    marginBottom: theme.spacing.sm,
  },
  copyright: {
    fontSize: theme.fontSize.xs - 2,
    fontFamily: 'monospace',
    color: theme.colors.white10,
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
});

export default SettingsView;

