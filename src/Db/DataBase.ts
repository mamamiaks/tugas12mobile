import * as SQLite from 'expo-sqlite';
import { Message, Thread } from '@/Types/Chat';

const db = SQLite.openDatabaseSync('ai_client.db');

export function initDatabase(): void {
  db.execSync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      threadId TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      model TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (threadId) REFERENCES threads(id) ON DELETE CASCADE
    );
  `);
}

initDatabase();

// --- Manajemen Thread ---
export function createThread(thread: Thread): void {
  db.runSync(
    'INSERT INTO threads (id, title, updatedAt) VALUES (?, ?, ?)',
    [thread.id, thread.title, thread.updatedAt]
  );
}

export function getAllThreads(): Thread[] {
  return db.getAllSync<Thread>(
    'SELECT * FROM threads ORDER BY updatedAt DESC'
  );
}

export function deleteThread(threadId: string): void {
  db.runSync('DELETE FROM threads WHERE id = ?', [threadId]);
}

// --- Manajemen Pesan ---
export function saveMessage(msg: Message): void {
  db.runSync(
    'INSERT INTO messages (id, threadId, role, content, model, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [msg.id, msg.threadId, msg.role, msg.content, msg.model, msg.createdAt]
  );
  // Otomatis perbarui waktu terakhir aktif pada thread
  db.runSync(
    'UPDATE threads SET updatedAt = ? WHERE id = ?',
    [msg.createdAt, msg.threadId]
  );
}

export function getMessagesByThread(threadId: string): Message[] {
  return db.getAllSync<Message>(
    'SELECT * FROM messages WHERE threadId = ? ORDER BY createdAt ASC',
    [threadId]
  );
}
