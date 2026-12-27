import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { AI_MODELS } from '@/constants/Model';
import { useChat } from '@/hooks/UseChat';

export default function ThreadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0]);
  const [input, setInput] = useState('');

  const { messages, isLoading, error, sendMessage } = useChat({
    initialThreadId: id,
    provider: selectedModel.provider,
    model: selectedModel.id,
  });

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput('');
    await sendMessage(text);
  };

  // Ganti model secara siklikal untuk melanjutkan chat dengan provider/model lain
  const cycleModel = () => {
    const nextIndex = (AI_MODELS.findIndex((m) => m.id === selectedModel.id) + 1) % AI_MODELS.length;
    setSelectedModel(AI_MODELS[nextIndex]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <Stack.Screen
        options={{
          title: 'Detail Chat',
          headerRight: () => (
            <TouchableOpacity onPress={cycleModel} style={styles.modelChip}>
              <Text style={styles.modelChipText}>{selectedModel.name}</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.chatList}
        renderItem={({ item }) => {
          const isUser = item.role === 'user';
          return (
            <View
              style={[
                styles.bubble,
                isUser ? styles.userBubble : styles.aiBubble,
              ]}
            >
              {!isUser && <Text style={styles.modelTag}>{item.model}</Text>}
              <Text style={isUser ? styles.userText : styles.aiText}>
                {item.content}
              </Text>
            </View>
          );
        }}
      />

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Lanjutkan percakapan..."
          placeholderTextColor="#9CA3AF"
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || isLoading) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!input.trim() || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.sendBtnText}>Kirim</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  modelChip: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  modelChipText: { fontSize: 12, fontWeight: '600', color: '#4338CA' },
  chatList: { padding: 16, paddingBottom: 24 },
  bubble: {
    maxWidth: '82%',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#111827',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderBottomLeftRadius: 4,
  },
  modelTag: { fontSize: 10, fontWeight: '600', color: '#6B7280', marginBottom: 4 },
  userText: { color: '#FFFFFF', fontSize: 14, lineHeight: 20 },
  aiText: { color: '#1F2937', fontSize: 14, lineHeight: 20 },
  errorBox: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: { color: '#DC2626', fontSize: 12 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  sendBtn: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
