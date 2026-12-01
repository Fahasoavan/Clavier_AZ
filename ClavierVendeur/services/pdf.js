import { Share } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { formaterPrix } from './format';

export const genererFacturePDF = async (produit, nomClient) => {
  try {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            line-height: 1.6;
            color: #333;
          }
          .header { 
            text-align: center; 
            border-bottom: 3px solid #28a745; 
            padding-bottom: 20px; 
            margin-bottom: 30px;
          }
          .header h1 {
            color: #28a745;
            font-size: 28px;
            margin: 0;
            text-transform: uppercase;
            letter-spacing: 2px;
          }
          .date {
            font-size: 14px;
            color: #666;
            margin-top: 10px;
          }
          .client-info { 
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0; 
            border-left: 4px solid #007bff;
          }
          .client-info h3 {
            margin: 0;
            color: #007bff;
            font-size: 18px;
          }
          .product-details { 
            margin: 20px 0; 
            border: 2px solid #ddd; 
            border-radius: 10px;
            padding: 20px; 
            background-color: #fff;
          }
          .product-details h3 {
            color: #28a745;
            font-size: 20px;
            margin: 0 0 15px 0;
            padding-bottom: 10px;
            border-bottom: 1px solid #eee;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin: 8px 0;
            padding: 5px 0;
          }
          .detail-label {
            font-weight: bold;
            color: #555;
          }
          .detail-value {
            color: #333;
          }
          .total { 
            background-color: #28a745;
            color: white;
            padding: 15px;
            border-radius: 8px;
            font-weight: bold; 
            font-size: 20px; 
            text-align: center; 
            margin: 30px 0;
          }
          .footer { 
            margin-top: 40px; 
            text-align: center; 
            color: #666; 
            border-top: 2px solid #eee;
            padding-top: 20px;
          }
          .footer h4 {
            color: #28a745;
            margin: 0 0 10px 0;
          }
          .payment-link {
            background-color: #007bff;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            text-decoration: none;
            display: inline-block;
            margin-top: 15px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>FACTURE</h1>
          <div class="date">Date: ${new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}</div>
        </div>
        
        <div class="client-info">
          <h3>Client: ${nomClient}</h3>
        </div>
        
        <div class="product-details">
          <h3>${produit.nom}</h3>
          
          <div class="detail-row">
            <span class="detail-label">Description:</span>
            <span class="detail-value">${produit.description}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">Prix unitaire:</span>
            <span class="detail-value">${formaterPrix(produit.prix)}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">Remise:</span>
            <span class="detail-value">${formaterPrix(produit.remise)}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">TVA:</span>
            <span class="detail-value">${formaterPrix(produit.tva)}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">Frais de livraison:</span>
            <span class="detail-value">${formaterPrix(produit.frais_livraison)}</span>
          </div>
          
          <div class="detail-row">
            <span class="detail-label">Délai de livraison:</span>
            <span class="detail-value">${produit.temps_livraison}</span>
          </div>
        </div>
        
        <div class="total">
          TOTAL: ${formaterPrix(produit.total || produit.prix)}
        </div>
        
        <div class="footer">
          <h4>Merci pour votre confiance !</h4>
          <p>Nous espérons vous revoir bientôt.</p>
          ${produit.lien_paiement ? 
            `<a href="${produit.lien_paiement}" class="payment-link">Effectuer le paiement</a>` 
            : ''
          }
        </div>
      </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({
      html: htmlContent,
      base64: false
    });

    return uri;
  } catch (error) {
    console.error('Erreur génération PDF:', error);
    throw error;
  }
};

export const partagerFacturePDF = async (pdfUri, nomClient, nomProduit) => {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    
    if (isAvailable) {
      await Sharing.shareAsync(pdfUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Facture - ${nomClient}`,
        UTI: 'com.adobe.pdf'
      });
      return true;
    } else {
      const message = `Facture pour ${nomClient}\nProduit: ${nomProduit}\nDate: ${new Date().toLocaleDateString('fr-FR')}`;
      
      const result = await Share.share({
        title: 'Partager la facture',
        message: message,
        url: pdfUri,
        type: 'application/pdf'
      });
      
      return result.action === Share.sharedAction;
    }
  } catch (error) {
    console.error('Erreur lors du partage:', error);
    throw error;
  }
};

export const envoyerViaWhatsApp = async (pdfUri, nomClient) => {
  try {
    const message = `Bonjour ${nomClient},\n\nVoici votre facture du ${new Date().toLocaleDateString('fr-FR')}.\n\nMerci pour votre confiance !`;
    
    console.log('PDF généré à:', pdfUri);
    
    await partagerFacturePDF(pdfUri, nomClient, '');
    
  } catch (error) {
    console.error('Erreur WhatsApp:', error);
    throw error;
  }
};

export const preparerEmail = async (pdfUri, nomClient) => {
  try {
    await partagerFacturePDF(pdfUri, nomClient, '');
    
  } catch (error) {
    console.error('Erreur email:', error);
    throw error;
  }
};

export const sauvegarderPDF = async (pdfUri, nomClient, nomProduit) => {
  try {
    const fileName = `Facture_${nomClient}_${nomProduit.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    const newUri = FileSystem.documentDirectory + fileName; // Assurez-vous que cela fonctionne avec Expo Go
    
    await FileSystem.moveAsync({
      from: pdfUri,
      to: newUri
    });
    
    console.log('PDF sauvegardé:', newUri);
    return newUri;
  } catch (error) {
    console.error('Erreur sauvegarde:', error);
    return pdfUri; 
  }
};
