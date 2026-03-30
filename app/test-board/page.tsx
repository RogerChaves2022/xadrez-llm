"use client";

// STEP 8: Página de teste minimal para debug de renderização no mobile

import { useEffect, useState } from "react";
import { ChessBoardWrapper } from "@/components/chess-board-wrapper";
import { Chess } from "chess.js";

export default function TestBoardPage() {
  const [gameRef] = useState(() => new Chess());
  const [debugInfo, setDebugInfo] = useState<{
    windowWidth: number;
    windowHeight: number;
    isMobile: boolean;
    mounted: boolean;
  } | null>(null);

  useEffect(() => {
    setDebugInfo({
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      isMobile: window.innerWidth < 768,
      mounted: true,
    });

    const handleResize = () => {
      setDebugInfo({
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        isMobile: window.innerWidth < 768,
        mounted: true,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handlePieceDrop = ({ sourceSquare, targetSquare }: any) => {
    if (!targetSquare) return false;

    try {
      const move = gameRef.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: "q",
      });
      return !!move;
    } catch {
      return false;
    }
  };

  if (!debugInfo) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black text-white">
        <p>Iniciando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-center">Test Chessboard Render</h1>

        {/* Debug Info */}
        <div className="bg-zinc-800 p-4 rounded-lg mb-6 text-sm">
          <p>
            <span className="font-semibold">Window:</span> {debugInfo.windowWidth}x
            {debugInfo.windowHeight}
          </p>
          <p>
            <span className="font-semibold">Mobile:</span> {debugInfo.isMobile ? "✅ YES" : "❌ NO"}
          </p>
          <p>
            <span className="font-semibold">Mounted:</span> {debugInfo.mounted ? "✅ YES" : "❌ NO"}
          </p>
          <p className="mt-2 text-xs text-zinc-400">Se o teste renderiza abaixo, o layout está OK.</p>
        </div>

        {/* Test Fallback Render */}
        <div className="bg-red-900 text-white p-8 rounded-lg mb-6 text-center font-bold border-2 border-red-500">
          🟥 FALLBACK TEST RENDER
        </div>

        {/* Chessboard Test */}
        <div className="flex justify-center">
          <ChessBoardWrapper
            fen={gameRef.fen()}
            onPieceDrop={handlePieceDrop}
            disabled={false}
            loading={false}
          />
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-zinc-800 p-4 rounded-lg text-sm">
          <h3 className="font-bold mb-2">Debug Checklist:</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>Se o tabuleiro renderiza = ✅ Layout OK</li>
            <li>Se o tabuleiro NÃO renderiza = ❌ Layout Issue</li>
            <li>Se o fallback vermelho renderiza = Layout aguenta conteúdo</li>
            <li>Se ngrok não renderiza mas localhost sim = SSR issue</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
