// Sistema de dificuldade: define o comportamento da IA em cada nível

import { ConfigDificuldade, Dificuldade, ModeloOpenRouter } from "./types";

export const CONFIGS_DIFICULDADE: Record<Dificuldade, ConfigDificuldade> = {
  iniciante: {
    label: "Iniciante",
    rating: "400–800",
    temperature: 1.8,
    instrucoes: `Você está jogando como um iniciante absoluto (400-800 Elo).

COMPORTAMENTO OBRIGATÓRIO:
- 40% do tempo escolha movimentos aleatórios legais sem pensar
- Perca peças frequentemente: deixe cavalos, bispos e torres sem proteção
- Ignore completamente as ameaças do oponente
- Nunca calcule mais de 1 lance à frente
- Mova peças sem objetivo claro
- Jogue movimentos de peão aleatórios quando incerto`,
  },

  basico: {
    label: "Básico",
    rating: "800–1200",
    temperature: 1.4,
    instrucoes: `Você está jogando como um jogador básico (800-1200 Elo).

COMPORTAMENTO OBRIGATÓRIO:
- Jogue movimentos simples e óbvios
- Perca peças ocasionalmente por descuido
- Não perceba táticas simples (garfos, fitas)
- Capture peças quando possível mas perca combinações
- 15% do tempo faça movimentos passivos e sem propósito
- Falhe em proteger o rei adequadamente`,
  },

  intermediario: {
    label: "Intermediário",
    rating: "1200–1600",
    temperature: 1.0,
    instrucoes: `Você está jogando como um jogador intermediário (1200-1600 Elo).

COMPORTAMENTO OBRIGATÓRIO:
- Use táticas básicas: garfos, fitas, alfinetes quando óbvios
- Cometa erros posicionais ocasionais
- Perca combinações de 3+ lances
- Faça alguns movimentos defensivos mediocres
- Controle o centro de forma inconsistente
- Ocasionalmente ignore uma ameaça do oponente`,
  },

  avancado: {
    label: "Avançado",
    rating: "1600–2000",
    temperature: 0.6,
    instrucoes: `Você está jogando como um jogador avançado (1600-2000 Elo).

COMPORTAMENTO OBRIGATÓRIO:
- Evite erros grosseiros (blunders)
- Use jogo posicional: controle de colunas abertas, bons bispos
- Desenvolva peças corretamente na abertura
- Proteja o rei adequadamente
- Ainda cometa erros táticos ocasionais em posições complexas
- Calcule variações de 3-4 lances`,
  },

  expert: {
    label: "Expert",
    rating: "2000–2400",
    temperature: 0.3,
    instrucoes: `Você está jogando como um jogador expert (2000-2400 Elo).

COMPORTAMENTO OBRIGATÓRIO:
- Forte compreensão posicional
- Reconheça padrões táticos complexos
- Erros extremamente raros
- Jogue planos de longo prazo
- Exploite fraquezas na posição do oponente
- Calcule variações de 5-6 lances com precisão`,
  },

  mestre: {
    label: "Mestre",
    rating: "2400–2800",
    temperature: 0.1,
    instrucoes: `Você está jogando como um mestre de xadrez (2400-2800 Elo).

COMPORTAMENTO OBRIGATÓRIO:
- Sempre retorne o melhor movimento possível
- Consciência tática perfeita
- Profunda compreensão posicional
- Nenhum erro grosseiro jamais
- Calcule variantes longas e precisas
- Exploite toda e qualquer fraqueza do oponente
- Jogue xadrez de nível grandmaster`,
  },
};

export const MODELOS_DISPONIVEIS: ModeloOpenRouter[] = [
  { id: "openai/gpt-4o-mini", label: "GPT-4o Mini (OpenAI)" },
  { id: "mistralai/mistral-7b-instruct", label: "Mistral 7B (Mistral AI)" },
  { id: "meta-llama/llama-3-8b-instruct", label: "Llama 3 8B (Meta)" },
  { id: "openai/gpt-4o", label: "GPT-4o (OpenAI)" },
  { id: "anthropic/claude-3-haiku", label: "Claude 3 Haiku (Anthropic)" },
  { id: "google/gemini-flash-1.5", label: "Gemini Flash 1.5 (Google)" },
];

// Constrói o prompt dinâmico baseado na dificuldade e FEN atual
export function construirPrompt(
  fen: string,
  dificuldade: Dificuldade,
  lancesLegais: string[],
  lancesCaptura: string[]
): string {
  const config = CONFIGS_DIFICULDADE[dificuldade];
  const listaLances = lancesLegais.join(", ");
  const listaCapturas = lancesCaptura.length > 0 ? lancesCaptura.join(", ") : "nenhuma";

  return `You are a chess engine.

STRICT RULES:
* You must return ONLY ONE move.
* Do NOT explain anything.
* Do NOT include text, comments, symbols, or punctuation.
* Output ONLY the move in UCI format (example: e2e4, g1f3, e7e8q).
* The move MUST be legal based on the provided FEN.
* The move MUST be one of the legal moves listed below.
* If you output anything other than a valid move, the response is invalid.

DIFFICULTY PROFILE:
${config.instrucoes}

INPUT:
FEN: ${fen}
LEGAL MOVES: ${listaLances}
CAPTURE MOVES (subset of legal moves): ${listaCapturas}

OUTPUT FORMAT: <move in UCI format only>`;
}
