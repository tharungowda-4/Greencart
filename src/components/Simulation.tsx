import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export default function Simulation() {
  const [parameters, setParameters] = useState({
    availableDrivers: 3,
    routeStartTime: "09:00",
    maxHoursPerDriver: 8,
  });
  const [isRunning, setIsRunning] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);

  const runSimulation = useMutation(api.simulation.runSimulation);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunning(true);

    try {
      const result = await runSimulation(parameters);
      setLastResult(result);
      toast.success("Simulation completed successfully!");
    } catch (error) {
      toast.error("Failed to run simulation");
      console.error(error);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Delivery Simulation</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Simulation Form */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Simulation Parameters
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Available Drivers
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={parameters.availableDrivers}
                onChange={(e) =>
                  setParameters({
                    ...parameters,
                    availableDrivers: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Route Start Time
              </label>
              <input
                type="time"
                value={parameters.routeStartTime}
                onChange={(e) =>
                  setParameters({
                    ...parameters,
                    routeStartTime: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Hours per Driver per Day
              </label>
              <input
                type="number"
                min="4"
                max="12"
                value={parameters.maxHoursPerDriver}
                onChange={(e) =>
                  setParameters({
                    ...parameters,
                    maxHoursPerDriver: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={isRunning}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isRunning ? "Running Simulation..." : "Run Simulation"}
            </button>
          </form>
        </div>

        {/* Simulation Results */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Latest Simulation Results
          </h3>
          
          {lastResult ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">
                    ₹{lastResult.totalProfit.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-600">Total Profit</p>
                </div>
                
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">
                    {lastResult.efficiencyScore.toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600">Efficiency Score</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-xl font-bold text-green-600">
                    {lastResult.onTimeDeliveries}
                  </p>
                  <p className="text-sm text-gray-600">On-Time</p>
                </div>
                
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-xl font-bold text-red-600">
                    {lastResult.lateDeliveries}
                  </p>
                  <p className="text-sm text-gray-600">Late</p>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <h4 className="font-medium text-gray-800 mb-2">Fuel Costs</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Base Cost:</span>
                    <span>₹{lastResult.fuelCostBreakdown.baseCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Traffic Surcharge:</span>
                    <span>₹{lastResult.fuelCostBreakdown.trafficSurcharge.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-medium border-t pt-2">
                    <span>Total:</span>
                    <span>₹{lastResult.fuelCostBreakdown.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-xs text-gray-500">
                Simulation run at: {new Date(lastResult.timestamp).toLocaleString()}
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No simulation results yet. Run a simulation to see results here.
            </p>
          )}
        </div>
      </div>

      {/* Simulation Rules */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Simulation Rules & Logic
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-800 mb-2">Penalties & Bonuses</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Late Delivery Penalty: ₹50 if delivery time &gt; base time + 10 min</li>
              <li>• High-Value Bonus: +10% for orders &gt; ₹1000 delivered on-time</li>
              <li>• Driver Fatigue: &gt;8 hrs/day → 30% speed decrease next day</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-800 mb-2">Fuel Cost Calculation</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Base Cost: ₹5 per kilometer</li>
              <li>• High Traffic Surcharge: +₹2 per kilometer</li>
              <li>• Traffic affects delivery time (High: +20%, Medium: +10%)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
