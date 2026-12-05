import "server-only";
import axios from "axios";

const serverApi = axios.create({
  baseURL: process.env.API_URL || "http://localhost:4000/api/v1",
});

export default serverApi;
