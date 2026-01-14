import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { AppView, Language, CharacterQuizQuestion } from '../types';
import { UI_STRINGS } from '../translations';
import { theme, getPrimaryColor, getNeonShadow } from '../styles/theme';
import { playFeedbackSound } from '../utils/audioHelper';

interface Props {
  onNavigate: (view: AppView, data?: any) => void;
  language: Language;
  soundEnabled: boolean;
  isUpsideDown?: boolean;
  questions: CharacterQuizQuestion[];
}

const CharacterQuizPlayView: React.FC<Props> = ({ 
  onNavigate, 
  language, 
  soundEnabled, 
  isUpsideDown = false,
  questions 
}) => {
  const t = UI_STRINGS[language].characterQuiz;
  const insets = useSafeAreaInsets();
  const primaryColor = getPrimaryColor(isUpsideDown);
  const neonShadow = getNeonShadow(isUpsideDown);
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [characterScores, setCharacterScores] = useState<Record<string, number>>({});
  const [previousAnswers, setPreviousAnswers] = useState<Array<{ questionIdx: number; answerIdx: number; scores: Record<string, number> }>>([]);

  const question = questions[currentIdx];
  const totalQuestions = questions.length;

  const handleAnswer = async (optionIdx: number) => {
    // Si se selecciona la misma opción, deseleccionar
    if (selected === optionIdx) {
      setSelected(null);
      return;
    }
    
    setSelected(optionIdx);
    await playFeedbackSound('SUCCESS', soundEnabled);
  };

  const handleNext = () => {
    if (selected === null) return;
    
    // Sumar puntos a los personajes según la opción seleccionada
    const optionKey = selected.toString();
    const pointsForOption = question.points[optionKey] || {};
    
    // Calcular nuevos scores
    const updatedScores = { ...characterScores };
    Object.entries(pointsForOption).forEach(([characterId, points]) => {
      updatedScores[characterId] = (updatedScores[characterId] || 0) + (points as number);
    });
    
    // Guardar la respuesta actual antes de avanzar
    setPreviousAnswers(prev => [...prev, { 
      questionIdx: currentIdx, 
      answerIdx: selected, 
      scores: { ...characterScores } // Scores antes de sumar esta pregunta
    }]);
    
    setCharacterScores(updatedScores);
    
    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx(prev => prev + 1);
      setSelected(null);
    } else {
      // Calcular resultado final
      onNavigate('CHARACTER_QUIZ_RESULT', { characterScores: updatedScores });
    }
  };

  const handleBack = () => {
    if (currentIdx > 0) {
      // Restaurar el estado anterior
      const previousAnswer = previousAnswers[previousAnswers.length - 1];
      if (previousAnswer) {
        setCharacterScores(previousAnswer.scores);
        setCurrentIdx(prev => prev - 1);
        setSelected(previousAnswer.answerIdx);
        setPreviousAnswers(prev => prev.slice(0, -1));
      } else {
        // Si no hay respuesta previa guardada, solo retroceder
        setCurrentIdx(prev => prev - 1);
        setSelected(null);
      }
    } else {
      // Si es la primera pregunta, salir
      onNavigate('GAMES');
    }
  };

  if (!question) return null;

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  return (
    <View style={containerStyle}>
      <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
        <TouchableOpacity onPress={handleBack}>
          <MaterialIcons name="arrow-back" size={24} color={theme.colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.questionCount}>{t.question} {currentIdx + 1}/{totalQuestions}</Text>
        </View>
        <TouchableOpacity onPress={() => onNavigate('GAMES')}>
          <Text style={[styles.exitText, { color: primaryColor }]}>{t.exit}</Text>
        </TouchableOpacity>
      </View>

      {/* Progress Indicators */}
      <View style={styles.progressContainer}>
        {[...Array(totalQuestions)].map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressIndicator,
              {
                borderColor: primaryColor,
              },
              i <= currentIdx && {
                backgroundColor: primaryColor,
              }
            ]}
          />
        ))}
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.questionText}>{question.text[language] || question.text['EN']}</Text>
        
        <View style={styles.optionsContainer}>
          {(question.options[language] || question.options['EN']).map((opt, idx) => {
            const isSelectedOption = selected === idx;
            const letter = String.fromCharCode(65 + idx); // A, B, C, D

            return (
              <TouchableOpacity
                key={idx}
                onPress={() => handleAnswer(idx)}
                style={[
                  styles.option,
                  isSelectedOption && {
                    borderColor: primaryColor,
                    backgroundColor: primaryColor,
                    ...neonShadow,
                  }
                ]}
              >
                <View style={[
                  styles.optionCheckbox,
                  isSelectedOption && {
                    backgroundColor: primaryColor,
                    borderColor: primaryColor,
                  }
                ]}>
                  {isSelectedOption ? (
                    <Text style={styles.optionCheckboxText}>{letter}</Text>
                  ) : null}
                </View>
                <Text style={[
                  styles.optionText,
                  isSelectedOption && styles.optionTextSelected
                ]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selected !== null && (
          <TouchableOpacity 
            style={[
              styles.nextButton,
              {
                backgroundColor: primaryColor,
                ...neonShadow,
              }
            ]} 
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text style={styles.nextButtonText}>{t.nextQuestion}</Text>
            <MaterialIcons name="arrow-forward" size={20} color={theme.colors.white} />
          </TouchableOpacity>
        )}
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
  levelText: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  questionCount: {
    fontSize: theme.fontSize.sm,
    fontWeight: '700',
    color: theme.colors.white,
    marginTop: 2,
  },
  exitText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    maxWidth: '80%',
    alignSelf: 'center',
  },
  progressIndicator: {
    width: 16,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: theme.colors.white10,
    borderWidth: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xxl + 40,
  },
  questionText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
    lineHeight: 22,
    letterSpacing: 0.5,
  },
  optionsContainer: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.white20,
    backgroundColor: 'transparent',
  },
  optionCheckbox: {
    width: 24,
    height: 24,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    borderColor: theme.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  optionCheckboxText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '900',
    color: theme.colors.white,
  },
  optionText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    fontWeight: '700',
    color: theme.colors.white,
    lineHeight: 18,
  },
  optionTextSelected: {
    color: theme.colors.white,
    fontWeight: '900',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    width: '100%',
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.md,
  },
  nextButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
});

export default CharacterQuizPlayView;

