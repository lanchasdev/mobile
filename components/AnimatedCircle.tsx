import React, { useEffect } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle as SvgCircle } from 'react-native-svg';

interface Props {
  cx: string | number;
  cy: string | number;
  r: string | number;
  stroke: string;
  strokeWidth: string | number;
  fill?: string;
  strokeDasharray: [Animated.Value, number];
  strokeDashoffset: number;
  transform?: string;
}

const AnimatedSvgCircle = Animated.createAnimatedComponent(SvgCircle);

const AnimatedCircle: React.FC<Props> = ({ strokeDasharray, ...props }) => {
  const animatedValue = React.useRef(new Animated.Value(0)).current;
  const circumference = strokeDasharray[1];

  useEffect(() => {
    const listener = strokeDasharray[0].addListener(({ value }: { value: number }) => {
      animatedValue.setValue(value);
    });
    
    return () => {
      strokeDasharray[0].removeListener(listener);
    };
  }, [strokeDasharray, animatedValue]);

  const dashArray = animatedValue.interpolate({
    inputRange: [0, circumference],
    outputRange: ['0 ' + circumference, circumference + ' 0'],
  });

  return (
    <AnimatedSvgCircle
      {...props}
      strokeDasharray={dashArray}
    />
  );
};

export default AnimatedCircle;

