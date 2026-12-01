import { View, Text, Pressable, TextInput, StyleSheet } from "react-native";
import { colors } from "../styles/global";
import React, { useState } from "react";

export default function Keyboard({ 
  touches, 
  onKeyPress, 
  mode,
  onFacture,
  onInfo,
  onLivraison,
  showWorkflowActions = false,
  onAjouter,
  onGenererPDF,
  workflowMode,
  canAddProduct = false,
  canGeneratePDF = false,
  isLoading = false,
  onCloseWorkflow,
  isAuthenticated = false,
  username = "",
  password = "",
  setUsername,
  setPassword,
  onLogin,
  isLoggingIn = false,
}) {

  return (
    <View style={styles.keyboardContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Clavier AZ+</Text>
        <Text style={styles.mode}>
          Mode: {mode === "normal" ? "abc" : mode === "maj" ? "ABC" : "123"}
        </Text>
      </View>

      {!isAuthenticated && (
        <View style={styles.loginSection}>
          <View style={styles.loginRow}>
            <View style={styles.inputGroupCompact}>
              <Text style={styles.inputLabelCompact}>Nom d'utilisateur</Text>
              <TextInput
                style={styles.textInputCompact}
                placeholder="vendeur"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                editable={!isLoggingIn}
              />
            </View>

            <View style={styles.inputGroupCompact}>
              <Text style={styles.inputLabelCompact}>Mot de passe</Text>
              <TextInput
                style={styles.textInputCompact}
                placeholder="••••••"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!isLoggingIn}
              />
            </View>
          </View>

          <Pressable
            style={[styles.loginButton, isLoggingIn && styles.disabledButton]}
            onPress={onLogin}
            disabled={isLoggingIn}
          >
            <Text style={styles.loginButtonText}>
              {isLoggingIn ? "Connexion..." : "Se connecter"}
            </Text>
          </Pressable>
        </View>
      )}

      {isAuthenticated && !showWorkflowActions && (
        <View style={styles.mainActionsSection}>
          <View style={styles.mainButtonRow}>
            <Pressable 
              style={[styles.mainActionButton, styles.factureButton]} 
              onPress={onFacture}
            >
              <Text style={styles.mainActionText}>Facture</Text>
            </Pressable>
            
            <Pressable 
              style={[styles.mainActionButton, styles.livraisonButton]} 
              onPress={onLivraison}
            >
              <Text style={styles.mainActionText}>Livraison</Text>
            </Pressable>

            <Pressable 
              style={[styles.mainActionButton, styles.infoButton]} 
              onPress={onInfo}
            >
              <Text style={[styles.mainActionText, styles.darkActionText]}>Infos</Text>
            </Pressable>
          </View>
        </View>
      )}

      {showWorkflowActions && (
        <View style={styles.workflowActionsSection}>
          <View style={styles.workflowHeader}>
            <Text style={styles.sectionTitle}>
              {workflowMode === "facture" ? " Mode Facture" : "Mode Info"}
            </Text>
            <Pressable style={styles.closeWorkflowButton} onPress={onCloseWorkflow}>
              <Text style={styles.closeWorkflowText}>✕</Text>
            </Pressable>
          </View>
          
          {workflowMode === "facture" && (
            <View style={styles.workflowButtonRow}>
              <Pressable 
                style={[
                  styles.workflowActionButton, 
                  styles.addButton,
                  !canAddProduct && styles.disabledButton
                ]} 
                onPress={onAjouter}
                disabled={!canAddProduct || isLoading}
              >
                <Text style={[styles.workflowActionText, styles.darkActionText, !canAddProduct && styles.disabledText]}>
                  Ajouter
                </Text>
              </Pressable>
              
              <Pressable 
                style={[
                  styles.workflowActionButton, 
                  styles.pdfButton,
                  !canGeneratePDF && styles.disabledButton
                ]} 
                onPress={onGenererPDF}
                disabled={!canGeneratePDF || isLoading}
              >
                <Text style={[styles.workflowActionText, !canGeneratePDF && styles.disabledText]}>
                  {isLoading ? "⏳ PDF..." : "PDF"}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      <View style={styles.virtualKeyboard}>
        {touches.map((row, i) => (
          <View key={i} style={styles.row}>
            {row.map((touche, j) => {
              // Si non authentifié et touche OK, transformer en bouton de connexion
              if (!isAuthenticated && touche === "OK") {
                return (
                  <Pressable
                    key={j}
                    style={[styles.key, styles.loginKey]}
                    onPress={onLogin}
                    disabled={isLoggingIn}
                  >
                    <Text style={styles.loginKeyText}>
                      {isLoggingIn ? "⏳" : "OK"}
                    </Text>
                  </Pressable>
                );
              }
              
              return (
                <Pressable
                  key={j}
                  style={[
                    styles.key,
                    touche === "OK" && styles.okKey,
                    ["MAJ", "abc", "ABC", "123"].includes(touche) && styles.modeKey,
                    touche === "←" && styles.deleteKey,
                    touche === "SPACE" && styles.spaceKey,
                  ]}
                  onPress={() => onKeyPress(touche)}
                >
                  <Text
                    style={[
                      styles.keyText,
                      touche === "OK" && styles.okKeyText,
                    ]}
                  >
                    {touche === "SPACE" ? "⎵" : touche}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    width: "95%",
    backgroundColor: colors.light,
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: "rgba(85, 40, 131, 0.1)",
    borderRadius: 12,
  },
  title: { 
    fontSize: 16, 
    fontWeight: "800", 
    color: colors.primary,
    letterSpacing: 1,
  },
  mode: {
    fontSize: 12,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    color: colors.white,
    fontWeight: "600",
  },

  // Styles de la section login (compact)
  loginSection: {
    backgroundColor: "rgba(85, 40, 131, 0.05)",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "rgba(85, 40, 131, 0.2)",
  },
  loginRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  inputGroupCompact: {
    flex: 1,
  },
  inputLabelCompact: {
    fontSize: 12,
    fontWeight: "600",
    color: "#343a40",
    marginBottom: 4,
  },
  textInputCompact: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#dee2e6",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: "#343a40",
  },
  loginButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.dark,
    marginBottom: 8,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  mainActionsSection: {
    backgroundColor: "rgba(235, 184, 27, 0.1)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  mainButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  mainActionButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  factureButton: { 
    backgroundColor: "#552883",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  livraisonButton: { 
    backgroundColor: "#1e7e34",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  infoButton: { 
    backgroundColor: "#EBB81B",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  mainActionText: { 
    color: "#fff", 
    fontSize: 13, 
    fontWeight: "700",
    textAlign: "center",
  },
  darkActionText: {
    color: "#343a40",
  },

  workflowActionsSection: {
    backgroundColor: "rgba(85, 40, 131, 0.1)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "rgba(85, 40, 131, 0.2)",
  },
  workflowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  closeWorkflowButton: {
    backgroundColor: "#dc3545",
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  closeWorkflowText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  workflowButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  workflowActionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  addButton: { 
    backgroundColor: "#EBB81B",
  },
  pdfButton: { 
    backgroundColor: "#552883",
  },
  workflowActionText: { 
    color: "#fff", 
    fontSize: 13, 
    fontWeight: "700",
    textAlign: "center",
  },
  disabledButton: {
    backgroundColor: "#6c757d",
    opacity: 0.6,
  },
  disabledText: {
    color: "#ccc",
  },

  virtualKeyboard: {
    backgroundColor: "rgba(108, 117, 125, 0.1)",
    borderRadius: 12,
    padding: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 4,
    gap: 2,
  },
  key: {
    flex: 1,
    backgroundColor: colors.dark,
    marginHorizontal: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 28,
    maxWidth: 45,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  keyText: { 
    color: colors.white, 
    fontSize: 13, 
    fontWeight: "600" 
  },
  okKey: { 
    backgroundColor: colors.gray, 
    flex: 1.3 
  },
  okKeyText: { 
    fontSize: 14, 
    fontWeight: "700" 
  },
  loginKey: {
    backgroundColor: "#552883",
    flex: 1.3,
  },
  loginKeyText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  modeKey: { 
    backgroundColor: colors.gray 
  },
  deleteKey: { 
    backgroundColor: colors.gray 
  },
  spaceKey: { 
    flex: 2.5, 
    backgroundColor: colors.gray 
  },
});