import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, render, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { CurriculumProvider, useCurriculum } from '../src/data/CurriculumProvider';

const html = readFileSync(join(__dirname, '../../index.html'), 'utf8');

function Probe() {
  const { sync, curriculum } = useCurriculum();
  return <Text>{`${sync} ${curriculum.totals.lessons}`}</Text>;
}

it('downloads the live page without cookies and keeps one download at a time', async () => {
  const fetchMock = jest.fn(async () => ({ ok: true, text: async () => html }));
  (global as any).fetch = fetchMock;
  const screen = await render(<CurriculumProvider><Probe /></CurriculumProvider>);
  await waitFor(() => expect(screen.getByText(/^ok /)).toBeTruthy());
  expect(fetchMock).toHaveBeenCalledTimes(1);
  // Asking Android for cookies starts the WebView cookie store, which closed the app.
  expect((fetchMock.mock.calls[0] as any[])[1]).toMatchObject({ credentials: 'omit' });
  await act(async () => {});
});
