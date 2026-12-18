import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { CircleUserRound, Inbox } from 'lucide-react-native';
import { brand, fonts, space, useColors, useIsDark } from '../theme';
import { strings } from '../data/en/strings';
import { IconButton } from './IconButton';
import { Wordmark } from './Wordmark';

type Props = { onAccount: () => void; onNew: () => void; newCount: number };

/** Wordmark at the start; New material and account buttons at the end. */
export function ScreenHeader({ onAccount, onNew, newCount }: Props) {
  const c = useColors();
  const dark = useIsDark();
  return (
    <View style={styles.row}>
      <Wordmark size={26} color={c.text} noodleColor={dark ? brand.noodle : undefined} />
      <View style={styles.actions}>
        <View>
          <IconButton icon={Inbox} label={strings.material.headerButton(newCount)} onPress={onNew} />
          {newCount > 0 && (
            <Animated.View
              entering={ZoomIn.duration(220)}
              exiting={ZoomOut.duration(150)}
              pointerEvents="none"
              style={[styles.badge, { borderColor: c.background }]}
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
            >
              <Animated.Text style={styles.badgeText}>{newCount > 9 ? '9+' : newCount}</Animated.Text>
            </Animated.View>
          )}
        </View>
        <IconButton icon={CircleUserRound} label={strings.home.account} onPress={onAccount} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.xs },
  actions: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    position: 'absolute',
    top: 4,
    end: 2,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 11,
    borderWidth: 2,
    backgroundColor: brand.noodle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Ink on Noodle yellow: 11.4:1
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 14, color: brand.ink },
});
