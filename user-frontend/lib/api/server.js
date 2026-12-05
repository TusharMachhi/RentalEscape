import "server-only";
import axios from "axios";

const serverApi = axios.create({
  baseURL: process.env.API_URL || "http://localhost:4000/api/v1",
  headers: { "X-Client-App": "user" },
});

export default serverApi;
