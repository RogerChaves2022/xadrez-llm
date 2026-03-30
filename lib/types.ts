// Tipos principais da aplicação de xadrez com IA

export type Dificuldade =
  | "iniciante"
  | "basico"
  | "intermediario"
  | "avancado"
  | "expert"
  | "mestre";

export type StatusJogo =
  | "aguardando"
  | "jogando"
  | "pensando"
  | "xeque_mate"
  | "empate"
  | "erro";

export interface ConfigDificuldade {
  label: string;
  rating: string;
  temperature: number;
  instrucoes: string;
}

export interface ModeloOpenRouter {
  id: string;
  label: string;
}

export interface RegistroLance {
  numero: number;
  brancas?: string;
  pretas?: string;
}

export interface RespostaIA {
  lance: string;
  tentativas: number;
}
