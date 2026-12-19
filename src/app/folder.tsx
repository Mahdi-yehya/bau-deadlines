import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FileRow } from '../components/course/FileRow';
import { SubScreen } from '../components/course/SubScreen';
import { StateMessage } from '../components/StateMessage';
import { DEMO } from '../config';
import { strings } from '../data/en/strings';
import { demoCourse } from '../dev/demoData';
import { findItem, type CourseItem } from '../moodle/course';
import { loadCachedCourse } from '../moodle/courseFetch';
import { space } from '../theme';

/** Every file in a Moodle folder. Each one downloads on first open and then works offline. */
export default function FolderScreen() {
  const { courseId, cmid, course } = useLocalSearchParams<{ courseId: string; cmid: string; course?: string }>();
  const [item, setItem] = useState<CourseItem | null | undefined>(undefined);

  useEffect(() => {
    const source = DEMO ? Promise.resolve(demoCourse(Number(courseId))) : loadCachedCourse(Number(courseId));
    source.then((c) => setItem(findItem(c, Number(cmid)) ?? null));
  }, [courseId, cmid]);

  return (
    <SubScreen kicker={course} title={item?.name ?? ''} meta={item ? strings.course.files(item.files.length) : undefined}>
      {item === null ? (
        <StateMessage scene="folder" title={strings.course.notFound.title} body={strings.course.notFound.body} />
      ) : (
        <View style={styles.list}>
          {item?.files.map((f) => (
            <FileRow key={f.url} file={f} />
          ))}
        </View>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.sm } });
