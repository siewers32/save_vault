const { contextBridge, ipcRenderer } = require('electron');
const path = require('path');


const corePath = path.join(__dirname, '..', 'core', 'src', 'index.js');
// Importeer nu ook decryptData uit de core index
const { encryptData, decryptData } = require(corePath);

contextBridge.exposeInMainWorld('api', {
    encrypt: async (data, key) => await encryptData(data, key),
    decrypt: async (encryptedData, key) => await decryptData(encryptedData, key),
    
    // NIEUW: Geef de opslag- en laadberichten door aan het hoofdfunctie-proces
    saveVault: async (encryptedData) => await ipcRenderer.invoke('save-vault', encryptedData),
    loadVault: async () => await ipcRenderer.invoke('load-vault')
});
