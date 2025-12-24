# Stranger Games - Hawkins Edition (React Native)

Aplicación móvil React Native con Expo que migra toda la funcionalidad de la versión web React, manteniendo la estética y características.

## Estructura del Proyecto

- `App.tsx` - Componente principal con gestión de estado y navegación
- `views/` - Vistas de la aplicación (HomeView, GamesView, SettingsView, etc.)
- `components/` - Componentes reutilizables (NavigationBar)
- `types.ts` - Definiciones de tipos TypeScript
- `constants.tsx` - Datos constantes (personajes, preguntas, niveles, etc.)
- `translations.ts` - Traducciones multiidioma
- `styles/theme.ts` - Tema y estilos compartidos

## Vistas Completadas

- ✅ HomeView
- ✅ GamesView
- ✅ SettingsView
- ✅ NavigationBar

## Vistas Pendientes de Crear

Las siguientes vistas necesitan ser creadas siguiendo el mismo patrón que las vistas ya implementadas:

1. **BesaCasaMataView.tsx** - Juego Besa, Casa, Mata
2. **QuizMapView.tsx** - Mapa de niveles del quiz
3. **QuizPlayView.tsx** - Vista de juego del quiz
4. **QuizResultView.tsx** - Resultados del quiz
5. **WouldYouRatherView.tsx** - Juego ¿Qué Prefieres?
6. **ProgressView.tsx** - Vista de progreso y estadísticas

## Patrón de Implementación

Todas las vistas deben seguir este patrón:

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { theme } from '../styles/theme';
// ... otros imports necesarios

interface Props {
  // props específicas de la vista
}

const VistaComponent: React.FC<Props> = ({ ...props }) => {
  // Lógica del componente
  return (
    <View style={styles.container}>
      {/* Contenido */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundDark,
  },
  // ... más estilos
});

export default VistaComponent;
```

## Componentes Importantes

- Use `MaterialIcons` de `@expo/vector-icons` para iconos
- Use `theme` de `styles/theme.ts` para colores, espaciados, etc.
- Use `AsyncStorage` para persistencia (ya integrado en App.tsx)
- Use `expo-av` para audio (ya configurado en App.tsx)

## Funcionalidades Implementadas

- ✅ Navegación entre vistas
- ✅ Persistencia de estadísticas con AsyncStorage
- ✅ Soporte multiidioma (ES, EN, FR, PT, IT, DE)
- ✅ Audio y música de fondo (expo-av)
- ✅ Estilos temáticos consistentes

## Para Completar las Vistas Restantes

Cada vista debe mantener la misma lógica que la versión web original, adaptando:

1. HTML → React Native Views/Components
2. Tailwind CSS → StyleSheet con theme
3. Material Symbols → MaterialIcons de @expo/vector-icons
4. localStorage → AsyncStorage (ya manejado en App.tsx)
5. Web Audio API → expo-av Audio

Consulte las vistas ya implementadas (HomeView, GamesView, SettingsView) como referencia para el estilo y estructura.

