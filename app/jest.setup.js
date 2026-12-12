jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
// Tests run offline: the curriculum refresh fails and the bundled copy is used.
global.fetch = jest.fn(() => Promise.reject(new Error('offline in tests')));
