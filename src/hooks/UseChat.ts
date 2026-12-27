import { useState, useEffect, useCallback } from 'react';
import { AIProvider, Message } from '@/Types/Chat';
import {
  createThread,
  getMessagesByThread,
  saveMessage,
} from '@/Db/DataBase';
import { generateAIResponse } from '@/Services/ai/aiClient';

interface UseChatOptions {
  initialThreadId?: string;
  provider: AIProvider;
  model: string;
  systemPrompt?: string;
}

export function useChat({
  initialThreadId,
  provider,
  model,
  systemPrompt,
}: UseChatOptions) {
  const [threadId, setThreadId] = useState<string>(
    () => initialThreadId || `thread_${Date.now()}`
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Muat riwayat pesan dari SQLite jika membuka thread yang sudah ada
  useEffect(() => {
    if (initialThreadId) {
      setThreadId(initialThreadId);
      const savedMessages = getMessagesByThread(initialThreadId);
      setMessages(savedMessages);
    } else {
      setThreadId(`thread_${Date.now()}`);
      setMessages([]);
    }
    setError(null);
  }, [initialThreadId]);

  // Fungsi memulai sesi chat baru
  const startNewChat = useCallback(() => {
    setThreadId(`thread_${Date.now()}`);
    setMessages([]);
    setError(null);
  }, []);

  // Fungsi utama mengirim pesan ke AI
  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setIsLoading(true);
      setError(null);

      const now = Date.now();
      const isFirstMessage = messages.length === 0;

      try {
        // 1. Buat record thread di SQLite jika ini pesan pertama
        if (isFirstMessage) {
          createThread({
            id: threadId,
            title: trimmed.slice(0, 45),
            updatedAt: now,
          });

          // Simpan system prompt ke SQLite jika diatur
          if (systemPrompt?.trim()) {
            const sysMsg: Message = {
              id: `msg_${now}_s`,
              threadId,
              role: 'system',
              content: systemPrompt.trim(),
              model,
              createdAt: now - 1,
            };
            saveMessage(sysMsg);
          }
        }

        // 2. Buat & simpan pesan user ke SQLite + tampilkan langsung di UI
        const userMessage: Message = {
          id: `msg_${now}_u`,
          threadId,
          role: 'user',
          content: trimmed,
          model,
          createdAt: now,
        };

        saveMessage(userMessage);
        setMessages((prev) => [...prev, userMessage]);

        // 3. Ambil seluruh riwayat terbaru dari SQLite (termasuk system prompt)
        const fullHistory = getMessagesByThread(threadId);

        // 4. Panggil API AI (OpenAI / Anthropic / Google)
        const aiText = await generateAIResponse({
          provider,
          model,
          messages: fullHistory,
        });

        // 5. Simpan balasan AI ke SQLite & perbarui UI
        const assistantMessage: Message = {
          id: `msg_${Date.now()}_a`,
          threadId,
          role: 'assistant',
          content: aiText,
          model,
          createdAt: Date.now(),
        };

        saveMessage(assistantMessage);
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (err: any) {
        setError(err?.message || 'Terjadi kesalahan saat menghubungi AI.');
      } finally {
        setIsLoading(false);
      }
    },
    [threadId, messages.length, isLoading, provider, model, systemPrompt]
  );

  // Filter pesan 'system' agar tidak ikut dirender sebagai bubble chat di layar
  const visibleMessages = messages.filter((m) => m.role !== 'system');

  return {
    threadId,
    messages: visibleMessages,
    isLoading,
    error,
    sendMessage,
    startNewChat,
    clearError: () => setError(null),
  };
}
