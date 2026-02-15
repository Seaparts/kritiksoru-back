import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function askQuestion(
  phone: string,
  questionText: string
) {
  const response = await api.post("/api/questions/ask", {
    phone,
    question_text: questionText,
  });

  return response.data;
}
