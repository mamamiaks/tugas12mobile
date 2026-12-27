import * as SecureStore from 'expo-secure-store';
import { AIProvider } from '@/Types/Chat';

export async function saveApiKey(provider: AIProvider, key: string): Promise<void> {
  await SecureStore.setItemAsync(`api_key_${provider}`, key.trim());
}

export async function getApiKey(provider: AIProvider): Promise<string | null> {
  return await SecureStore.getItemAsync(`api_key_${provider}`);
}

export async function deleteApiKey(provider: AIProvider): Promise<void> {
  await SecureStore.deleteItemAsync(`api_key_${provider}`);
}
