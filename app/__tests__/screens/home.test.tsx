import { renderRouter, screen } from 'expo-router/testing-library';
import { appDir } from './helpers';

it('home shows batch and personal progress', async () => {
  await renderRouter(appDir, { initialUrl: '/' });
  expect(await screen.findByText('تقدّم الدفعة')).toBeTruthy();
  expect(screen.getByText('أنجزت 0 من 207 درساً')).toBeTruthy();
  expect(screen.getByText('41 من 207 موضوعاً تمّ تدريسها')).toBeTruthy();
});
