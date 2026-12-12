import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { appDir, saved } from './helpers';

it('import link brings website progress into the app', async () => {
  const code = 'AWASI1.' + Buffer.from(JSON.stringify({ v: 2, name: 'Sara', done: { 'EYE-1': 1, 'EYE-2': 1 } })).toString('base64url');
  await renderRouter(appDir, { initialUrl: `/import?code=${code}` });
  expect(await screen.findByText('لقينا تقدّماً محفوظاً')).toBeTruthy();
  fireEvent.press(screen.getByText('انقل التقدّم للتطبيق'));
  expect(await screen.findByText('تمّ نقل تقدّمك ✓')).toBeTruthy();
  expect(await saved()).toMatchObject({ name: 'Sara', done: { 'EYE-1': 1, 'EYE-2': 1 } });
});
