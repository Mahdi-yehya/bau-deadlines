import { StyleSheet, View } from 'react-native';
import { CircleUserRound } from 'lucide-react-native';
import { brand, space, useColors, useIsDark } from '../theme';
import { strings } from '../data/en/strings';
import { IconButton } from './IconButton';
import { Wordmark } from './Wordmark';

/** Wordmark at the start, account button at the end. */
export function ScreenHeader({ onAccount }: { onAccount: () => void }) {
  const c = useColors();
  const dark = useIsDark();
  return (
    <View style={styles.row}>
      <Wordmark size={26} color={c.text} noodleColor={dark ? brand.noodle : undefined} />
      <IconButton icon={CircleUserRound} label={strings.home.account} onPress={onAccount} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.xs },
});
