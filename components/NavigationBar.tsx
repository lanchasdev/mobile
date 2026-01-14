import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { AppView, Language } from '../types';
import { UI_STRINGS } from '../translations';
import { theme, getPrimaryColor, getNeonShadow } from '../styles/theme';

interface Props {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  language: Language;
  isUpsideDown?: boolean;
}

const NavigationBar: React.FC<Props> = ({ currentView, onNavigate, language, isUpsideDown = false }) => {
  const tNav = UI_STRINGS[language].nav;
  const insets = useSafeAreaInsets();

  const isHomeActive = currentView === 'HOME';
  const isArcadeActive = ['GAMES', 'BKM', 'QUIZ_MAP', 'QUIZ_PLAY', 'QUIZ_RESULT', 'WYR_MODES', 'WYR_PLAY'].includes(currentView);
  const isProgressActive = currentView === 'PROGRESS';
  const isSettingsActive = currentView === 'SETTINGS';

  const navItems = useMemo(() => [
    { view: 'HOME' as AppView, icon: 'home' as const, label: tNav.home, isActive: isHomeActive },
    { view: 'GAMES' as AppView, icon: 'sports-esports' as const, label: tNav.games, isActive: isArcadeActive },
    { view: 'PROGRESS' as AppView, icon: 'bar-chart' as const, label: tNav.progress, isActive: isProgressActive },
    { view: 'SETTINGS' as AppView, icon: 'settings' as const, label: tNav.settings, isActive: isSettingsActive },
  ], [tNav, isHomeActive, isArcadeActive, isProgressActive, isSettingsActive]);

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: 'rgba(10, 10, 10, 0.95)' },
    { paddingBottom: insets.bottom }
  ];

  const primaryColor = getPrimaryColor(isUpsideDown);
  const neonShadow = getNeonShadow(isUpsideDown);

  return (
    <View style={containerStyle}>
      {navItems.map((item) => (
        <TouchableOpacity
          key={`${item.view}-${currentView}`}
          style={[styles.item, item.isActive && styles.itemActive]}
          onPress={() => onNavigate(item.view)}
          activeOpacity={0.7}
        >
          <View style={[
            styles.iconContainer, 
            item.isActive && { 
              backgroundColor: primaryColor,
              borderRadius: 999,
              ...neonShadow
            }
          ]}>
            <MaterialIcons
              name={item.icon}
              size={24}
              color={item.isActive ? theme.colors.white : theme.colors.white40}
            />
          </View>
          <Text style={[styles.label, item.isActive && { color: primaryColor }]}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'rgba(21, 10, 10, 0.9)',
    borderTopWidth: 1,
    borderTopColor: theme.colors.white10,
    height: 80,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: theme.spacing.lg,
    zIndex: 50,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '25%',
  },
  itemActive: {
    transform: [{ translateY: -12 }],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 999, // Valor muy alto para asegurar forma circular
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    overflow: 'hidden', // Asegurar que el contenido respete el borderRadius
  },
  iconContainerActive: {
    // Se aplica dinámicamente
  },
  label: {
    fontSize: 9, // text-[9px] del original
    fontWeight: '900',
    textTransform: 'uppercase',
    color: theme.colors.white40,
    marginTop: 4,
  },
  labelActive: {
    // Se aplica dinámicamente
  },
});

export default NavigationBar;
