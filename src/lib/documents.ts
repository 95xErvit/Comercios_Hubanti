/**
 * PDFs del pie de página (términos, tratamiento de datos…).
 * Mientras no exista el backend se guardan en IndexedDB del navegador: a diferencia de
 * localStorage, aguanta archivos de varios MB sin llenar el espacio del borrador.
 */

const DB_NAME = "hubanti-documentos";
const STORE = "pdf";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = action(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export const saveDocument = (id: string, file: Blob) => run("readwrite", (store) => store.put(file, id));

export const deleteDocument = (id: string) => run("readwrite", (store) => store.delete(id));

export const loadDocument = (id: string) => run<Blob | undefined>("readonly", (store) => store.get(id));

/** Abre el PDF en una pestaña nueva. Devuelve false si el archivo ya no está en este navegador. */
export async function openDocument(id: string): Promise<boolean> {
  // La pestaña se abre antes de leer el archivo para que el navegador no la bloquee.
  const tab = window.open("", "_blank");
  try {
    const file = await loadDocument(id);
    if (!file) {
      tab?.close();
      return false;
    }
    const url = URL.createObjectURL(new Blob([file], { type: "application/pdf" }));
    if (tab) tab.location.href = url;
    else window.location.href = url;
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return true;
  } catch {
    tab?.close();
    return false;
  }
}
