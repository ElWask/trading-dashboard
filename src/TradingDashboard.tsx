import { useEffect, useMemo, useRef } from "react";
import { useTradingPrices } from "./useTradingPrices";
import { AgGridReact } from "ag-grid-react";
import type {
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
} from "ag-grid-community";
import type { TradingRowData } from "./types/Market";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

export const TradingDashboard = () => {
  const gridApiRef = useRef<GridApi | null>(null);
  const dataMapRef = useRef<Map<string, TradingRowData>>(new Map());
  const { prices, connected } = useTradingPrices();

  const colDefs = useMemo(
    () => [
      {
        headerName: "Symbol",
        field: "symbol",
        width: 150,
        cellStyle: { fontWeight: "bold" },
      },
      { headerName: "Bid", field: "bid", width: 150 },
      { headerName: "Ask", field: "ask", width: 150 },
      { headerName: "Spread", field: "spread", width: 150 },
      { headerName: "Volume", field: "volume", width: 150 },
    ],
    []
  );

  const onGridReady = (params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    gridApiRef.current.applyTransaction({ add: [] });
  };

  useEffect(() => {
    if (!gridApiRef.current) return;

    try {
      const updates: TradingRowData[] = [];
      const adds: TradingRowData[] = [];

      for (const [symbol, data] of Object.entries(prices)) {
        const newRow: TradingRowData = {
          symbol,
          bid: data.bid,
          ask: data.ask,
          spread: Number((data.ask - data.bid).toFixed(2)),
          volume: data.volume,
          timestamp: data.timestamp,
        };

        const prevRow = dataMapRef.current.get(symbol);

        if (!prevRow) {
          adds.push(newRow);
        } else if (
          prevRow.bid !== newRow.bid ||
          prevRow.ask !== newRow.ask ||
          prevRow.volume !== newRow.volume ||
          prevRow.timestamp !== newRow.timestamp
        ) {
          updates.push(newRow);
        }

        dataMapRef.current.set(symbol, newRow);
      }

      const tx: any = {};
      if (adds.length) tx.add = adds;
      if (updates.length) tx.update = updates;

      if (Object.keys(tx).length > 0) {
        gridApiRef.current.applyTransaction(tx);
      }
    } catch (error) {
      console.error("Grid update failed:", error);
    }
  }, [prices]);

  return (
    <div style={{ height: 500, width: 1000 }}>
      <h2>Status: {connected ? "🟢 Live" : "🔴 Offline"}</h2>
      <div className="ag-theme-alpine" style={{ height: 450, width: 780 }}>
        <AgGridReact
          rowData={Array.from(dataMapRef.current.values())}
          columnDefs={colDefs}
          onGridReady={onGridReady}
          getRowId={(params: GetRowIdParams) => params.data.symbol}
        />
      </div>
    </div>
  );
};

export default TradingDashboard;
