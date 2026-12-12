import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { appDir } from './helpers';

it('my progress tab switches to night mode and remembers it', async () => {
  await renderRouter(appDir, { initialUrl: '/me' });
  fireEvent.press(await screen.findByText('ليلي'));
  await waitFor(async () => expect(await AsyncStorage.getItem('awasi-theme-pref')).toBe('dark'));
});
