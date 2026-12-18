import { useLocalSearchParams } from 'expo-router';
import { MaterialScreen } from '../../components/MaterialScreen';

/** One course's updates, opened from the "Your courses" strip on home. */
export default function CourseUpdates() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MaterialScreen courseId={Number(id)} />;
}
