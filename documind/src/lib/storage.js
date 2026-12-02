const DATABASE_NAME = 'documind-library'
const DOCUMENTS_STORE_NAME = 'documents'
const TRANSACTIONS_STORE_NAME = 'transactions'
const USERS_STORE_NAME = 'users'
const DATABASE_VERSION = 3

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }

    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(DOCUMENTS_STORE_NAME)) {
        database.createObjectStore(DOCUMENTS_STORE_NAME, { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains(TRANSACTIONS_STORE_NAME)) {
        database.createObjectStore(TRANSACTIONS_STORE_NAME, { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains(USERS_STORE_NAME)) {
        const users = database.createObjectStore(USERS_STORE_NAME, { keyPath: 'id' })
        users.createIndex('email', 'email', { unique: true })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open document storage.'))
  })
}

async function performStore(storeName, mode, callback) {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode)
    const store = transaction.objectStore(storeName)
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

export async function getDocuments(userId) {
  if (!userId) return []
  const documents = await performStore(DOCUMENTS_STORE_NAME, 'readonly', (store) => store.getAll())
  return documents.filter((document) => document.userId === userId)
}

export function saveDocument(document, userId) {
  if (!userId) return Promise.reject(new Error('A signed-in local account is required to save documents.'))
  return performStore(DOCUMENTS_STORE_NAME, 'readwrite', (store) => store.put({ ...document, userId }))
}

export async function removeDocument(id, userId) {
  if (!userId) throw new Error('A signed-in local account is required to delete documents.')
  const document = await performStore(DOCUMENTS_STORE_NAME, 'readonly', (store) => store.get(id))
  if (!document || document.userId !== userId) throw new Error('This document does not belong to the signed-in account.')
  return performStore(DOCUMENTS_STORE_NAME, 'readwrite', (store) => store.delete(id))
}

export async function getTransactions(userId) {
  if (!userId) return []
  const transactions = await performStore(TRANSACTIONS_STORE_NAME, 'readonly', (store) => store.getAll())
  return transactions.filter((transaction) => transaction.userId === userId)
}

export function saveTransaction(transaction) {
  if (!transaction.userId) return Promise.reject(new Error('A signed-in local account is required to save transactions.'))
  return performStore(TRANSACTIONS_STORE_NAME, 'readwrite', (store) => store.put(transaction))
}

export function getUserByEmail(email) {
  return performStore(USERS_STORE_NAME, 'readonly', (store) => store.index('email').get(email))
}

export function saveUser(user) {
  return performStore(USERS_STORE_NAME, 'readwrite', (store) => store.put(user))
}

export async function claimLegacyData(userId) {
  if (!userId) throw new Error('A signed-in local account is required to claim existing data.')
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([DOCUMENTS_STORE_NAME, TRANSACTIONS_STORE_NAME], 'readwrite')
    const storeNames = [DOCUMENTS_STORE_NAME, TRANSACTIONS_STORE_NAME]

    for (const storeName of storeNames) {
      const store = transaction.objectStore(storeName)
      const request = store.getAll()
      request.onsuccess = () => {
        for (const record of request.result) {
          if (!record.userId) store.put({ ...record, userId })
        }
      }
    }

    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error || new Error('Could not assign existing local data to the first account.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error || new Error('Assigning existing local data was cancelled.'))
    }
  })
}
