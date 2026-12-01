// Montants stockés en ariary entiers ; formatage manuel pour rester identique sur Hermes.
export const formaterPrix = (valeur) =>
  `${Math.round(Number(valeur) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} Ar`;
