import { useState, useEffect } from "react";
import type { TradingRowData } from "./types/Market";

export const useTradingPrices = (wsUrl = "ws://localhost:8080") => {
  const [connected, setConnected] = useState(false);
  const [prices, setPrices] = useState<Record<string, TradingRowData>>({});
  const [lastChangedSymbol, setLastChangedSymbol] = useState<string | null>(
    null
  );

  useEffect(() => {
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setConnected(true);
      socket.send(JSON.stringify({ type: "subscribe" }));
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      console.log("message", message);

      if (message.type === "price_update") {
        setPrices((prev) => ({
          ...prev,
          [message.symbol]: message.data,
        }));
        setLastChangedSymbol(message.symbol);
      }
    };

    socket.onclose = () => setConnected(false);

    return () => socket.close();
  }, [wsUrl]);

  return { prices, connected, lastChangedSymbol };
};
