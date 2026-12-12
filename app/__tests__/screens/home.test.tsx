import { renderRouter, screen } from 'expo-router/testing-library';
import { bundled } from '../../src/data/curriculum';
import { appDir } from './helpers';

it('home shows batch and personal progress', async () => {
  await renderRouter(appDir, { initialUrl: '/' });
  expect(await screen.findByText('تقدّم الدفعة')).toBeTruthy();
  expect(screen.getByText('أنجزت 0 من 207 درساً')).toBeTruthy();
  // The taught count follows index.html, which changes as lessons are given.
  expect(screen.getByText(`${bundled.totals.taught} من 207 موضوعاً تمّ تدريسها`)).toBeTruthy();
});
