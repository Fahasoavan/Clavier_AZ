import React from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Linking } from "react-native";

export default function Display({ saisie, onSaisieChange, pdfPath }) {
  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.inputArea} 
        contentContainerStyle={styles.inputContent}
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          style={styles.textInput}
          value={saisie}
          onChangeText={onSaisieChange}
          placeholder="Tapez votre texte ici..."
          placeholderTextColor="#888888"
          multiline
          textAlignVertical="top"
          scrollEnabled={false}
        />
        {pdfPath && (
          <Pressable
            style={styles.pdfButton}
            onPress={() => Linking.openURL(pdfPath)}
          >
            <Text style={styles.pdfButtonText}>📎 Voir la facture PDF</Text>
          </Pressable>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {(saisie || "").length} caractères
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "95%",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    marginVertical: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#e9ecef",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#f8f9fa",
    borderBottomWidth: 1,
    borderBottomColor: "#dee2e6",
  },
  title: {
    color: "#495057",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  inputArea: {
    minHeight: 120,
    maxHeight: 200,
    backgroundColor: "#ffffff",
  },
  inputContent: {
    padding: 15,
    minHeight: 120,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: "#343a40",
    fontWeight: "500",
    minHeight: 90,
    textAlign: "left",
  },
  pdfButton: {
    marginTop: 15,
    backgroundColor: "#552883",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    alignItems: "center",
    alignSelf: "flex-start",
  },
  pdfButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#f8f9fa",
    borderTopWidth: 1,
    borderTopColor: "#dee2e6",
  },
  footerText: {
    color: "#6c757d",
    fontSize: 12,
    textAlign: "right",
    fontWeight: "600",
  },
});