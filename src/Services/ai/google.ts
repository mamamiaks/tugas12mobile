import { Message } from '@/Types/Chat';

export async function callGoogle(
  apiKey: string,
  model: string,
  messages: Message[]
): Promise<string> {
  const systemMessage = messages.find((m) => m.role === 'system')?.content;

  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...(systemMessage
        ? { systemInstruction: { parts: [{ text: systemMessage }] } }
        : {}),
      contents,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Gagal mengambil respons dari Google Gemini.');
  }

  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
