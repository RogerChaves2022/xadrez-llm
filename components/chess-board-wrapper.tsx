"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

// STEP 1: Dynamic import com ssr: false
const Chessboard = dynamic(
  () =>
    import("react-chessboard").then((mod) => {
      return mod.Chessboard;
    }),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-square bg-zinc-800 rounded-lg flex items-center justify-center animate-pulse">
        <Loader2 className="h-8 w-8 text-zinc-600 animate-spin" />
      </div>
    ),
  }
);

export type PieceDropHandler = (args: {
  piece: { isSparePiece: boolean; position: string; pieceType: string };
  sourceSquare: string;
  targetSquare: string | null;
}) => boolean;

interface ChessBoardWrapperProps {
  fen: string;
  onPieceDrop: PieceDropHandler;
  disabled: boolean;
  ultimoLance?: { from: string; to: string } | null;
  loading: boolean;
}

export function ChessBoardWrapper({
  fen,
  onPieceDrop,
  disabled,
  ultimoLance,
  loading,
}: ChessBoardWrapperProps) {
  // STEP 2: Mounted state
  const [mounted, setMounted] = useState(false);

  // STEP 3: Force board size com responsive logic
  const [boardSize, setBoardSize] = useState(320);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const updateSize = () => {
      const size = Math.min(window.innerWidth - 32, 420);
      setBoardSize(size);
    };

    updateSize();
    window.addEventListener("resize", updateSize);

    return () => window.removeEventListener("resize", updateSize);
  }, [mounted]);

  // STEP 7: Capture runtime errors
  useEffect(() => {
    if (!mounted) return;
    window.onerror = (msg, url, line, col, error) => {
      console.error(`[Chessboard Error] ${msg}`, { url, line, col, error });
      return false;
    };
  }, [mounted]);

  const squareStyles = ultimoLance
    ? {
        [ultimoLance.from]: { backgroundColor: "rgba(255, 214, 10, 0.4)" },
        [ultimoLance.to]: { backgroundColor: "rgba(255, 214, 10, 0.5)" },
      }
    : {};

  // STEP 2 + 6: Aguarda mounted antes de renderizar
  if (!mounted) {
    return (
      <div className="w-full aspect-square bg-zinc-800 rounded-lg flex items-center justify-center animate-pulse">
        <Loader2 className="h-8 w-8 text-zinc-600 animate-spin" />
      </div>
    );
  }

  // STEP 4: Fix layout issues - container com tamanho definido
  return (
    <div className="flex justify-center items-center w-full">
      <div className="w-full max-w-[420px]">
        <div
          className="relative w-full overflow-hidden"
          style={{ width: `${boardSize}px`, aspectRatio: "1", margin: "0 auto" }}
        >
          {/* Overlay enquanto a IA está pensando */}
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 rounded-lg backdrop-blur-sm">
              <Loader2 className="h-10 w-10 text-yellow-400 animate-spin" />
              <p className="mt-3 text-sm text-yellow-300 font-medium">IA pensando...</p>
            </div>
          )}

          <Chessboard
            options={{
              position: fen,
              onPieceDrop,
              allowDragging: !disabled,
              squareStyles,
              boardStyle: {
                borderRadius: "8px",
                boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
              },
              darkSquareStyle: { backgroundColor: "#4a7c59" },
              lightSquareStyle: { backgroundColor: "#f0d9b5" },
            }}
          />
        </div>
      </div>
    </div>
  );
}
