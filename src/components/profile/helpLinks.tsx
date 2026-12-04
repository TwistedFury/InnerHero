import { Text, Pressable, Linking, StyleSheet, View } from 'react-native';
import { fonts, type Colors } from '../../styling/theme';
import { useThemedStyles } from '../../styling/useTheme';

export default function HelpLinks({
  showDivider = true,
  large = false,
  dark = false,
}: {
  showDivider?: boolean;
  large?: boolean;
  dark?: boolean;
}) {
  const styles = useThemedStyles(makeStyles);
  const textStyle = [styles.getHelpText, large && styles.getHelpTextLarge, dark && styles.getHelpTextDark];
  const linkStyle = [styles.link, large && styles.linkLarge, dark && styles.linkDark];

  return (
    <View
      style={[
        styles.container,
        !showDivider && styles.noDivider,
        large && styles.containerLarge,
        dark && styles.containerDark,
      ]}
    >
      <Text style={textStyle}>
        Inner Hero supports personal practice. It is not a replacement for professional treatment.
      </Text>
      <View style={styles.crisisRow}>
        <Text style={textStyle}>In Crisis? Text or Call </Text>
        <Pressable onPress={() => Linking.openURL('tel:988')}>
          <Text style={linkStyle}>988</Text>
        </Pressable>
        <Text style={textStyle}> (U.S. & Canada)</Text>
      </View>
      <View style={styles.crisisRow}>
        <Text style={textStyle}>Find hotlines for other countries at </Text>
        <Pressable onPress={() => Linking.openURL('https://findahelpline.com')}>
          <Text style={linkStyle}>findahelpline.com</Text>
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (colors: Colors) => StyleSheet.create({
  container: {
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 4,
  },
  noDivider: {
    borderTopWidth: 0,
    marginTop: 0,
    paddingTop: 0,
  },
  containerLarge: {
    gap: 8,
  },
  crisisRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  getHelpText: {
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 18,
  },
  getHelpTextLarge: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  link: {
    color: colors.accent,
    fontFamily: fonts.sansMedium,
    textDecorationLine: 'underline',
    fontSize: 12,
  },
  linkLarge: {
    fontSize: 15,
  },
  containerDark: {
    marginTop: 0,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },
  getHelpTextDark: {
    color: colors.onDarkMuted,
  },
  linkDark: {
    color: colors.gold,
  },
});