import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AIProvider } from '@/Types/Chat';
import { deleteApiKey, getApiKey, saveApiKey } from '@/Services/KeyStorage';

interface ProviderConfig {
  id: AIProvider;
  label: string;
  placeholder: string;
}

const PROVIDERS: ProviderConfig[] = [
  { id: 'openai', label: 'OpenAI', placeholder: 'sk-proj-...' },
  { id: 'anthropic', label: 'Anthropic (Claude)', placeholder: 'sk-ant-...' },
  { id: 'google', label: 'Google Gemini', placeholder: 'AIzaSy...' },
];

export default function SettingsScreen() {
  const [keys, setKeys] = useState<Record<AIProvider, string>>({
    openai: '',
    anthropic: '',
    google: '',
  });
  const [savedStatus, setSavedStatus] = useState<Record<AIProvider, boolean>>({
    openai: false,
    anthropic: false,
    google: false,
  });
  const [visible, setVisible] = useState<Record<AIProvider, boolean>>({
    openai: false,
    anthropic: false,
    google: false,
  });

  // Muat status dan nilai API key yang tersimpan di SecureStore saat layar dibuka
  useEffect(() => {
    async function loadExistingKeys() {
      const loadedKeys = { openai: '', anthropic: '', google: '' };
      const status = { openai: false, anthropic: false, google: false };

      for (const p of PROVIDERS) {
        const stored = await getApiKey(p.id);
        if (stored) {
          loadedKeys[p.id] = stored;
          status[p.id] = true;
        }
      }

      setKeys(loadedKeys);
      setSavedStatus(status);
    }

    loadExistingKeys();
  }, []);

  const handleSave = async (provider: AIProvider, label: string) => {
    const trimmed = keys[provider].trim();
    if (!trimmed) {
      Alert.alert('Input Kosong', `Masukkan API Key ${label} terlebih dahulu.`);
      return;
    }

    await saveApiKey(provider, trimmed);
    setSavedStatus((prev) => ({ ...prev, [provider]: true }));
    Alert.alert('Tersimpan', `API Key ${label} berhasil disimpan dengan aman.`);
  };

  const handleDelete = (provider: AIProvider, label: string) => {
    Alert.alert(
      'Hapus API Key',
      `Yakin ingin menghapus API Key ${label} dari perangkat ini?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            await deleteApiKey(provider);
            setKeys((prev) => ({ ...prev, [provider]: '' }));
            setSavedStatus((prev) => ({ ...prev, [provider]: false }));
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Pengaturan API Key (BYOK)</Text>
        <Text style={styles.subHeader}>
          Kunci disimpan secara terenkripsi di perangkat menggunakan Expo SecureStore.
        </Text>

        {PROVIDERS.map((item) => {
          const isSaved = savedStatus[item.id];
          const isShown = visible[item.id];

          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.providerTitle}>{item.label}</Text>
                <View
                  style={[
                    styles.badge,
                    isSaved ? styles.badgeActive : styles.badgeInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      isSaved ? styles.badgeTextActive : styles.badgeTextInactive,
                    ]}
                  >
                    {isSaved ? 'Tersimpan' : 'Belum Diatur'}
                  </Text>
                </View>
              </View>

              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={keys[item.id]}
                  onChangeText={(text) =>
                    setKeys((prev) => ({ ...prev, [item.id]: text }))
                  }
                  placeholder={item.placeholder}
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!isShown}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.toggleBtn}
                  onPress={() =>
                    setVisible((prev) => ({
                      ...prev,
                      [item.id]: !prev[item.id],
                    }))
                  }
                >
                  <Text style={styles.toggleText}>
                    {isShown ? 'Sembunyi' : 'Lihat'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={() => handleSave(item.id, item.label)}
                >
                  <Text style={styles.saveBtnText}>Simpan</Text>
                </TouchableOpacity>

                {isSaved && (
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(item.id, item.label)}
                  >
                    <Text style={styles.deleteBtnText}>Hapus</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F9FAFB' },
  container: { padding: 16, paddingBottom: 40 },
  header: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 4 },
  subHeader: { fontSize: 13, color: '#6B7280', marginBottom: 20, lineHeight: 18 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  providerTitle: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeActive: { backgroundColor: '#DCFCE7' },
  badgeInactive: { backgroundColor: '#F3F4F6' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  badgeTextActive: { color: '#15803D' },
  badgeTextInactive: { color: '#6B7280' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    marginBottom: 12,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  toggleBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  toggleText: { fontSize: 13, fontWeight: '600', color: '#2563EB' },
  actionRow: { flexDirection: 'row', gap: 10 },
  saveBtn: {
    flex: 1,
    backgroundColor: '#111827',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  deleteBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
  },
  deleteBtnText: { color: '#DC2626', fontWeight: '600', fontSize: 14 },
});
