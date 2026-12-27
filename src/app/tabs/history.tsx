import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { deleteThread, getAllThreads } from '@/Db/DataBase';
import { Thread } from '@/Types/Chat';

export default function HistoryScreen() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const router = useRouter();

  const loadThreads = useCallback(() => {
    const data = getAllThreads();
    setThreads(data);
  }, []);

  // Refresh daftar setiap kali pengguna berpindah ke tab Riwayat
  useFocusEffect(
    useCallback(() => {
      loadThreads();
    }, [loadThreads])
  );

  const handleDelete = (thread: Thread) => {
    Alert.alert(
      'Hapus Percakapan',
      `Hapus "${thread.title}" secara permanen?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            deleteThread(thread.id);
            loadThreads();
          },
        },
      ]
    );
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Riwayat Percakapan</Text>

      <FlatList
        data={threads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={threads.length === 0 ? styles.emptyContainer : styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Belum ada riwayat percakapan tersimpan.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => router.push(`/chats/${item.id}`)}
          >
            <View style={styles.cardContent}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.date}>{formatDate(item.updatedAt)}</Text>
            </View>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item)}
            >
              <Text style={styles.deleteText}>Hapus</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', paddingHorizontal: 16, paddingTop: 16 },
  header: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 14 },
  list: { paddingBottom: 32 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 14, color: '#6B7280' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardContent: { flex: 1, marginRight: 12 },
  title: { fontSize: 15, fontWeight: '600', color: '#1F2937', marginBottom: 4 },
  date: { fontSize: 12, color: '#6B7280' },
  deleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
  },
  deleteText: { fontSize: 12, fontWeight: '600', color: '#DC2626' },
});
