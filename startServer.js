import { TradingPriceServer } from "./src/server/tradingPriceServer.js";

// Start the trading price server
const server = new TradingPriceServer(8080);

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down server...");
  server.stop();
  process.exit(0);
});
