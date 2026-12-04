import { ImageBackground, StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';
import { type Colors } from '../styling/theme';
import { useTheme, useThemedStyles } from '../styling/useTheme';

const parchment = require('../../assets/pages/parchment.jpg');
const wood = require('../../assets/pages/wood_wall.jpg');

type PageBackgroundProps = {
  children: ReactNode;
  variant?: 'parchment' | 'wood';
};

export default function PageBackground({ children, variant = 'parchment' }: PageBackgroundProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const isWood = variant === 'wood';

  return (
    <ImageBackground
      source={isWood ? wood : parchment}
      resizeMode="cover"
      style={[styles.fill, { backgroundColor: isWood ? colors.primaryDark : colors.bg }]}
    >
      <View
        pointerEvents="none"
        style={[styles.wash, isWood ? styles.darkWash : styles.creamWash]}
      />
      {children}
    </ImageBackground>
  );
}

const makeStyles = (colors: Colors) => StyleSheet.create({
  fill: { flex: 1 },
  wash: { ...StyleSheet.absoluteFill },
  // washes the parchment out so text on top stays readable
  // (in dark mode it does the opposite: sinks the photo into the night)
  creamWash: { backgroundColor: colors.pageWash },
  // calms the bright spot at the top of the wood so the sign stays readable
  darkWash: { backgroundColor: colors.woodWash },
});