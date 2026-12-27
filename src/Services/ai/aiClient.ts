import { AIProvider, Message } from '@/Types/Chat';
import { getApiKey } from '@/Services/KeyStorage';
import { callOpenAI } from './OpenAi';
import { callAnthropic } from './Anthropic';
import { callGoogle } from './google';

interface GenerateParams {
  provider: AIProvider;
  model: string;
  messages: Message[];
}

export async function generateAIResponse({
  provider,
  model,
  messages,
}: GenerateParams): Promise<string> {
  const apiKey = await getApiKey(provider);

  if (!apiKey) {
    throw new Error(`API Key untuk ${provider.toUpperCase()} belum diatur di Pengaturan.`);
  }

  switch (provider) {
    case 'openai':
      return callOpenAI(apiKey, model, messages);
    case 'anthropic':
      return callAnthropic(apiKey, model, messages);
    case 'google':
      return callGoogle(apiKey, model, messages);
    default:
      throw new Error(`Provider tidak didukung: ${provider}`);
  }
}
