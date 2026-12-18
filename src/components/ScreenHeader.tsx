import { StyleSheet, View } from 'react-native';
import { CircleUserRound } from 'lucide-react-native';
import { brand, space, useColors, useIsDark } from '../theme';
import { strings } from '../data/en/strings';
import { CoursesIcon } from './CoursesIcon';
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
        <IconButton label={strings.courses.title} onPress={onCourses}>
          <CoursesIcon size={26} strokeWidth={2.25} />
        </IconButton>
        <IconButton icon={CircleUserRound} label={strings.home.account} onPress={onAccount} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.xs },
});
