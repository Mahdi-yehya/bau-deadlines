import { StyleSheet, View } from 'react-native';
import { brand, minTap, space, useColors, useIsDark } from '../theme';
import { Wordmark } from './Wordmark';

/** The noodle wordmark at the top of the Due tab. Courses and Settings live in the tab bar. */
export function ScreenHeader() {
  const c = useColors();
  const dark = useIsDark();
  return (
    <View style={styles.row}>
      <Wordmark size={26} color={c.text} noodleColor={dark ? brand.noodle : undefined} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: minTap, paddingVertical: space.xs },
});
