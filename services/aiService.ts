
import { GoogleGenAI } from "@google/genai";
import { Couple } from "../types";

export const aiService = {
  analyzeFeedback: async (couples: Couple[]): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Aggregate all feedback comments
    const allFeedback = couples.flatMap(c => 
      c.evaluations.map(e => `M${e.meetingId}: ${e.likedMost} | Sugestão: ${e.suggestions}`)
    ).join('\n');

    if (!allFeedback) return "Sem feedback suficiente para análise.";

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analise os seguintes feedbacks de reuniões de casais e forneça um resumo executivo com os pontos fortes, áreas de melhoria e uma análise geral de sentimento. Responda em Português formatado em Markdown:\n\n${allFeedback}`,
      });

      return response.text || "Erro ao processar análise.";
    } catch (error) {
      console.error("AI Analysis Error:", error);
      return "Não foi possível gerar a análise automática no momento.";
    }
  }
};
