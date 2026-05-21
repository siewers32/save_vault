const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { ipcMain } = require('electron');

function createMainWindow() {
  // Maak een nieuw browservenster aan
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'), 
      nodeIntegration: false,      // Dit houden we lekker op false voor de veiligheid van de UI
      contextIsolation: true,     // Dit blijft true zodat window.api de enige brug is
      sandbox: false,             // <--- DIT IS DE KEY: hiermee mag preload.js wél require('path') doen
    },
  });

  // Laad de HTML-pagina in het venster
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  // Open de Developer Tools om fouten te kunnen zien
  mainWindow.webContents.openDevTools();
}

// Start het venster zodra Electron er klaar voor is
app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

// Sluit de app netjes af als alle vensters dicht zijn (behalve op Mac)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Bepaal het pad naar vault.json in de app-data map van de gebruiker
const getVaultPath = () => path.join(app.getPath('userData'), 'vault.json');

// Luister naar het bericht om de kluis op te slaan
ipcMain.handle('save-vault', async (event, encryptedData) => {
    try {
        const vaultPath = getVaultPath();
        // Schrijf de versleutelde tekst puur als tekst weg
        fs.writeFileSync(vaultPath, encryptedData, 'utf-8');
        return { success: true, path: vaultPath };
    } catch (error) {
        console.error('Opslaan mislukt:', error);
        return { success: false, error: error.message };
    }
});

// Luister naar het bericht om de kluis te laden
ipcMain.handle('load-vault', async () => {
    try {
        const vaultPath = getVaultPath();
        if (fs.existsSync(vaultPath)) {
            const encryptedData = fs.readFileSync(vaultPath, 'utf-8');
            return { success: true, data: encryptedData };
        }
        return { success: true, data: null }; // Nog geen kluis aanwezig
    } catch (error) {
        console.error('Laden mislukt:', error);
        return { success: false, error: error.message };
    }
});