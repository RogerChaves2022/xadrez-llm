"use client";

// Painel de controles do jogo: dificuldade, modelo, chave de API e restart

import { Dificuldade } from "@/lib/types";
import { CONFIGS_DIFICULDADE, MODELOS_DISPONIVEIS } from "@/lib/difficulty";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, Cpu, Key, Zap, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface GameControlsProps {
  dificuldade: Dificuldade;
  setDificuldade: (d: Dificuldade) => void;
  modelo: string;
  setModelo: (m: string) => void;
  apiKey: string;
  setApiKey: (k: string) => void;
  onReiniciar: () => void;
  loading: boolean;
  statusMsg: string;
  erro: string;
  turno: "w" | "b";
  gameOver: boolean;
}

interface GameStatusProps {
  dificuldade: Dificuldade;
  loading: boolean;
  statusMsg: string;
  erro: string;
  turno: "w" | "b";
  gameOver: boolean;
}

const COR_DIFICULDADE: Record<Dificuldade, string> = {
  iniciante: "bg-green-500/20 text-green-400 border-green-500/30",
  basico: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  intermediario: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  avancado: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  expert: "bg-red-500/20 text-red-400 border-red-500/30",
  mestre: "bg-purple-500/20 text-purple-400 border-purple-500/30",
};

export function GameStatus({
  dificuldade,
  loading,
  statusMsg,
  erro,
  turno,
  gameOver,
}: GameStatusProps) {
  const configAtual = CONFIGS_DIFICULDADE[dificuldade];

  return (
    <Card className="border-zinc-700 bg-zinc-900">
      <CardContent className="pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {loading ? (
              <>
                <div className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse" />
                <span className="text-sm text-yellow-400 font-medium">{statusMsg}</span>
              </>
            ) : gameOver ? (
              <>
                <div className="h-2 w-2 rounded-full bg-red-400" />
                <span className="text-sm text-red-400 font-medium">{statusMsg}</span>
              </>
            ) : (
              <>
                <div
                  className={`h-2 w-2 rounded-full ${
                    turno === "w" ? "bg-white" : "bg-zinc-800 border border-zinc-400"
                  }`}
                />
                <span className="text-sm text-zinc-300 font-medium">
                  {turno === "w" ? "Sua vez (Brancas)" : "Vez das Pretas"}
                </span>
              </>
            )}
          </div>

          <Badge
            className={`text-xs border ${COR_DIFICULDADE[dificuldade]}`}
            variant="outline"
          >
            {configAtual.label} • {configAtual.rating}
          </Badge>
        </div>

        {erro && (
          <p className="mt-2 text-xs text-red-400 bg-red-950/50 rounded px-2 py-1 border border-red-900">
            ⚠ {erro}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function GameControls({
  dificuldade,
  setDificuldade,
  modelo,
  setModelo,
  apiKey,
  setApiKey,
  onReiniciar,
  loading,
  statusMsg,
  erro,
  turno,
  gameOver,
}: GameControlsProps) {
  const [mostrarChave, setMostrarChave] = useState(false);

  return (
    <div className="w-full space-y-3">
      {/* Configurações */}
      <Card className="border-zinc-700 bg-zinc-900">
        <CardHeader className="pb-2 pt-4">
          <CardTitle className="text-sm text-zinc-300 flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-400" />
            Configurações
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pb-4">
          {/* Seletor de dificuldade */}
          <div className="space-y-1.5">
            <Label className="text-xs text-zinc-400">Dificuldade</Label>
            <Select
              value={dificuldade}
              onValueChange={(v) => setDificuldade(v as Dificuldade)}
              disabled={loading}
            >
              <SelectTrigger className="bg-zinc-800 border-zinc-600 text-zinc-200 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-600">
                {(Object.keys(CONFIGS_DIFICULDADE) as Dificuldade[]).map((d) => (
                  <SelectItem
                    key={d}
                    value={d}
                    className="text-zinc-200 focus:bg-zinc-700 focus:text-white"
                  >
                    <span className="flex items-center gap-2">
                      {CONFIGS_DIFICULDADE[d].label}
                      <span className="text-xs text-zinc-500">
                        {CONFIGS_DIFICULDADE[d].rating}
                      </span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Seletor de modelo */}
          <div className="space-y-1.5">
            <Label className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Cpu className="h-3 w-3" />
              Modelo de IA
            </Label>
            <Select
              value={modelo}
              onValueChange={(valor) => {
                if (valor) {
                  setModelo(valor);
                }
              }}
              disabled={loading}
            >
              <SelectTrigger className="bg-zinc-800 border-zinc-600 text-zinc-200 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-600">
                {MODELOS_DISPONIVEIS.map((m) => (
                  <SelectItem
                    key={m.id}
                    value={m.id}
                    className="text-zinc-200 focus:bg-zinc-700 focus:text-white"
                  >
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Campo da chave API */}
          <div className="space-y-1.5">
            <Label className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Key className="h-3 w-3" />
              Chave OpenRouter API
            </Label>
            <div className="relative">
              <Input
                type={mostrarChave ? "text" : "password"}
                placeholder="sk-or-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="bg-zinc-800 border-zinc-600 text-zinc-200 placeholder:text-zinc-600 h-9 pr-9 font-mono text-xs"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setMostrarChave(!mostrarChave)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                aria-label={mostrarChave ? "Ocultar chave" : "Mostrar chave"}
              >
                {mostrarChave ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <p className="text-xs text-zinc-600">
              Chave salva no navegador. Obtenha em{" "}
              <span className="text-zinc-500">openrouter.ai/keys</span>
            </p>
          </div>

          {/* Botão de reiniciar */}
          <Button
            onClick={onReiniciar}
            disabled={loading}
            variant="outline"
            className="w-full h-9 border-zinc-600 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 hover:text-white"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reiniciar Partida
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
