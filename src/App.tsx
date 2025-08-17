import "./App.css";
import TradingDashboard from "./TradingDashboard";
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'; 

ModuleRegistry.registerModules([AllCommunityModule]);

function App() {
  return (
    <>
      <TradingDashboard />
    </>
  );
}

export default App;
