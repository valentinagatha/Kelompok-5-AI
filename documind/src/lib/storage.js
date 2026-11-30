const DATABASE_NAME = 'documind-library'
const STORE_NAME = 'documents'
const DATABASE_VERSION = 1

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }

    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open document storage.'))
  })
}

async function performStore(mode, callback) {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode)
    const store = transaction.objectStore(STORE_NAME)
    let result

    try {
      result = callback(store)
    } catch (error) {
      database.close()
      reject(error)
      return
    }

    transaction.oncomplete = () => {
      database.close()
      resolve(result && result.result)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error || new Error('Document storage request failed.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error || new Error('Document storage request was cancelled.'))
    }
  })
}

export function getDocuments() {
  return performStore('readonly', (store) => store.getAll())
}

export function saveDocument(document) {
  return performStore('readwrite', (store) => store.put(document))
}

export function removeDocument(id) {
  return performStore('readwrite', (store) => store.delete(id))
}
