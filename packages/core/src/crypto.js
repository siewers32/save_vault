
const { webcrypto } = require('crypto');

async function encryptData(data, masterPassword) {
    try {
        const encoder = new TextEncoder();
        const salt = webcrypto.getRandomValues(new Uint8Array(16));
        const passwordBuffer = encoder.encode(masterPassword);
        const baseKey = await webcrypto.subtle.importKey('raw', passwordBuffer, 'PBKDF2', false, ['deriveKey']);
        
        const cryptoKey = await webcrypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' },
            baseKey,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt']
        );
        
        const iv = webcrypto.getRandomValues(new Uint8Array(12));
        const encryptedBuffer = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, cryptoKey, encoder.encode(data));
        
        const resultBuffer = new Uint8Array(salt.length + iv.length + encryptedBuffer.byteLength);
        resultBuffer.set(salt, 0);
        resultBuffer.set(iv, salt.length);
        resultBuffer.set(new Uint8Array(encryptedBuffer), salt.length + iv.length);
        
        return btoa(String.fromCharCode(...resultBuffer));
    } catch (error) {
        console.error('Encryptie mislukt:', error);
        return 'Fout tijdens versleuteling';
    }
}

// === HIER BEGINT DE NIEUWE DECRYPTIE FUNCTIE ===
async function decryptData(encryptedBase64, masterPassword) {
    try {
        const decoder = new TextDecoder();
        
        // 1. Zet de Base64 string weer om naar een binaire buffer
        const binaryString = atob(encryptedBase64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        
        // 2. Snijd de Salt (16 bytes) and IV (12 bytes) los van de data
        const salt = bytes.slice(0, 16);
        const iv = bytes.slice(16, 28);
        const encryptedData = bytes.slice(28);
        
        // 3. Genereer exact dezelfde sleutel opnieuw met het ingevoerde Master Password en de Salt
        const passwordBuffer = encoder = new TextEncoder().encode(masterPassword);
        const baseKey = await webcrypto.subtle.importKey('raw', passwordBuffer, 'PBKDF2', false, ['deriveKey']);
        
        const cryptoKey = await webcrypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' },
            baseKey,
            { name: 'AES-GCM', length: 256 },
            false,
            ['decrypt']
        );
        
        // 4. Ontsleutel de data
        const decryptedBuffer = await webcrypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv },
            cryptoKey,
            encryptedData
        );
        
        // 5. Geef de leesbare tekst terug
        return decoder.decode(decryptedBuffer);
        
    } catch (error) {
        console.error('Decryptie mislukt:', error);
        return '❌ Onjuist Master Password of beschadigde data!';
    }
}

// Exporteer beide functies
module.exports = { encryptData, decryptData };