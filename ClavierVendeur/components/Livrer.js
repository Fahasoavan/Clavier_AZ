import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../styles/global";

export default function Keyboard({ 
  touches, 
  onKeyPress, 
  mode,
  onFacture,
  onInfo,
  onLivraison
}) {
  return (
    <View style={styles.keyboardContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Clavier AZ+</Text>
        <Text style={styles.mode}>
          Mode: {mode === "normal" ? "abc" : mode === "maj" ? "ABC" : "123"}
        </Text>
      </View>

      <View style={styles.mainActionsSection}>
        <View style={styles.mainButtonRow}>
          <Pressable 
            style={[styles.mainActionButton, styles.factureButton]} 
            onPress={onFacture}
          >
            <Text style={styles.mainActionText}>Facture</Text>
          </Pressable>
          
          <Pressable 
            style={[styles.mainActionButton, styles.infoButton]} 
            onPress={onInfo}
          >
            <Text style={styles.mainActionText}>ℹ️ +Infos</Text>
          </Pressable>
          
          <Pressable 
            style={[styles.mainActionButton, styles.livraisonButton]} 
            onPress={onLivraison}
          >
            {/* <Text style={styles.mainActionText}>🚚 À Livrer</Text> */}
          </Pressable>
        </View>
      </View>

      <View style={styles.virtualKeyboard}>
        {touches.map((row, i) => (
          <View key={i} style={styles.row}>
            {row.map((touche, j) => (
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
            ))}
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
    paddingVertical: 16,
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
  
  infoButton: { 
    backgroundColor: "#EBB81B",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  
  livraisonButton: { 
    backgroundColor: "#28a745",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  
  mainActionText: { 
    color: "#fff", 
    fontSize: 13, 
    fontWeight: "700",
    textAlign: "center",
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