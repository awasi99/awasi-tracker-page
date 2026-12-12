import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { appDir, saved } from './helpers';

it('ticking a lesson is saved under the website key', async () => {
  await renderRouter(appDir, { initialUrl: '/subject/inf' });
  expect(await screen.findByText('الأمراض المعدية والمتوطنة')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('علّم 2. Acute viral hepatitis كمُنجز'));
  await waitFor(async () => expect((await saved()).done['INF-M2']).toBe(1));
  expect(screen.getByText('أنجزت 1 من 14 درساً')).toBeTruthy();
});
