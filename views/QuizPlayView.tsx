import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { AppView, Question, Language } from '../types';
import { QUESTIONS, QUIZ_LEVELS } from '../constants';
import { UI_STRINGS } from '../translations';
import { theme } from '../styles/theme';
import { playFeedbackSound } from '../utils/audioHelper';

interface Props {
  onNavigate: (view: AppView, data?: any) => void;
  language: Language;
  activeLevelId: number;
  soundEnabled: boolean;
  isUpsideDown?: boolean;
}

const TIME_LIMIT = 15;

const QuizPlayView: React.FC<Props> = ({ onNavigate, language, activeLevelId, soundEnabled, isUpsideDown = false }) => {
  const t = UI_STRINGS[language].quiz;
  const insets = useSafeAreaInsets();
  const currentLevel = useMemo(() => QUIZ_LEVELS.find(l => l.id === activeLevelId) || QUIZ_LEVELS[0], [activeLevelId]);
  
  const levelQuestions = useMemo(() => {
    return QUESTIONS.filter(q => currentLevel.questionIds.includes(q.id));
  }, [currentLevel]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [selected, setSelected] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [gameState, setGameState] = useState<'PLAYING' | 'GAMEOVER' | 'VICTORY'>('PLAYING');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const question = levelQuestions[currentIdx];

  useEffect(() => {
    if (gameState !== 'PLAYING' || isAnswered || !question) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { 
          setIsAnswered(true); 
          setLives(l => l - 1); 
          playFeedbackSound('ERROR', soundEnabled); 
          return 0; 
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, isAnswered, question, soundEnabled]);

  const handleAnswer = async (idx: number) => {
    if (isAnswered) return;
    const isCorrect = idx === question.correct;
    setSelected(idx); 
    setIsAnswered(true);
    if (isCorrect) { 
      const bonus = Math.floor(timeLeft * 10);
      setScore(s => s + question.points + bonus); 
      setCorrectCount(c => c + 1); 
      await playFeedbackSound('SUCCESS', soundEnabled); 
    } else { 
      setLives(l => {
        const newLives = l - 1;
        if (newLives <= 0) setGameState('GAMEOVER'); 
        return newLives;
      }); 
      await playFeedbackSound('ERROR', soundEnabled); 
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < levelQuestions.length) { 
      setCurrentIdx(prev => prev + 1); 
      setSelected(null); 
      setIsAnswered(false); 
      setTimeLeft(TIME_LIMIT); 
    } else {
      onNavigate('QUIZ_RESULT', { 
        score, 
        correct: correctCount, 
        total: levelQuestions.length, 
        time: "02:14", 
        bonus: score - (correctCount * (levelQuestions[0]?.points || 0)),
        levelId: activeLevelId 
      });
    }
  };

  if (!question) return null;

  if (gameState === 'GAMEOVER') {
    return (
      <View style={styles.gameOverContainer}>
        <Text style={styles.gameOverTitle}>{t.wasted}</Text>
        <Text style={styles.gameOverSubtitle}>{t.lost}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => onNavigate('QUIZ_MAP')}>
          <Text style={styles.retryButtonText}>{t.retry}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const containerStyle = [
    styles.container,
    isUpsideDown && { backgroundColor: theme.colors.upsideDown }
  ];

  return (
    <View style={containerStyle}>
      <View style={[styles.header, { paddingTop: insets.top + theme.spacing.sm }]}>
        <TouchableOpacity onPress={() => onNavigate('QUIZ_MAP')}>
          <MaterialIcons name="close" size={24} color={theme.colors.white40} />
        </TouchableOpacity>
        <View style={styles.livesContainer}>
          {[...Array(3)].map((_, i) => (
            <MaterialIcons
              key={i}
              name="favorite"
              size={18}
              color={i < lives ? theme.colors.primary : theme.colors.white10}
            />
          ))}
        </View>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>{t.score}</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
      </View>
      <View style={styles.timerBar}>
        <View style={[styles.timerFill, { width: `${(timeLeft / TIME_LIMIT) * 100}%` }]} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: question.image || 'https://images.unsplash.com/photo-1620067909341-a18515c0e071?q=80&w=400&h=600&auto=format&fit=crop' }} 
            style={styles.questionImage}
          />
          <View style={styles.questionBadge}>
            <Text style={styles.questionBadgeText}>{t.question} {currentIdx + 1}/{levelQuestions.length}</Text>
          </View>
        </View>
        <Text style={styles.questionText}>{question.text[language] || question.text['EN']}</Text>
        <View style={styles.optionsContainer}>
          {(question.options[language] || question.options['EN']).map((opt, idx) => {
            const isCorrect = idx === question.correct;
            const isSelectedOption = selected === idx;
            let optionStyle: any[] = [styles.option];
            let textStyle: any[] = [styles.optionText];
            
            if (isAnswered) {
              if (isCorrect) {
                optionStyle.push(styles.optionCorrect);
                textStyle.push(styles.optionTextCorrect);
              } else if (isSelectedOption) {
                optionStyle.push(styles.optionWrong);
                textStyle.push(styles.optionTextWrong);
              } else {
                optionStyle.push(styles.optionDisabled);
                textStyle.push(styles.optionTextDisabled);
              }
            } else if (isSelectedOption) {
              optionStyle.push(styles.optionSelected);
            }

            return (
              <TouchableOpacity
                key={idx}
                disabled={isAnswered}
                onPress={() => handleAnswer(idx)}
                style={optionStyle}
              >
                <View style={styles.optionLetter}>
                  <Text style={styles.optionLetterText}>{String.fromCharCode(65 + idx)}</Text>
                </View>
                <Text style={textStyle}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {isAnswered && (
          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>
              {currentIdx + 1 === levelQuestions.length ? t.finish : t.next}
            </Text>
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
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.white10,
    backgroundColor: 'rgba(0,0,0,0.4)',
    minHeight: 50,
  },
  livesContainer: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreLabel: {
    fontSize: theme.fontSize.xs - 1,
    color: theme.colors.white40,
    textTransform: 'uppercase',
    fontWeight: '900',
  },
  scoreValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    color: theme.colors.white,
    fontFamily: 'monospace',
  },
  timerBar: {
    height: 8,
    backgroundColor: theme.colors.white10,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.xs,
    borderWidth: 1,
    borderColor: theme.colors.white10,
  },
  timerFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 2 / 1,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.white10,
  },
  questionImage: {
    width: '100%',
    height: '100%',
  },
  questionBadge: {
    position: 'absolute',
    bottom: theme.spacing.sm,
    left: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  questionBadgeText: {
    fontSize: theme.fontSize.xs - 1,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
  },
  questionText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '900',
    color: theme.colors.white,
    fontStyle: 'italic',
    textTransform: 'uppercase',
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  optionsContainer: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.white10,
    backgroundColor: 'transparent',
  },
  optionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(236, 19, 19, 0.1)',
  },
  optionCorrect: {
    borderColor: '#22c55e',
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
  } as any,
  optionWrong: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(236, 19, 19, 0.2)',
  } as any,
  optionDisabled: {
    borderColor: theme.colors.white10,
    opacity: 0.2,
  } as any,
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 1,
    borderColor: theme.colors.white10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    color: theme.colors.white,
  },
  optionText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    color: theme.colors.white80,
    textTransform: 'uppercase',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  optionTextCorrect: {
    color: '#22c55e',
  } as any,
  optionTextWrong: {
    color: theme.colors.primary,
  } as any,
  optionTextDisabled: {
    color: theme.colors.white20,
  } as any,
  nextButton: {
    width: '100%',
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    ...theme.shadow.neon,
  },
  nextButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '900',
    color: theme.colors.black,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  gameOverContainer: {
    flex: 1,
    backgroundColor: theme.colors.upsideDown,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  gameOverTitle: {
    fontSize: theme.fontSize['6xl'],
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: -2,
    color: theme.colors.primary,
    textTransform: 'uppercase',
    textShadowColor: theme.colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 25,
    marginBottom: theme.spacing.md,
  },
  gameOverSubtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white60,
    textTransform: 'uppercase',
    letterSpacing: 4,
    fontWeight: '900',
    marginBottom: theme.spacing.xxl,
    textAlign: 'center',
  },
  retryButton: {
    width: '100%',
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    ...theme.shadow.neon,
  },
  retryButtonText: {
    fontSize: theme.fontSize.base,
    fontWeight: '900',
    color: theme.colors.white,
    textTransform: 'uppercase',
    letterSpacing: 4,
  },
});

export default QuizPlayView;

