import React from "react";
import { View, Text, Pressable, Image, StyleSheet } from "react-native";
import RNPickerSelect from "react-native-picker-select";
import { formaterPrix } from "../services/format";

export default function Workflow({
  workflowMode, types, produits,
  selectedType, setSelectedType,
  selectedProduit, setSelectedProduit,
  resetWorkflow, afficherInfoProduit, isLoading,
  showCheckboxes = false,
  ajouterFacture = false,
  setAjouterFacture,
  ajouterLivraison = false,
  setAjouterLivraison,
  ajouterProduitFacture,
  ajouterProduitLivraison
}) {
  return (
    <View style={styles.workflow}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            {workflowMode === "facture" ? "Génération de Facture" : "Sélection Produit"}
          </Text>
        </View>
        <Pressable onPress={resetWorkflow} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.pickerContainer}>
        <Text style={styles.pickerLabel}>Type de produit</Text>
        <View style={styles.pickerWrapper}>
          <RNPickerSelect
            onValueChange={(val) => { setSelectedType(val); setSelectedProduit(null); }}
            items={types.map(t => ({ label: t, value: t }))}
            placeholder={{ label: "Sélectionnez un type...", value: null }}
            style={{
              inputIOS: styles.picker,
              inputAndroid: styles.picker,
              placeholder: styles.pickerPlaceholder,
            }}
            useNativeAndroidPickerStyle={false}
          />
        </View>
      </View>

      {produits.length > 0 && (
        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Produit</Text>
          <View style={styles.pickerWrapper}>
            <RNPickerSelect
              onValueChange={(id) => setSelectedProduit(produits.find(p => p.id === id))}
              items={produits.map(p => ({ label: p.nom, value: p.id }))}
              placeholder={{ label: "Sélectionnez un produit...", value: null }}
              style={{
                inputIOS: styles.picker,
                inputAndroid: styles.picker,
                placeholder: styles.pickerPlaceholder,
              }}
              useNativeAndroidPickerStyle={false}
            />
          </View>
        </View>
      )}

      {selectedProduit && (
        <View style={styles.productCard}>
          <View style={styles.imageContainer}>
            <Image source={{ uri: selectedProduit.image }} style={styles.image} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>✓</Text>
            </View>
          </View>
          
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{selectedProduit.nom}</Text>
            <Text style={styles.productDescription}>{selectedProduit.description}</Text>
            
            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>Prix:</Text>
              <Text style={styles.price}>{formaterPrix(selectedProduit.prix)}</Text>
            </View>
          </View>

          {showCheckboxes && (
            <View style={styles.checkboxesContainer}>
              <Pressable
                style={styles.checkboxItem}
                onPress={() => {
                  setAjouterFacture && setAjouterFacture(!ajouterFacture);
                  if (!ajouterFacture && selectedProduit) {
                    ajouterProduitFacture(selectedProduit);
                  }
                }}
              >
                <View style={[styles.checkboxSquare, ajouterFacture && styles.checkboxChecked]}>
                  {ajouterFacture && <Text style={styles.checkboxMark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Ajouter à la facture</Text>
              </Pressable>

              <Pressable
                style={styles.checkboxItem}
                onPress={() => {
                  if (!ajouterLivraison && selectedProduit) {
                    ajouterProduitLivraison(selectedProduit);
                  }
                  setAjouterLivraison && setAjouterLivraison(!ajouterLivraison);
                }}
              >
                <View style={[styles.checkboxSquare, ajouterLivraison && styles.checkboxChecked]}>
                  {ajouterLivraison && <Text style={styles.checkboxMark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Ajouter à livrer</Text>
              </Pressable>
            </View>
          )}

          {workflowMode === "info" && (
            <Pressable 
              style={styles.infoButton} 
              onPress={afficherInfoProduit}
              disabled={isLoading}
            >
              <Text style={styles.infoButtonText}>
                {isLoading ? "⏳ Chargement..." : "Afficher Info"}
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  workflow: { 
    width: "95%", 
    backgroundColor: "#fff", 
    padding: 25, 
    borderRadius: 16, 
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)"
  },
  
  header: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center",
    marginBottom: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef"
  },
  
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1
  },
    
  title: { 
    fontSize: 20, 
    fontWeight: "800",
    color: "#343a40",
    letterSpacing: 0.5,
    flex: 1
  },
  
  closeButton: { 
    backgroundColor: "#dc3545", 
    borderRadius: 20, 
    width: 40, 
    height: 40, 
    alignItems: "center", 
    justifyContent: "center",
    shadowColor: "#dc3545",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4
  },
  
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  },

  pickerContainer: {
    marginBottom: 20
  },
  
  pickerLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#495057",
    marginBottom: 8,
    letterSpacing: 0.3
  },
  
  pickerWrapper: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#dee2e6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  
  picker: {
    fontSize: 16,
    paddingVertical: 16,
    paddingHorizontal: 15,
    color: "#495057",
    fontWeight: "600"
  },
  
  pickerPlaceholder: {
    color: "#6c757d",
    fontWeight: "500"
  },

  productCard: {
    marginTop: 20,
    backgroundColor: "#f8f9fa",
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 6
  },
  
  imageContainer: {
    position: "relative",
    alignSelf: "center",
    marginBottom: 15
  },
  
  image: { 
    width: 120, 
    height: 120, 
    borderRadius: 16,
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8
  },
  
  badge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#28a745",
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff"
  },
  
  badgeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold"
  },
  
  productInfo: {
    alignItems: "center"
  },
  
  productName: { 
    fontWeight: "800", 
    fontSize: 20, 
    marginBottom: 8,
    textAlign: "center",
    color: "#343a40",
    letterSpacing: 0.5
  },
  
  productDescription: {
    fontSize: 15,
    color: "#6c757d",
    textAlign: "center",
    marginBottom: 15,
    lineHeight: 22,
    fontWeight: "500"
  },
  
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#28a745",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: "#28a745",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6
  },
  
  priceLabel: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 10
  },
  
  price: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800"
  },

  checkboxesContainer: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    borderWidth: 2,
    borderColor: "#dee2e6",
  },

  checkboxItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },

  checkboxSquare: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: "#552883",
    borderRadius: 6,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },

  checkboxChecked: {
    backgroundColor: "#552883",
  },

  checkboxMark: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  checkboxLabel: {
    fontSize: 15,
    color: "#343a40",
    fontWeight: "600",
  },
  
  infoButton: { 
    backgroundColor: "#552883", 
    padding: 16, 
    borderRadius: 12, 
    marginTop: 20, 
    alignItems: "center",
    shadowColor: "#552883",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)"
  },
  
  infoButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5
  },

  checkboxesContainer: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    borderWidth: 2,
    borderColor: "#dee2e6",
  },

  checkboxItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },

  checkboxSquare: {
    width: 26,
    height: 26,
    borderWidth: 2,
    borderColor: "#552883",
    borderRadius: 6,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },

  checkboxChecked: {
    backgroundColor: "#552883",
  },

  checkboxMark: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  checkboxLabel: {
    fontSize: 15,
    color: "#343a40",
    fontWeight: "600",
  },
});