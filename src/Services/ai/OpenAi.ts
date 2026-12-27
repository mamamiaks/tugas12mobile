import { Message } from '@/Types/Chat';

export async function callOpenAI(
  apiKey: string,
  model: string,
  messages: Message[]
): Promise<string> {
  const response = await fetch('https://openai.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Gagal mengambil respons dari OpenAI.');
  }

  return data.choices?.[0]?.message?.content || '';
}
