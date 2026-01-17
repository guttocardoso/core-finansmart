
import { GoogleGenAI } from "@google/genai";
import { Transaction, MonthlySummary } from "../types";

export const getFinancialAdvice = async (
  summary: MonthlySummary, 
  transactions: Transaction[],
  monthName: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Aja como um consultor financeiro premium. Analise estes dados reais do mês de ${monthName}:
    - Receita Total: R$ ${summary.totalRevenue.toFixed(2)}
    - Despesas Totais: R$ ${summary.totalExpenses.toFixed(2)}
    - Investimentos: R$ ${summary.totalInvestments.toFixed(2)}
    - Saldo Final: R$ ${summary.balance.toFixed(2)}

    Principais transações deste período:
    ${transactions.slice(0, 5).map(t => `- ${t.description}: R$ ${t.amount.toFixed(2)} (${t.category})`).join('\n')}

    Por favor, forneça um resumo executivo em Português do Brasil:
    1. Avalie objetivamente o equilíbrio entre gastos e ganhos.
    2. Identifique um ponto de melhoria imediata.
    3. Dê uma palavra de motivação financeira.
    Mantenha o tom profissional e direto (máximo 150 palavras).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "No momento os insights não estão disponíveis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Erro ao processar análise inteligente. Verifique sua conexão.";
  }
};
