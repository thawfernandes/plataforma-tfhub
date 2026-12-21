/**
 * mediaStore.js
 * Armazenamento local em IndexedDB para arquivos PNG, JPG, WEBP e vídeos MP4/WEBM
 * enviados pelo Painel Administrativo, evitando o limite de ~5 MB do localStorage.
 */

const DB_NAME = 'tfhub_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'files';
const IDB_PREFIX = 'idb://';

const urlCache = new Map();

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível neste navegador.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function isIdbRef(src) {
  return typeof src === 'string' && src.startsWith(IDB_PREFIX);
}

/**
 * Converte imagem em Data URL comprimida como fallback caso IndexedDB falhe.
 */
function imageFileToDataUrl(file, maxWidth = 1400, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Salva um File/Blob no IndexedDB e retorna a referência `idb://...`.
 */
export async function saveMediaFile(file) {
  const id = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ref = `${IDB_PREFIX}${id}`;

  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({
        id,
        name: file.name,
        type: file.type,
        size: file.size,
        blob: file,
        createdAt: new Date().toISOString()
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    const objectUrl = URL.createObjectURL(file);
    urlCache.set(ref, objectUrl);

    return {
      ref,
      name: file.name,
      type: file.type,
      size: file.size,
      previewUrl: objectUrl
    };
  } catch (err) {
    if (file.type?.startsWith('image/')) {
      const dataUrl = await imageFileToDataUrl(file);
      return {
        ref: dataUrl,
        name: file.name,
        type: file.type,
        size: file.size,
        previewUrl: dataUrl
      };
    }
    throw err;
  }
}

/**
 * Resolve uma referência `idb://...` para um Blob URL reproduzível em <img> ou <video>.
 * URLs normais (`https://`, `data:`, `/...`) são retornadas diretamente.
 */
export async function resolveMediaUrl(src) {
  if (!src || typeof src !== 'string') return '';
  if (!isIdbRef(src)) return src;
  if (urlCache.has(src)) return urlCache.get(src);

  const id = src.slice(IDB_PREFIX.length);
  try {
    const db = await openDb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });

    if (!record?.blob) return '';
    const objectUrl = URL.createObjectURL(record.blob);
    urlCache.set(src, objectUrl);
    return objectUrl;
  } catch {
    return '';
  }
}

/**
 * Remove um arquivo salvo no IndexedDB.
 */
export async function deleteMediaFile(src) {
  if (!isIdbRef(src)) return;
  const cached = urlCache.get(src);
  if (cached) {
    URL.revokeObjectURL(cached);
    urlCache.delete(src);
  }

  const id = src.slice(IDB_PREFIX.length);
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // silencioso
  }
}

/**
 * Formata tamanho de arquivo de forma legível.
 */
export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
