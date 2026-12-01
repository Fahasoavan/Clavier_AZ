import React, { useState, useEffect } from "react";
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, View, Text, Pressable, TextInput, Alert } from "react-native";
import Display from "./components/Display";
import Workflow from "./components/Workflow";
import Keyboard from "./components/Keyboard";
import { login, getTypes, getProduitsByType } from "./services/api";
import { genererFacturePDF } from "./services/pdf";
import { formaterPrix } from "./services/format";
import useClavier from "./hooks/useClavier";


export default function App() {
  const { clavierTouches, clavierMode, clavierVisible, appuyerTouche, toggleClavier } = useClavier();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [currentDatabase, setCurrentDatabase] = useState(null);
  const [entreprise, setEntreprise] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [saisie, setSaisie] = useState("");
  const [types, setTypes] = useState([]);
  const [produits, setProduits] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedProduit, setSelectedProduit] = useState(null);
  const [activeMode, setActiveMode] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [factureProduits, setFactureProduits] = useState([]);
  const [nomClient, setNomClient] = useState("");
  const [demandeNomClient, setDemandeNomClient] = useState(false);
  const [confirmGeneration, setConfirmGeneration] = useState(false);
  
  const [livraisonProduits, setLivraisonProduits] = useState([]);
  
  const [ajouterFacture, setAjouterFacture] = useState(false);
  const [ajouterLivraison, setAjouterLivraison] = useState(false);
  const [pdfPath, setPdfPath] = useState(null);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    setIsLoggingIn(true);

    try {
      const response = await login(username, password);
      console.log("Réponse backend login:", response.data);

      if (response.status === 200 && response.data.success) {
        setIsAuthenticated(true);
        setCurrentDatabase(response.data.database_name);
        setEntreprise(response.data.entreprise || "Boutique");

        setUsername("");
        setPassword("");

        Alert.alert("Succès", `Bienvenue ${response.data.entreprise || "Boutique"} !`);
      } else {
        Alert.alert("Erreur", response.data.detail || "Identifiants invalides");
      }

    } catch (error) {
      console.log("Erreur login:", error.response?.data || error.message);

      if (error.response?.status === 401) {
        Alert.alert("Erreur", "Nom d'utilisateur ou mot de passe incorrect");
      } else {
        Alert.alert("Erreur", "Connexion échouée. Vérifiez votre réseau ou votre serveur.");
      }

    } finally {
      setIsLoggingIn(false);
    }
  };



  const handleLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Voulez-vous vraiment vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Déconnexion",
          style: "destructive",
          onPress: () => {
            setIsAuthenticated(false);
            setUsername("");
            setPassword("");
            setCurrentDatabase(null);
            setEntreprise("");
            setFactureProduits([]);
            setLivraisonProduits([]);
            resetMode();
          }
        }
      ]
    );
  };

  useEffect(() => {
    if (isAuthenticated && currentDatabase) {
      getTypes(currentDatabase).then(res => setTypes(res.data)).catch(console.error);
    }
  }, [isAuthenticated, currentDatabase]);

  useEffect(() => {
    if (!selectedType || !currentDatabase) return;
    getProduitsByType(currentDatabase, selectedType).then(res => setProduits(res.data)).catch(console.error);
  }, [selectedType, currentDatabase]);

  const handleFactureClick = () => {
    setActiveMode("facture");
    setSelectedType(null);
    setSelectedProduit(null);
  };

  const handleLivraisonClick = () => {
    setActiveMode("livraison");
    setSelectedType(null);
    setSelectedProduit(null);
  };

  const handleInfoClick = () => {
    setActiveMode("info");
    setSelectedType(null);
    setSelectedProduit(null);
    setAjouterFacture(false);
    setAjouterLivraison(false);
  };

  const resetMode = () => {
    setActiveMode(null);
    setSelectedType(null);
    setSelectedProduit(null);
    setAjouterFacture(false);
    setAjouterLivraison(false);
  };

  const supprimerProduitFacture = (id) => {
    Alert.alert(
      "Supprimer",
      "Retirer ce produit de la facture ?",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Supprimer", 
          style: "destructive",
          onPress: () => {
            setFactureProduits(prev => prev.filter(p => p.id !== id));
          }
        }
      ]
    );
  };

  const handleGenererFacture = () => {
    if (factureProduits.length === 0) {
      alert("Aucun produit dans la facture !");
      return;
    }
    setDemandeNomClient(true);
  };

  const genererPDFFinal = async () => {
    if (!nomClient.trim()) {
      alert("Veuillez entrer le nom du client !");
      return;
    }

    setIsLoading(true);
    try {      
      let lastPdfPath = null;
      for (let produit of factureProduits) {
        lastPdfPath = await genererFacturePDF(produit, nomClient);
      }
      setPdfPath(lastPdfPath);

      Alert.alert("Succès", "Facture PDF générée avec succès !", [
        { 
          text: "OK", 
          onPress: () => {
            setFactureProduits([]);
            setNomClient("");
            setDemandeNomClient(false);
            setConfirmGeneration(false);
            resetMode();
          }
        }
      ]);
      
    } catch (e) {
      console.error(e);
      alert("⚠️ Erreur lors de la génération du PDF");
    } finally {
      setIsLoading(false);
    }
  };

  const supprimerProduitLivraison = (id) => {
    Alert.alert(
      "Supprimer",
      "Retirer ce produit de la liste de livraison ?",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Supprimer", 
          style: "destructive",
          onPress: () => {
            setLivraisonProduits(prev => prev.filter(p => p.id !== id));
          }
        }
      ]
    );
  };

  const toggleLivraisonCheck = (id) => {
    setLivraisonProduits(prev => 
      prev.map(p => p.id === id ? { ...p, livre: !p.livre } : p)
    );
  };

  const afficherInfoProduit = () => {
    if (!selectedProduit) return;
    
    const info = `${selectedProduit.nom}\nÀ propos : ${selectedProduit.description}\nPrix : ${formaterPrix(selectedProduit.prix)}\nRemise : ${formaterPrix(selectedProduit.remise)}\nTVA : ${formaterPrix(selectedProduit.tva)}\nFrais livraison : ${formaterPrix(selectedProduit.frais_livraison)}\nTotal : ${formaterPrix(selectedProduit.total)}\nDélai : ${selectedProduit.temps_livraison}\nLien : ${selectedProduit.lien_paiement}`;
    setSaisie(info);
    
    if (ajouterFacture && !factureProduits.find(p => p.id === selectedProduit.id)) {
      setFactureProduits(prev => [...prev, selectedProduit]);
      alert(`"${selectedProduit.nom}" ajouté à la facture !`);
    }
    
    if (ajouterLivraison && !livraisonProduits.find(p => p.id === selectedProduit.id)) {
      setLivraisonProduits(prev => [...prev, { ...selectedProduit, livre: false }]);
      alert(`"${selectedProduit.nom}" ajouté à la liste de livraison !`);
    }
    
    resetMode();
  };

  const ajouterProduitFacture = (produit) => {
    setFactureProduits(prev => {
      if (!prev.find(p => p.id === produit.id)) {
        return [...prev, produit];
      }
      return prev;
    });
  };

  const ajouterProduitLivraison = (produit) => {
    setLivraisonProduits(prev => {
      if (!prev.find(p => p.id === produit.id)) {
        return [...prev, { ...produit, livre: false }];
      }
      return prev;
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <ScrollView contentContainerStyle={[styles.scrollContent, !isAuthenticated && styles.scrollContentCentered]}>
        
        {isAuthenticated && (
          <View style={styles.headerBar}>
            <Text style={styles.headerText}>🏢 {entreprise}</Text>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutButtonText}>Déconnexion</Text>
            </Pressable>
          </View>
        )}

        {isAuthenticated && (
          <Display 
            saisie={saisie} 
            onSaisieChange={setSaisie}
            pdfPath={pdfPath}
          />
        )}

        {activeMode === "facture" && (
          <View style={styles.modeContainer}>
            <View style={styles.modeHeader}>
              <Text style={styles.modeTitle}>Liste de Facture</Text>
              <Pressable style={styles.closeButton} onPress={resetMode}>
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            {factureProduits.length === 0 ? (
              <Text style={styles.emptyMessage}>
                Aucun produit à facturer. Utilisez "+Infos" pour ajouter des produits.
              </Text>
            ) : (
              <>
                {factureProduits.map((produit) => (
                  <View key={produit.id} style={styles.produitItem}>
                    <View style={styles.produitInfo}>
                      <Text style={styles.produitNom}>{produit.nom}</Text>
                      <Text style={styles.produitPrix}>{formaterPrix(produit.prix)}</Text>
                    </View>
                    <Pressable 
                      style={styles.deleteBtn}
                      onPress={() => supprimerProduitFacture(produit.id)}
                    >
                      <Text style={styles.deleteBtnText}>🗑️</Text>
                    </Pressable>
                  </View>
                ))}

                <View style={styles.totalContainer}>
                  <Text style={styles.totalLabel}>Total:</Text>
                  <Text style={styles.totalValue}>
                    {formaterPrix(factureProduits.reduce((sum, p) => sum + p.prix, 0))}
                  </Text>
                </View>

                <Pressable 
                  style={styles.genererButton}
                  onPress={handleGenererFacture}
                  disabled={isLoading}
                >
                  <Text style={styles.genererButtonText}>
                    {isLoading ? "⏳ Génération..." : "Générer Facture"}
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        )}

        {demandeNomClient && (
          <View style={styles.clientContainer}>
            <Text style={styles.clientTitle}>Nom du client :</Text>
            <TextInput
              style={styles.clientInput}
              placeholder="Entrez le nom du client"
              value={nomClient}
              onChangeText={setNomClient}
            />
            <View style={styles.clientButtons}>
              <Pressable
                style={[styles.clientButton, styles.validerButton]} 
                onPress={() => {
                  if (!nomClient.trim()) {
                    alert("Veuillez entrer un nom !");
                    return;
                  }
                  setDemandeNomClient(false);
                  setConfirmGeneration(true);
                }}
              >
                <Text style={styles.clientButtonText}>Valider</Text>
              </Pressable>
              <Pressable
                style={[styles.clientButton, styles.annulerButton]} 
                onPress={() => setDemandeNomClient(false)}
              >
                <Text style={styles.clientButtonText}>Annuler</Text>
              </Pressable>
            </View>
          </View>
        )}

        {confirmGeneration && (
          <View style={styles.confirmContainer}>
            <Text style={styles.confirmTitle}>Confirmer la facture pour :</Text>
            <Text style={styles.confirmClient}>{nomClient}</Text>
            <Text style={styles.confirmSubtitle}>Produits :</Text>
            {factureProduits.map((p, i) => (
              <Text key={i} style={styles.confirmText}>
                • {p.nom} - {formaterPrix(p.prix)}
              </Text>
            ))}

            <View style={styles.confirmButtons}>
              <Pressable
                style={[styles.confirmButton, styles.confirmOk]}
                onPress={genererPDFFinal}
                disabled={isLoading}
              >
                <Text style={styles.confirmButtonText}>
                  {isLoading ? "⏳..." : "Générer PDF"}
                </Text>
              </Pressable>

              <Pressable
                style={[styles.confirmButton, styles.confirmCancel]}
                onPress={() => {
                  setConfirmGeneration(false);
                  setDemandeNomClient(false);
                }}
              >
                <Text style={styles.confirmButtonText}>Annuler</Text>
              </Pressable>
            </View>
          </View>
        )}

        {activeMode === "livraison" && (
          <View style={styles.modeContainer}>
            <View style={styles.modeHeader}>
              <Text style={styles.modeTitle}>Liste de Livraison</Text>
              <Pressable style={styles.closeButton} onPress={resetMode}>
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            {livraisonProduits.length === 0 ? (
              <Text style={styles.emptyMessage}>
                Aucun produit à livrer. Utilisez "+Infos" pour ajouter des produits.
              </Text>
            ) : (
              <>
                {livraisonProduits.map((produit) => (
                  <View key={produit.id} style={styles.livraisonItem}>
                    <Pressable 
                      style={styles.livraisonContent}
                      onPress={() => toggleLivraisonCheck(produit.id)}
                    >
                      <View style={styles.checkbox}>
                        <Text style={styles.checkboxText}>
                          {produit.livre ? "✓" : ""}
                        </Text>
                      </View>
                      <View style={styles.livraisonInfo}>
                        <Text style={[
                          styles.livraisonNom,
                          produit.livre && styles.livraisonNomChecked
                        ]}>
                          {produit.nom}
                        </Text>
                        <Text style={styles.livraisonPrix}>{formaterPrix(produit.prix)}</Text>
                      </View>
                    </Pressable>
                    <Pressable 
                      style={styles.deleteBtn}
                      onPress={() => supprimerProduitLivraison(produit.id)}
                    >
                      <Text style={styles.deleteBtnText}>🗑️</Text>
                    </Pressable>
                  </View>
                ))}

                <View style={styles.statsContainer}>
                  <Text style={styles.statsText}>
                    {livraisonProduits.filter(p => p.livre).length} / {livraisonProduits.length} produits livrés
                  </Text>
                </View>
              </>
            )}
          </View>
        )}

        {activeMode === "info" && (
          <Workflow
            workflowMode="info"
            types={types}
            produits={produits}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            selectedProduit={selectedProduit}
            setSelectedProduit={setSelectedProduit}
            resetWorkflow={resetMode}
            afficherInfoProduit={afficherInfoProduit}
            isLoading={isLoading}
            showCheckboxes={true}
            ajouterFacture={ajouterFacture}
            setAjouterFacture={setAjouterFacture}
            ajouterLivraison={ajouterLivraison}
            setAjouterLivraison={setAjouterLivraison}
            ajouterProduitFacture={ajouterProduitFacture}
            ajouterProduitLivraison={ajouterProduitLivraison}
          />
        )}

        {clavierVisible && (
          <Keyboard
            touches={clavierTouches}
            mode={clavierMode}
            onKeyPress={(touche) => appuyerTouche(touche, setSaisie)}
            onFacture={handleFactureClick}
            onInfo={handleInfoClick}
            onLivraison={handleLivraisonClick}
            isAuthenticated={isAuthenticated}
            username={username}
            password={password}
            setUsername={setUsername}
            setPassword={setPassword}
            onLogin={handleLogin}
            isLoggingIn={isLoggingIn}
          />
        )}

        {!clavierVisible && (
          <View style={styles.showKeyboardContainer}>
            <Pressable style={styles.showKeyboardButton} onPress={() => toggleClavier(true)}>
              <Text style={styles.showKeyboardText}>Afficher le clavier</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f8f9fa" 
  },
  scrollContent: { 
    alignItems: "center", 
    paddingBottom: 30 
  },
  scrollContentCentered: {
    flexGrow: 1,
    justifyContent: "center",
  },

  // Header avec entreprise
  headerBar: {
    width: "95%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#552883",
  },
  logoutButton: {
    backgroundColor: "#dc3545",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  // Styles existants
  modeContainer: {
    width: "95%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    marginTop: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 2,
    borderColor: "#e9ecef",
  },

  modeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },

  modeTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#343a40",
  },

  closeButton: {
    backgroundColor: "#dc3545",
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  emptyMessage: {
    textAlign: "center",
    color: "#6c757d",
    fontStyle: "italic",
    paddingVertical: 30,
    fontSize: 15,
  },

  produitItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },

  produitInfo: {
    flex: 1,
  },

  produitNom: {
    fontSize: 16,
    fontWeight: "700",
    color: "#343a40",
    marginBottom: 4,
  },

  produitPrix: {
    fontSize: 14,
    color: "#28a745",
    fontWeight: "600",
  },

  deleteBtn: {
    padding: 10,
  },

  deleteBtnText: {
    fontSize: 20,
  },

  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#e9ecef",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 15,
  },

  totalLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: "#343a40",
  },

  totalValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#28a745",
  },

  genererButton: {
    backgroundColor: "#552883",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#552883",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },

  genererButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  clientContainer: {
    width: "95%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  clientTitle: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 10,
    color: "#343a40",
  },

  clientInput: {
    borderWidth: 1,
    borderColor: "#dee2e6",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#f8f9fa",
  },

  clientButtons: {
    flexDirection: "row",
    gap: 10,
  },

  clientButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  validerButton: {
    backgroundColor: "#552883",
  },

  annulerButton: {
    backgroundColor: "#6c757d",
  },

  clientButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  confirmContainer: {
    width: "95%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: "#552883",
  },

  confirmTitle: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 5,
    color: "#343a40",
  },

  confirmClient: {
    fontSize: 18,
    fontWeight: "800",
    color: "#552883",
    marginBottom: 15,
  },

  confirmSubtitle: {
    fontWeight: "600",
    fontSize: 14,
    marginBottom: 8,
    color: "#6c757d",
  },

  confirmText: {
    fontSize: 14,
    marginBottom: 5,
    color: "#495057",
  },

  confirmButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },

  confirmButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  confirmOk: {
    backgroundColor: "#28a745",
  },

  confirmCancel: {
    backgroundColor: "#dc3545",
  },

  confirmButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  livraisonItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },

  livraisonContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },

  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: "#28a745",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
    backgroundColor: "#fff",
  },

  checkboxText: {
    color: "#28a745",
    fontSize: 16,
    fontWeight: "bold",
  },

  livraisonInfo: {
    flex: 1,
  },

  livraisonNom: {
    fontSize: 16,
    fontWeight: "600",
    color: "#343a40",
    marginBottom: 4,
  },

  livraisonNomChecked: {
    textDecorationLine: "line-through",
    color: "#6c757d",
  },

  livraisonPrix: {
    fontSize: 14,
    color: "#6c757d",
  },

  statsContainer: {
    backgroundColor: "#e9ecef",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },

  statsText: {
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    color: "#495057",
  },

  showKeyboardContainer: {
    marginTop: 20,
  },

  showKeyboardButton: {
    backgroundColor: "#6c757d",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    alignItems: "center",
  },

  showKeyboardText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});