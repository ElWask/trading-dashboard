import { WebSocketServer } from "ws";

export class TradingPriceServer {
  constructor(port = 8080) {
    this.server = new WebSocketServer({ port });
    this.clients = new Set();
    this.instruments = this.initializeInstruments();
    this.priceIntervals = new Map();

    console.log(`Trading Price Server running on ws://localhost:${port}`);
    this.setupServer();
    this.startPriceUpdates();
  }

  initializeInstruments() {
    return {
      EURUSD: { bid: 1.085, ask: 1.0852, volume: 1500000, volatility: 0.0001 },
      GBPUSD: { bid: 1.265, ask: 1.2652, volume: 1200000, volatility: 0.0002 },
      USDJPY: { bid: 149.85, ask: 149.87, volume: 980000, volatility: 0.001 },
      AAPL: { bid: 185.5, ask: 185.52, volume: 2500000, volatility: 0.002 },
      GOOGL: { bid: 2750.0, ask: 2750.5, volume: 850000, volatility: 0.003 },
      TSLA: { bid: 245.8, ask: 245.9, volume: 1800000, volatility: 0.005 },
      "BTC/USD": {
        bid: 42500.0,
        ask: 42520.0,
        volume: 125000,
        volatility: 0.01,
      },
      "ETH/USD": {
        bid: 2580.0,
        ask: 2582.0,
        volume: 450000,
        volatility: 0.008,
      },
    };
  }

  setupServer() {
    this.server.on("connection", (socket, request) => {
      console.log(`Client connected from ${request.socket.remoteAddress}`);
      this.clients.add(socket);

      this.sendAllPrices(socket);

      socket.on("message", (message) => {
        try {
          const data = JSON.parse(message);
          this.handleClientMessage(socket, data);
        } catch (error) {
          console.error("Invalid message from client:", error);
        }
      });

      socket.on("close", () => {
        console.log("Client disconnected");
        this.clients.delete(socket);
      });

      socket.on("error", (error) => {
        console.error("WebSocket error:", error);
        this.clients.delete(socket);
      });
    });
  }

  handleClientMessage(socket, data) {
    switch (data.type) {
      case "subscribe":
        socket.subscribedSymbols =
          data.symbols || Object.keys(this.instruments);
        console.log(
          `Client subscribed to: ${socket.subscribedSymbols.join(", ")}`
        );
        break;
      case "unsubscribe":
        socket.subscribedSymbols = [];
        console.log("Client unsubscribed from all symbols");
        break;
      case "ping":
        socket.send(JSON.stringify({ type: "pong", timestamp: Date.now() }));
        break;
    }
  }

  startPriceUpdates() {
    Object.keys(this.instruments).forEach((symbol) => {
      const frequency = this.getUpdateFrequency(symbol);

      this.priceIntervals.set(
        symbol,
        setInterval(() => {
          this.updatePrice(symbol);
          this.broadcastPrice(symbol);
        }, frequency)
      );
    });
  }

  getUpdateFrequency(symbol) {
    const frequencies = {
      EURUSD: 1000,
      GBPUSD: 150,
      USDJPY: 200,
      AAPL: 500,
      GOOGL: 750,
      TSLA: 300,
      "BTC/USD": 250,
      "ETH/USD": 400,
    };
    return frequencies[symbol] || 1000;
  }

  updatePrice(symbol) {
    const instrument = this.instruments[symbol];
    const volatility = instrument.volatility;

    const change = (Math.random() - 0.5) * 2 * volatility;
    const midPrice = (instrument.bid + instrument.ask) / 2;
    const newMidPrice = midPrice * (1 + change);

    const spread = newMidPrice * (0.001 + Math.random() * 0.004);

    instrument.bid = parseFloat(
      (newMidPrice - spread / 2).toFixed(this.getPrecision(symbol))
    );
    instrument.ask = parseFloat(
      (newMidPrice + spread / 2).toFixed(this.getPrecision(symbol))
    );
    instrument.volume += Math.floor(Math.random() * 10000);
    instrument.timestamp = Date.now();
  }

  getPrecision(symbol) {
    const precisions = {
      EURUSD: 4,
      GBPUSD: 4,
      USDJPY: 2,
      AAPL: 2,
      GOOGL: 2,
      TSLA: 2,
      "BTC/USD": 2,
      "ETH/USD": 2,
    };
    return precisions[symbol] || 2;
  }

  broadcastPrice(symbol) {
    const priceData = {
      type: "price_update",
      symbol: symbol,
      data: {
        ...this.instruments[symbol],
        spread: parseFloat(
          (this.instruments[symbol].ask - this.instruments[symbol].bid).toFixed(
            this.getPrecision(symbol)
          )
        ),
      },
    };

    this.clients.forEach((socket) => {
      if (socket.readyState === WebSocket.OPEN) {
        const subscribedSymbols =
          socket.subscribedSymbols || Object.keys(this.instruments);
        if (subscribedSymbols.includes(symbol)) {
          socket.send(JSON.stringify(priceData));
        }
      }
    });
  }

  sendAllPrices(socket) {
    Object.keys(this.instruments).forEach((symbol) => {
      const priceData = {
        type: "price_update",
        symbol: symbol,
        data: {
          ...this.instruments[symbol],
          spread: parseFloat(
            (
              this.instruments[symbol].ask - this.instruments[symbol].bid
            ).toFixed(this.getPrecision(symbol))
          ),
        },
      };
      socket.send(JSON.stringify(priceData));
    });
  }

  stop() {
    this.priceIntervals.forEach((interval) => clearInterval(interval));
    this.server.close();
    console.log("Trading Price Server stopped");
  }
}
