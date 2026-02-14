import axios from "axios";

const mlService = axios.create({
  baseURL: process.env.ML_SERVICE_URL || "http://localhost:8000",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const runSimulation = async (data) => {
  try {
    console.log("📤 Sending to ML:", JSON.stringify(data, null, 2));

    const response = await mlService.post("/simulate", data);

    console.log("📥 ML Response:", response.data);

    return response.data;

  } catch (error) {
    console.error("❌ FULL ML ERROR:");
    console.error("Status:", error.response?.status);
    console.error("Data:", error.response?.data);
    console.error("Message:", error.message);
    throw error;
  }
};

export default mlService;
