import { useState } from "react";

export default function useClavier() {
  const [clavierTouches, setClavierTouches] = useState([
    ["1","2","3","4","5","6","7","8","9","0"],
    ["a","z","e","r","t","y","u","i","o","p"],
    ["q","s","d","f","g","h","j","k","l","m"],
    ["MAJ","w","x","c","v","b","n",".",",","←"],
    ["123","!","?","@","SPACE","#","€","$","OK"]
  ]);
  const [clavierMode, setClavierMode] = useState("normal");
  const [clavierVisible, setClavierVisible] = useState(true);

  const toggleClavier = (visible) => setClavierVisible(visible);

  const updateTouches = (mode) => {
    switch (mode) {
      case "normal":
        return [
          ["1","2","3","4","5","6","7","8","9","0"],
          ["a","z","e","r","t","y","u","i","o","p"],
          ["q","s","d","f","g","h","j","k","l","m"],
          ["MAJ","w","x","c","v","b","n",".",",","←"],
          ["123","!","?","@","SPACE","#","€","$","OK"]
        ];
      case "maj":
        return [
          ["1","2","3","4","5","6","7","8","9","0"],
          ["A","Z","E","R","T","Y","U","I","O","P"],
          ["Q","S","D","F","G","H","J","K","L","M"],
          ["abc","W","X","C","V","B","N",".",",","←"],
          ["123","!","?","@","SPACE","#","€","$","OK"]
        ];
      case "special":
        return [
          ["%","&","*","(",")","-","+","=","[","]"],
          ["{","}","|",":",";","'","<",">","~","`"],
          ["^","°","§","µ","£","¥","¢","¤","±","÷"],
          ["×","∞","π","√","∑","∆","Ω","α","_","/"],
          ["ABC","#","@","?","SPACE","!",".","$","OK"]
        ];
    }
  };

  const appuyerTouche = (touche, setSaisie, workflowMode, genererPDF, afficherInfoProduit) => {
    if (touche === "←") {
      setSaisie(s => s.slice(0, -1));
    } else if (touche === "SPACE") {
      setSaisie(s => s + " ");
    } else if (["MAJ","abc","ABC","123"].includes(touche)) {
      let newMode = clavierMode;
      if (touche === "MAJ") newMode = clavierMode === "maj" ? "normal" : "maj";
      else if (touche === "123") newMode = "special";
      else if (touche === "ABC") newMode = "maj";
      else if (touche === "abc") newMode = "normal";
      setClavierMode(newMode);
      setClavierTouches(updateTouches(newMode));
    } else if (touche === "OK") {
      if (workflowMode === "facture") genererPDF();
      else if (workflowMode === "info") afficherInfoProduit();
    } else {
      setSaisie(s => s + touche);
    }
  };

  return { clavierTouches, clavierMode, clavierVisible, toggleClavier, appuyerTouche };
}
