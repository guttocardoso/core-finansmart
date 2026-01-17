
import { GoogleGenAI } from "@google/genai";

export const getFinancialAdvice = async (summary, transactions, monthName) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Aja como um consultor financeiro sênior. Analise meus dados de ${monthName}:
    - Receita Total: R$ ${summary.totalRevenue.toFixed(2)}
    - Despesas Totais: R$ ${summary.totalExpenses.toFixed(2)}
    - Investimentos: R$ ${summary.totalInvestments.toFixed(2)}
    - Saldo Final: R$ ${summary.balance.toFixed(2)}

    Destaques:
    ${transactions.slice(0, 5).map(t => `- ${t.description}: R$ ${t.amount}`).join('\n')}

    Forneça um resumo curto (máximo 3 parágrafos) em Português do Brasil com avaliação da saúde financeira e uma dica prática.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Sem conselhos no momento.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Erro ao conectar com a IA.";
  }
};
