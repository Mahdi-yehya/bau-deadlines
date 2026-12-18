import { StyleSheet, View } from 'react-native';
import { CircleUserRound, LibraryBig } from 'lucide-react-native';
import { brand, space, useColors, useIsDark } from '../theme';
import { strings } from '../data/en/strings';
import { IconButton } from './IconButton';
import { Wordmark } from './Wordmark';

/** Wordmark at the start; Your courses and account buttons at the end. */
export function ScreenHeader({ onAccount, onCourses }: { onAccount: () => void; onCourses: () => void }) {
  const c = useColors();
  const dark = useIsDark();
  return (
    <View style={styles.row}>
      <Wordmark size={26} color={c.text} noodleColor={dark ? brand.noodle : undefined} />
      <View style={styles.actions}>
        <IconButton icon={LibraryBig} label={strings.courses.title} onPress={onCourses} />
        <IconButton icon={CircleUserRound} label={strings.home.account} onPress={onAccount} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.xs },
});
