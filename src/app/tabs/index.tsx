import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Tabs } from 'expo-router';
import { AI_MODELS, AIModel } from '@/constants/Model';
import { useChat } from '@/hooks/UseChat';

export default function MainChatScreen() {
  const [selectedModel, setSelectedModel] = useState<AIModel>(AI_MODELS[0]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const {
    messages,
    isLoading,
    error,
    sendMessage,
    startNewChat,
    clearError,
  } = useChat({
    provider: selectedModel.provider,
    model: selectedModel.id,
    systemPrompt: 'Kamu adalah asisten AI yang membantu, jelas, dan ringkas.',
  });

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    await sendMessage(trimmed);
  };

  const handleSelectModel = (model: AIModel) => {
    setSelectedModel(model);
    setModalVisible(false);
    clearError();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Header kustom dengan pemilih model & tombol Chat Baru */}
      <Tabs.Screen
        options={{
          headerTitle: () => (
            <TouchableOpacity
              style={styles.modelSelectorBtn}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.modelSelectorText}>{selectedModel.name}</Text>
              <Text style={styles.chevron}>▼</Text>
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              style={styles.newChatBtn}
              onPress={() => {
                startNewChat();
                setInput('');
              }}
            >
              <Text style={styles.newChatText}>+ Baru</Text>
            </TouchableOpacity>
          ),
        }}
      />

      {/* Daftar Pesan */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          messages.length === 0 ? styles.emptyContainer : styles.chatList
        }
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        ListEmptyComponent={
          <View style={styles.welcomeBox}>
            <Text style={styles.welcomeTitle}>Mulai Percakapan Baru</Text>
            <Text style={styles.welcomeSub}>
              Model aktif: {selectedModel.name} ({selectedModel.provider.toUpperCase()})
            </Text>
          </View>
        }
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

      {/* Banner Error (misal: API Key belum diatur) */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Kotak Input Pesan */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={`Tanya ${selectedModel.name}...`}
          placeholderTextColor="#9CA3AF"
          multiline
        />
        <TouchableOpacity
          style={[
            styles.sendBtn,
            (!input.trim() || isLoading) && styles.sendBtnDisabled,
          ]}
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

      {/* Modal Pemilih Model AI */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pilih Model AI</Text>

            {AI_MODELS.map((item) => {
              const isSelected = item.id === selectedModel.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.modelOption,
                    isSelected && styles.modelOptionSelected,
                  ]}
                  onPress={() => handleSelectModel(item)}
                >
                  <View>
                    <Text
                      style={[
                        styles.modelOptionName,
                        isSelected && styles.modelOptionNameSelected,
                      ]}
                    >
                      {item.name}
                    </Text>
                    <Text style={styles.modelOptionProvider}>
                      {item.provider.toUpperCase()}
                    </Text>
                  </View>
                  {isSelected && <Text style={styles.checkMark}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  modelSelectorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
  },
  modelSelectorText: { fontSize: 14, fontWeight: '600', color: '#111827' },
  chevron: { fontSize: 10, color: '#6B7280' },
  newChatBtn: {
    marginRight: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#111827',
  },
  newChatText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  welcomeBox: { alignItems: 'center' },
  welcomeTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 6 },
  welcomeSub: { fontSize: 13, color: '#6B7280' },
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  modelOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
  },
  modelOptionSelected: { backgroundColor: '#F3F4F6' },
  modelOptionName: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  modelOptionNameSelected: { color: '#111827' },
  modelOptionProvider: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  checkMark: { fontSize: 16, fontWeight: '700', color: '#111827' },
});
