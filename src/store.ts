import AsyncStorage from '@react-native-async-storage/async-storage';
import { createActivityStore } from './activities';

export const activityStore = createActivityStore(AsyncStorage);
