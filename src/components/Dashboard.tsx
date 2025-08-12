import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function Dashboard() {
  const kpis = useQuery(api.simulation.getLatestKPIs);

  if (!kpis) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totalDeliveries = kpis.onTimeDeliveries + kpis.lateDeliveries;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            Total Profit
          </h3>
          <p className="text-3xl font-bold text-green-600 mt-2">
            ₹{kpis.totalProfit.toFixed(2)}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            Efficiency Score
          </h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            {kpis.efficiencyScore.toFixed(1)}%
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            On-Time Deliveries
          </h3>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {kpis.onTimeDeliveries}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            Late Deliveries
          </h3>
          <p className="text-3xl font-bold text-red-600 mt-2">
            {kpis.lateDeliveries}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delivery Performance Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Delivery Performance
          </h3>
          {totalDeliveries > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">On-Time</span>
                <span className="text-sm font-medium text-green-600">
                  {kpis.onTimeDeliveries} ({((kpis.onTimeDeliveries / totalDeliveries) * 100).toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{
                    width: `${(kpis.onTimeDeliveries / totalDeliveries) * 100}%`,
                  }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Late</span>
                <span className="text-sm font-medium text-red-600">
                  {kpis.lateDeliveries} ({((kpis.lateDeliveries / totalDeliveries) * 100).toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-red-500 h-3 rounded-full"
                  style={{
                    width: `${(kpis.lateDeliveries / totalDeliveries) * 100}%`,
                  }}
                ></div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No delivery data available. Run a simulation to see results.
            </p>
          )}
        </div>

        {/* Fuel Cost Breakdown */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Fuel Cost Breakdown
          </h3>
          {kpis.fuelCostBreakdown.total > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Base Cost</span>
                <span className="text-sm font-medium">
                  ₹{kpis.fuelCostBreakdown.baseCost.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-500 h-3 rounded-full"
                  style={{
                    width: `${(kpis.fuelCostBreakdown.baseCost / kpis.fuelCostBreakdown.total) * 100}%`,
                  }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Traffic Surcharge</span>
                <span className="text-sm font-medium text-orange-600">
                  ₹{kpis.fuelCostBreakdown.trafficSurcharge.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-orange-500 h-3 rounded-full"
                  style={{
                    width: `${(kpis.fuelCostBreakdown.trafficSurcharge / kpis.fuelCostBreakdown.total) * 100}%`,
                  }}
                ></div>
              </div>
              
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-800">Total</span>
                  <span className="text-sm font-bold">
                    ₹{kpis.fuelCostBreakdown.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No fuel cost data available. Run a simulation to see results.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
