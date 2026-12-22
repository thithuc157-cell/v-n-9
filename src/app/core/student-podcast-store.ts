import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

export interface StudentPodcastRecording {
  id: string;
  studentName: string;
  className: string;
  title: string;
  note: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  createdAt: string;
  sourceType: 'upload' | 'recorded';
  blob: Blob;
}

const DB_NAME = 'van9_ketnoi_podcasts_db';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';

@Injectable({ providedIn: 'root' })
export class StudentPodcastStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private dbPromise: Promise<IDBDatabase> | null = null;

  private openDb(): Promise<IDBDatabase> {
    if (!this.isBrowser || !('indexedDB' in window)) {
      return Promise.reject(new Error('Trình duyệt không hỗ trợ lưu trữ tệp âm thanh cục bộ.'));
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () =>
        reject(req.error ?? new Error('Không thể mở kho lưu trữ bài thu Podcast.'));
    });

    return this.dbPromise;
  }

  async listAll(): Promise<StudentPodcastRecording[]> {
    if (!this.isBrowser) return [];
    const db = await this.openDb();
    return new Promise<StudentPodcastRecording[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as StudentPodcastRecording[]) ?? [];
        items.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
        resolve(items);
      };
      req.onerror = () => reject(req.error ?? new Error('Không thể tải danh sách bài thu.'));
    });
  }

  async save(recording: StudentPodcastRecording): Promise<void> {
    if (!this.isBrowser) return;
    const db = await this.openDb();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(recording);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Không thể lưu bài thu Podcast.'));
    });
  }

  async remove(id: string): Promise<void> {
    if (!this.isBrowser) return;
    const db = await this.openDb();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Không thể xóa bài thu Podcast.'));
    });
  }
}
