import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { appDir, saved } from './helpers';

it('mark-all-taught in a subject ticks only taught lessons', async () => {
  await renderRouter(appDir, { initialUrl: '/subject/eye' });
  fireEvent.press(await screen.findByText('علّم كل ما تمّ تدريسه (5)'));
  await waitFor(async () => expect(Object.keys((await saved()).done).sort()).toEqual(['EYE-1', 'EYE-2', 'EYE-3', 'EYE-4', 'EYE-5']));
});
