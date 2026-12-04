import { View, Text, StyleSheet } from 'react-native';
import { fonts, type Colors } from '../../../styling/theme';
import { useThemedStyles } from '../../../styling/useTheme';

export default function DeleteMessage({ deleteMessage }: { deleteMessage: string }) {
  const styles = useThemedStyles(makeStyles);
    return (
        <View style={styles.deleteMessage} accessibilityRole="alert">
          <Text style={styles.deleteMessageText}>{deleteMessage}</Text>
        </View>
    );
}

const makeStyles = (colors: Colors) => StyleSheet.create({
  deleteMessage: {
    backgroundColor: colors.primaryDark,
    borderRadius: 6,
    bottom: 20,
    left: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    position: 'absolute',
    right: 20,
  },
  deleteMessageText: {
    color: colors.onDark,
    fontFamily: fonts.sans,
    fontSize: 13,
    textAlign: 'center',
  },
});