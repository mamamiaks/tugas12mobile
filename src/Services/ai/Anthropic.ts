import { Message } from '@/Types/Chat';

export async function callAnthropic(
  apiKey: string,
  model: string,
  messages: Message[]
): Promise<string> {
  const systemMessage = messages.find((m) => m.role === 'system')?.content;

  const chatMessages = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

  const response = await fetch('https://anthropic.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      ...(systemMessage ? { system: systemMessage } : {}),
      messages: chatMessages,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Gagal mengambil respons dari Anthropic.');
  }

  return data.content?.[0]?.text || '';
}
