import "server-only";
import axios from "axios";

const serverApi = axios.create({
  baseURL: process.env.API_URL,
});

export default serverApi;
