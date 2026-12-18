import { StyleSheet, View } from 'react-native';
import { Link2 } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import { openLink } from '../../files/files';
import { linkSource } from '../../moodle/course';
import { space } from '../../theme';
import { htmlToBlocks } from '../../utils/decodeEntities';
import { haptic } from '../../utils/haptics';
import { AppText } from '../AppText';
import { ItemRow } from './ItemRow';

/**
 * A page, post or assignment description, shown as noodle's own text (not a web page).
 * Links in it are listed underneath and open in the browser sheet.
 */
export function RichText({ html }: { html: string }) {
  const { paragraphs, links } = htmlToBlocks(html);
  return (
    <View style={styles.wrap}>
      {paragraphs.map((p, i) => (
        <AppText key={i} variant="lead" selectable>
          {p}
        </AppText>
      ))}
      {links.length > 0 && (
        <View style={styles.links}>
          <AppText variant="label" tone="muted" accessibilityRole="header">
            {strings.course.links.toUpperCase()}
          </AppText>
          {links.map((l) => (
            <ItemRow
              key={l.url}
              icon={Link2}
              title={l.label}
              meta={linkSource(l.url)}
              accessibilityHint={strings.course.opensLink(linkSource(l.url))}
              onPress={() => {
                haptic.tap();
                openLink(l.url);
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  links: { gap: space.sm, marginTop: space.sm },
});
