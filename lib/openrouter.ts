// Integração com a API do OpenRouter para chamadas ao LLM

import { Dificuldade } from "./types";
import { CONFIGS_DIFICULDADE, construirPrompt } from "./difficulty";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// Regex para extrair um lance no formato UCI da resposta do modelo
const REGEX_LANCE_UCI = /\b([a-h][1-8][a-h][1-8][qrbn]?)\b/i;

interface RespostaOpenRouter {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  error?: {
    message: string;
  };
}

// Faz a chamada à API do OpenRouter e retorna o lance em UCI
async function chamarOpenRouter(
  apiKey: string,
  modelo: string,
  prompt: string,
  temperature: number
): Promise<string> {
  const resposta = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer":
        typeof window !== "undefined" ? window.location.origin : "https://xadrez-llm.app",
      "X-Title": "Xadrez LLM",
    },
    body: JSON.stringify({
      model: modelo,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 10,
      temperature,
    }),
  });

  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({ error: { message: resposta.statusText } }));
    throw new Error(
      `Erro na API (${resposta.status}): ${erro?.error?.message || resposta.statusText}`
    );
  }

  const dados: RespostaOpenRouter = await resposta.json();

  if (dados.error) {
    throw new Error(`Erro do OpenRouter: ${dados.error.message}`);
  }

  const conteudo = dados.choices?.[0]?.message?.content?.trim() ?? "";
  return conteudo;
}

// Extrai o lance UCI de uma string de resposta do modelo
function extrairLanceUCI(texto: string): string | null {
  const match = texto.match(REGEX_LANCE_UCI);
  return match ? match[1].toLowerCase() : null;
}

// Obtém o lance da IA com lógica de retry (até 3 tentativas)
// Se todas falharem, retorna null para que o caller use fallback
export async function obterLanceIA(
  fen: string,
  dificuldade: Dificuldade,
  modelo: string,
  apiKey: string,
  lancesLegais: string[],
  lancesCaptura: string[]
): Promise<{ lance: string | null; tentativas: number; erro?: string }> {
  const config = CONFIGS_DIFICULDADE[dificuldade];
  const prompt = construirPrompt(fen, dificuldade, lancesLegais, lancesCaptura);
  const MAX_TENTATIVAS = 3;
  const lancesLegaisSet = new Set(lancesLegais.map((lance) => lance.toLowerCase()));

  let ultimoErro = "";

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    try {
      const respostaTexto = await chamarOpenRouter(
        apiKey,
        modelo,
        prompt,
        config.temperature
      );

      const lance = extrairLanceUCI(respostaTexto);

      if (lance && lancesLegaisSet.has(lance)) {
        return { lance, tentativas: tentativa };
      }

      // Lance inválido ou não encontrado — tenta de novo
      ultimoErro = lance
        ? `Lance "${lance}" é ilegal na posição atual`
        : `Resposta inválida do modelo: "${respostaTexto}"`;
    } catch (erro) {
      ultimoErro = erro instanceof Error ? erro.message : "Erro desconhecido";

      // Não tenta novamente em erros de autenticação ou limite
      if (ultimoErro.includes("401") || ultimoErro.includes("429")) {
        return { lance: null, tentativas: tentativa, erro: ultimoErro };
      }
    }
  }

  return {
    lance: null,
    tentativas: MAX_TENTATIVAS,
    erro: ultimoErro || "Não foi possível obter um lance válido após 3 tentativas",
  };
}
