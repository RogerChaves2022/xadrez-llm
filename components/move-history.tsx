"use client";

// Histórico de lances da partida com notação SAN

import { RegistroLance } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";

interface MoveHistoryProps {
  historico: RegistroLance[];
}

export function MoveHistory({ historico }: MoveHistoryProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Rola apenas o container interno do histórico para evitar scroll da página.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [historico]);

  if (historico.length === 0) {
    return (
      <Card className="border-zinc-700 bg-zinc-900">
        <CardHeader className="pb-2 pt-4">
          <CardTitle className="text-sm text-zinc-300 flex items-center gap-2">
            <History className="h-4 w-4 text-zinc-500" />
            Histórico de Lances
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <p className="text-xs text-zinc-600 text-center py-4">
            Nenhum lance ainda. Mova uma peça para começar!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-zinc-700 bg-zinc-900">
      <CardHeader className="pb-2 pt-4">
        <CardTitle className="text-sm text-zinc-300 flex items-center gap-2">
          <History className="h-4 w-4 text-zinc-500" />
          Histórico de Lances
          <span className="text-xs text-zinc-600 ml-auto font-normal">
            {historico.length} lances
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-4 px-3">
        <div ref={containerRef} className="max-h-32 overflow-y-auto rounded">
          <div className="grid grid-cols-[2rem_1fr_1fr] gap-x-2 gap-y-0.5 text-xs">
            {/* Cabeçalho */}
            <div className="text-zinc-600 font-medium pb-1">#</div>
            <div className="text-zinc-600 font-medium pb-1">Brancas</div>
            <div className="text-zinc-600 font-medium pb-1">Pretas</div>

            {/* Lances */}
            {historico.map((registro) => (
              <Fragment key={registro.numero}>
                <div className="text-zinc-600 py-0.5">
                  {registro.numero}.
                </div>
                <div className="text-zinc-300 py-0.5 font-mono">
                  {registro.brancas ?? ""}
                </div>
                <div className="text-zinc-400 py-0.5 font-mono">
                  {registro.pretas ?? "..."}
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
