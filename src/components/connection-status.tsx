"use client";

interface ConnectionStatusProps {
  isConnected: boolean;
}

export function ConnectionStatus({ isConnected }: ConnectionStatusProps) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ${
        isConnected
          ? "bg-green-500/15 text-green-600 ring-green-500/20"
          : "bg-red-500/15 text-red-600 ring-red-500/20"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isConnected ? "bg-green-400 animate-pulse" : "bg-red-400"
        }`}
      />
      <span className="hidden sm:inline">
        {isConnected ? "Conectado" : "Reconectando..."}
      </span>
    </div>
  );
}
