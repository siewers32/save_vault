// Functie die automatisch draait zodra de app opstart
async function init() {
    const outputDiv = document.getElementById('output');
    
    // Probeer een bestaande kluis te laden
    const response = await window.api.loadVault();
    
    if (response.success && response.data) {
        outputDiv.innerText = response.data; // Toon de versleutelde string direct
    } else {
        outputDiv.innerText = "Nog geen data in de kluis. Voer hierboven data in om te starten.";
    }
}


// Knop: Kluis Versleutelen & Opslaan
document.getElementById('encrypt-btn').addEventListener('click', async () => {
    const masterPassword = document.getElementById('master-password').value;
    const secretData = document.getElementById('secret-data').value;
    const outputDiv = document.getElementById('output');

    if (!masterPassword || !secretData) {
        outputDiv.innerText = "⚠️ Vul a.u.b. beide velden in!";
        return;
    }

    outputDiv.innerText = "Bezig met versleutelen...";

    // 1. Versleutel de data
    const encryptedResult = await window.api.encrypt(secretData, masterPassword);

    // 2. Sla de versleutelde data op op de harde schijf
    const saveResponse = await window.api.saveVault(encryptedResult);

    if (saveResponse.success) {
        outputDiv.innerText = encryptedResult;
        alert("🔒 Kluis succesvol versleuteld en lokaal opgeslagen!");
    } else {
        outputDiv.innerText = "❌ Opslaan mislukt: " + saveResponse.error;
    }
});

// Knop: Kluis Ontgrendelen
document.getElementById('decrypt-btn').addEventListener('click', async () => {
    const masterPassword = document.getElementById('master-password').value;
    const outputDiv = document.getElementById('output');
    const encryptedData = outputDiv.innerText;

    if (!masterPassword) {
        outputDiv.innerText = "⚠️ Vul je Master Password in om te ontgrendelen!";
        return;
    }

    outputDiv.innerText = "Bezig met ontgrendelen...";

    const decryptedResult = await window.api.decrypt(encryptedData, masterPassword);
    outputDiv.innerText = decryptedResult;
});

// Start de init-functie op
init();
