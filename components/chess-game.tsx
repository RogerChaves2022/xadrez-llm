"use client";

// Componente principal do jogo de xadrez
// Gerencia todo o estado: partida, FEN, dificuldade, modelo, lances e loading

import { useCallback, useEffect, useRef, useState } from "react";
import { Chess, Square } from "chess.js";
import { Dificuldade, RegistroLance } from "@/lib/types";
import { obterLanceIA } from "@/lib/openrouter";
import { ChessBoardWrapper, PieceDropHandler } from "@/components/chess-board-wrapper";
import { GameControls, GameStatus } from "@/components/game-controls";
import { MoveHistory } from "@/components/move-history";

const FEN_INICIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const MODEL_PADRAO = "openai/gpt-4o-mini";
const DIFICULDADE_PADRAO: Dificuldade = "intermediario";

// Lê a chave de API salva no localStorage
function lerApiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem("openrouter_api_key") ?? "";
}

// Salva a chave de API no localStorage
function salvarApiKey(chave: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("openrouter_api_key", chave);
}

export function ChessGame() {
  // Instância chess.js mantida em ref para mutação direta sem re-renders extras
  const gameRef = useRef<Chess>(new Chess());

  const [fen, setFen] = useState<string>(FEN_INICIAL);
  const [dificuldade, setDificuldade] = useState<Dificuldade>(DIFICULDADE_PADRAO);
  const [modelo, setModelo] = useState<string>(MODEL_PADRAO);
  const [apiKey, setApiKey] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [erro, setErro] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [historico, setHistorico] = useState<RegistroLance[]>([]);
  const [ultimoLance, setUltimoLance] = useState<{ from: string; to: string } | null>(null);
  const [gameOver, setGameOver] = useState<boolean>(false);

  // Carrega a chave salva ao montar o componente
  useEffect(() => {
    setApiKey(lerApiKey());
  }, []);

  // Persiste a chave no localStorage quando alterada
  const handleSetApiKey = useCallback((chave: string) => {
    setApiKey(chave);
    salvarApiKey(chave);
  }, []);

  // Verifica fim de jogo e atualiza status; retorna true se o jogo acabou
  function verificarFimDeJogo(game: Chess): boolean {
    if (game.isCheckmate()) {
      const vencedor = game.turn() === "w" ? "Pretas vencem" : "Brancas vencem";
      setStatusMsg(`Xeque-mate! ${vencedor}.`);
      setGameOver(true);
      return true;
    }
    if (game.isDraw()) {
      const motivo = game.isStalemate()
        ? "Rei afogado"
        : game.isInsufficientMaterial()
        ? "Material insuficiente"
        : game.isThreefoldRepetition()
        ? "Repetição de posição"
        : "50 lances sem captura";
      setStatusMsg(`Empate! (${motivo})`);
      setGameOver(true);
      return true;
    }
    return false;
  }

  // Adiciona um lance ao histórico formatado (notação SAN)
  function adicionarAoHistorico(san: string, turno: "w" | "b", numLance: number) {
    setHistorico((prev) => {
      if (turno === "w") {
        // Lance das brancas: cria nova linha no histórico
        return [...prev, { numero: numLance, brancas: san }];
      } else {
        // Lance das pretas: completa a última linha ou cria nova
        const novo = [...prev];
        const ultima = novo[novo.length - 1];
        if (ultima && ultima.pretas === undefined) {
          novo[novo.length - 1] = { ...ultima, pretas: san };
        } else {
          novo.push({ numero: numLance, pretas: san });
        }
        return novo;
      }
    });
  }

  // Executa o lance da IA (chamado após o lance do jogador)
  const fazerLanceIA = useCallback(
    async (game: Chess) => {
      if (!apiKey.trim()) {
        setErro("Insira sua chave da API do OpenRouter para a IA jogar.");
        return;
      }

      setLoading(true);
      setErro("");
      setStatusMsg("IA pensando...");

      const fenAtual = game.fen();
      const movimentosLegais = game.moves({ verbose: true });
      const lancesLegais = movimentosLegais.map((movimento) => {
        const promocao = movimento.promotion ?? "";
        return `${movimento.from}${movimento.to}${promocao}`.toLowerCase();
      });
      // Lista separada para destacar capturas no prompt da IA
      const lancesCaptura = movimentosLegais
        .filter((movimento) => Boolean(movimento.captured))
        .map((movimento) => {
          const promocao = movimento.promotion ?? "";
          return `${movimento.from}${movimento.to}${promocao}`.toLowerCase();
        });

      try {
        const resultado = await obterLanceIA(
          fenAtual,
          dificuldade,
          modelo,
          apiKey,
          lancesLegais,
          lancesCaptura
        );

        const turnoAntes = game.turn();
        const numLance = game.moveNumber();

        if (resultado.lance) {
          // Lance válido recebido: aplica no jogo
          const lance = resultado.lance;
          const movimento = game.move({
            from: lance.slice(0, 2) as Square,
            to: lance.slice(2, 4) as Square,
            promotion: (lance[4] as "q" | "r" | "b" | "n") || "q",
          });

          if (movimento) {
            setUltimoLance({ from: lance.slice(0, 2), to: lance.slice(2, 4) });
            setFen(game.fen());
            adicionarAoHistorico(movimento.san, turnoAntes, numLance);
            if (!verificarFimDeJogo(game)) setStatusMsg("");
          }
        } else {
          // Fallback: lance aleatório quando IA não retornar lance válido
          const movimentosLegais = game.moves({ verbose: true });
          if (movimentosLegais.length > 0) {
            const aleatorio =
              movimentosLegais[Math.floor(Math.random() * movimentosLegais.length)];

            game.move(aleatorio);
            setUltimoLance({ from: aleatorio.from, to: aleatorio.to });
            setFen(game.fen());
            adicionarAoHistorico(aleatorio.san, turnoAntes, numLance);
            if (!verificarFimDeJogo(game)) setStatusMsg("");

            setErro(
              `Lance aleatório usado como fallback. ${resultado.erro ?? "Resposta inválida."}`
            );
          }
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Erro desconhecido";
        setErro(msg);
        setStatusMsg("");
      } finally {
        setLoading(false);
      }
    },
    [apiKey, dificuldade, modelo]
  );

  // Handler executado quando o jogador arrasta uma peça no tabuleiro
  // Usa a API do react-chessboard v5: { sourceSquare, targetSquare }
  const handlePieceDrop = useCallback<PieceDropHandler>(
    ({ sourceSquare, targetSquare }) => {
      if (loading || gameOver) return false;
      if (!targetSquare) return false;

      const game = gameRef.current;
      const from = sourceSquare as Square;
      const to = targetSquare as Square;

      // Jogador controla somente as brancas
      if (game.turn() !== "w") return false;

      try {
        const turnoAntes = game.turn();
        const numLance = game.moveNumber();

        const movimento = game.move({ from, to, promotion: "q" });
        if (!movimento) return false;

        setUltimoLance({ from, to });
        setFen(game.fen());
        adicionarAoHistorico(movimento.san, turnoAntes, numLance);
        if (verificarFimDeJogo(game)) return true;

        // Dispara o lance da IA de forma assíncrona
        fazerLanceIA(game);
        return true;
      } catch {
        return false;
      }
    },
    [loading, gameOver, fazerLanceIA]
  );

  // Reinicia o jogo para a posição inicial
  const handleReiniciar = useCallback(() => {
    gameRef.current = new Chess();
    setFen(FEN_INICIAL);
    setHistorico([]);
    setUltimoLance(null);
    setErro("");
    setStatusMsg("");
    setGameOver(false);
    setLoading(false);
  }, []);

  const turnoAtual = gameRef.current.turn();

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-4">
        {/* Título */}
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            ♟ Xadrez com IA
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Você joga com as peças brancas
          </p>
        </div>

        <GameStatus
          dificuldade={dificuldade}
          loading={loading}
          statusMsg={statusMsg}
          erro={erro}
          turno={turnoAtual}
          gameOver={gameOver}
        />

        {/* Tabuleiro de xadrez */}
        <ChessBoardWrapper
          fen={fen}
          onPieceDrop={handlePieceDrop}
          disabled={loading || gameOver || turnoAtual !== "w"}
          ultimoLance={ultimoLance}
          loading={loading}
        />

        {/* Histórico de lances */}
        <MoveHistory historico={historico} />

        {/* Controles e configurações */}
        <GameControls
          dificuldade={dificuldade}
          setDificuldade={setDificuldade}
          modelo={modelo}
          setModelo={setModelo}
          apiKey={apiKey}
          setApiKey={handleSetApiKey}
          onReiniciar={handleReiniciar}
          loading={loading}
          statusMsg={statusMsg}
          erro={erro}
          turno={turnoAtual}
          gameOver={gameOver}
        />

        {/* Rodapé */}
        <p className="text-center text-xs text-zinc-700 pb-4">
          Powered by OpenRouter • Sem backend • 100% client-side
        </p>
      </div>
    </div>
  );
}
