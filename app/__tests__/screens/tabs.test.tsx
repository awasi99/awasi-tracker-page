import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { appDir } from './helpers';

// Pressing the bottom tabs closed the app on phones (the bar called a
// navigator method that this router version no longer passes).
it('the bottom tabs switch screens', async () => {
  await renderRouter(appDir, { initialUrl: '/' });
  expect(await screen.findByText('تقدّم الدفعة')).toBeTruthy();
  await act(async () => fireEvent.press(screen.getByRole('tab', { name: 'المواد' })));
  expect(await screen.findByText('المواد الدراسية')).toBeTruthy();
  expect(screen).toHavePathname('/subjects');
  await act(async () => fireEvent.press(screen.getByRole('tab', { name: 'تقدّمي' })));
  expect(screen).toHavePathname('/me');
  await act(async () => fireEvent.press(screen.getByRole('tab', { name: 'الرئيسية' })));
  expect(screen).toHavePathname('/');
});
