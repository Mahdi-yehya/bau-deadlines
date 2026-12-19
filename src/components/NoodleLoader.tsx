import { StyleSheet, View } from 'react-native';
import { brand, space } from '../theme';
import { AppText } from './AppText';
import { NoodleWorking } from './NoodleWorking';

/** Branded loading screen. Used while BAU's page opens and while signing in. */
export function NoodleLoader({ label }: { label: string }) {
  return (
    <View style={styles.wrap} accessible accessibilityRole="progressbar" accessibilityLabel={label}>
      <NoodleWorking size={72} color={brand.ink} />
      <AppText variant="bodyStrong" tone="onBrand">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: brand.noodle,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xl,
  },
});
