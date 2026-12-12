import AsyncStorage from '@react-native-async-storage/async-storage';
import path from 'node:path';

// expo-router keeps the last URL in module state, so each screen test lives in
// its own file (Jest gives every file a fresh module registry).
export const appDir = path.join(__dirname, '../../src/app');
export const saved = async () => JSON.parse((await AsyncStorage.getItem('awasi99-my-progress-v2'))!);
jest.setTimeout(30000);
