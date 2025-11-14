// Constantes globales pour la configuration
const SPREADSHEET_ID = '16ZdPlxRCaFgpFTl2sUPc6ax1NR_F-YjCXYP6NIAgGAo'; // Optionnel, mais bonne pratique
const SHEET_NAME = 'Résultats';
const LOCK_TIMEOUT = 30000; // 30 secondes

/**
 * Gère les requêtes POST envoyées à l'URL de l'application web.
 * C'est le point d'entrée principal pour enregistrer les données du quiz.
 * @param {Object} e - L'objet événement de la requête POST.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(LOCK_TIMEOUT);

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);

    // Si la feuille n'existe pas, on la crée avec les en-têtes
    if (!sheet) {
      const newSheet = ss.insertSheet(SHEET_NAME);
      const headers = [
        "Timestamp", "Nom", "Téléphone", "Langue", "Niveau Global",
        "Score Grammaire (%)", "Score Vocabulaire (%)", "Score Lecture (%)"
      ];
      newSheet.appendRow(headers);
      // Appliquer un style aux en-têtes
      newSheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f0f0f0");
    }
    
    // Récupérer les données du formulaire depuis l'objet événement 'e'
    const params = e.parameter;
    const newRow = [
      params.timestamp || new Date(),
      params.name,
      params.phone,
      params.selectedLanguage,
      params.overallLevel,
      params.grammarPercentage,
      params.vocabularyPercentage,
      params.readingPercentage
    ];

    // Ajouter la nouvelle ligne de données à la feuille
    sheet.appendRow(newRow);

    // Renvoyer une réponse JSON de succès
    // Note : avec mode: 'no-cors', le client ne lira pas cette réponse,
    // mais c'est une bonne pratique pour le débogage et d'autres types de clients.
    return ContentService
      .createTextOutput(JSON.stringify({ success: true, message: "Données enregistrées" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // En cas d'erreur, l'enregistrer dans les logs pour le débogage
    console.error('Erreur dans doPost:', error);
    
    // Renvoyer une réponse JSON d'erreur
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } finally {
    // Toujours libérer le verrou pour éviter les blocages
    lock.releaseLock();
  }
}
