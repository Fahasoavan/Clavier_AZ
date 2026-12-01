import axios from "axios";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:5000";

export const login = async (username, password) => {
  return axios.post(`${BASE_URL}/login`, { username, password });
};

export const getTypes = (database) =>
  axios.get(`${BASE_URL}/types`, { params: { database_name: database } });

export const getProduitsByType = (database, type) => {
  return axios.get(`${BASE_URL}/produits/type/${type}`, { params: { database_name: database } });
};
