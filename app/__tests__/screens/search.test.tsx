import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { appDir } from './helpers';

it('subjects list filters by search', async () => {
  await renderRouter(appDir, { initialUrl: '/subjects' });
  fireEvent.changeText(await screen.findByPlaceholderText(/ابحث عن مادة/), 'Malaria');
  await waitFor(() => expect(screen.queryByText('العيون')).toBeNull());
  expect(screen.getByText('الباثولوجي')).toBeTruthy();
});
