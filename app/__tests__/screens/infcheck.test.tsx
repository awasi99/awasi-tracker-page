import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { appDir, saved } from './helpers';

it('loads progress saved in the website format and asks the hepatitis question', async () => {
  await AsyncStorage.setItem('awasi99-my-progress-v2', JSON.stringify({ v: 2, name: 'Omar', done: { 'INF-M4': 1 }, infCheck: { after: ['INF-M4'], before: ['INF-M5'] } }));
  await renderRouter(appDir, { initialUrl: '/' });
  expect(await screen.findByText('أهلاً Omar')).toBeTruthy();
  expect(screen.getByText('راجع علاماتك في الأمراض المعدية')).toBeTruthy();
  fireEvent.press(screen.getByText('علّمتها قبل 9 ديسمبر، صحّحها'));
  await waitFor(async () => {
    const s = await saved();
    expect(s.done).toEqual({ 'INF-M5': 1 });
    expect(s.infCheck).toBeUndefined();
  });
});
