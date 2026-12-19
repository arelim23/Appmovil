import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai';
import { app } from './firebase';
import { categories } from './db';

const ai = getAI(app, { backend: new GoogleAIBackend() });
const model = getGenerativeModel(ai, { model: 'gemini-3.5-flash-lite' });

export async function suggestCategory(note) {
  const prompt = `Clasifica este gasto en una sola categoría de esta lista: ${categories.join(', ')}.
Gasto: "${note}"
Responde únicamente con el nombre exacto de la categoría.`;
  const result = await model.generateContent(prompt);
  const answer = result.response.text().trim().replace(/[."']/g, '');
  return categories.find((c) => c.toLowerCase() === answer.toLowerCase()) || 'Otros';
}

export async function monthlyAdvice(transactions) {
  const data = transactions.map((t) => `${t.type}|${t.category}|${t.amount}`).join('\n');
  const prompt = `Eres un asesor financiero para jóvenes. Con estos movimientos del mes (tipo|categoría|monto en MXN), da un resumen breve (máximo 3 líneas) y 3 consejos de ahorro concretos, en español y sin usar formato markdown:\n${data}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}