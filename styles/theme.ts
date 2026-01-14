export const theme = {
  colors: {
    primary: '#ec1313',
    primaryUpsideDown: '#4dd0e1', // Cyan/azul suave (más suave que el original)
    backgroundDark: '#1a0b0b',
    cardDark: '#2a1515',
    upsideDown: '#0a0a0a',
    white: '#ffffff',
    white10: 'rgba(255, 255, 255, 0.1)',
    white20: 'rgba(255, 255, 255, 0.2)',
    white30: 'rgba(255, 255, 255, 0.3)',
    white40: 'rgba(255, 255, 255, 0.4)',
    white60: 'rgba(255, 255, 255, 0.6)',
    white80: 'rgba(255, 255, 255, 0.8)',
    white90: 'rgba(255, 255, 255, 0.9)',
    black: '#000000',
    black60: 'rgba(0, 0, 0, 0.6)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    full: 9999,
  },
  fontSize: {
    xs: 8,
    sm: 10,
    md: 12,
    base: 14,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 64,
  },
  shadow: {
    neon: {
      shadowColor: '#ec1313',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 8,
    },
    neonUpsideDown: {
      shadowColor: '#4dd0e1',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 8,
    },
    glow: {
      shadowColor: '#ec1313',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 25,
      elevation: 10,
    },
    glowUpsideDown: {
      shadowColor: '#4dd0e1',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 25,
      elevation: 10,
    },
  },
};

// Helper function para obtener el color primario según el modo
export const getPrimaryColor = (isUpsideDown: boolean) => {
  return isUpsideDown ? theme.colors.primaryUpsideDown : theme.colors.primary;
};

// Helper function para obtener la sombra neon según el modo
export const getNeonShadow = (isUpsideDown: boolean) => {
  return isUpsideDown ? theme.shadow.neonUpsideDown : theme.shadow.neon;
};

