import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export default function History() {
  const history = useQuery(api.simulation.getHistory);

  if (!history) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Simulation History</h2>
      
      {history.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-sm border text-center">
          <div className="text-4xl mb-4">📈</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No Simulation History</h3>
          <p className="text-gray-600">
            Run your first simulation to see historical data and trends here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="px-6 py-4 border-b bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-800">Recent Simulations</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Profit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Efficiency
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    On-Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Late
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fuel Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Parameters
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {history.map((simulation) => (
                  <tr key={simulation._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(simulation.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <span className={`${simulation.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{simulation.totalProfit.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <span className={`font-medium ${
                          simulation.efficiencyScore >= 80 ? 'text-green-600' :
                          simulation.efficiencyScore >= 60 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {simulation.efficiencyScore.toFixed(1)}%
                        </span>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              simulation.efficiencyScore >= 80 ? 'bg-green-500' :
                              simulation.efficiencyScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${simulation.efficiencyScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                      {simulation.onTimeDeliveries}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                      {simulation.lateDeliveries}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{simulation.fuelCostBreakdown.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="space-y-1">
                        <div>Drivers: {simulation.parameters.availableDrivers}</div>
                        <div>Start: {simulation.parameters.routeStartTime}</div>
                        <div>Max Hours: {simulation.parameters.maxHoursPerDriver}h</div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Performance Trends */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance Trends</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Average Efficiency</span>
                <span className="font-medium text-blue-600">
                  {(history.reduce((sum, sim) => sum + sim.efficiencyScore, 0) / history.length).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Simulations</span>
                <span className="font-medium text-gray-800">{history.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Best Efficiency</span>
                <span className="font-medium text-green-600">
                  {Math.max(...history.map(sim => sim.efficiencyScore)).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Profit Analysis */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Profit Analysis</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Average Profit</span>
                <span className="font-medium text-green-600">
                  ₹{(history.reduce((sum, sim) => sum + sim.totalProfit, 0) / history.length).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Best Profit</span>
                <span className="font-medium text-green-600">
                  ₹{Math.max(...history.map(sim => sim.totalProfit)).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Profit</span>
                <span className="font-medium text-blue-600">
                  ₹{history.reduce((sum, sim) => sum + sim.totalProfit, 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Stats */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Delivery Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total On-Time</span>
                <span className="font-medium text-green-600">
                  {history.reduce((sum, sim) => sum + sim.onTimeDeliveries, 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Late</span>
                <span className="font-medium text-red-600">
                  {history.reduce((sum, sim) => sum + sim.lateDeliveries, 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Success Rate</span>
                <span className="font-medium text-blue-600">
                  {(() => {
                    const totalOnTime = history.reduce((sum, sim) => sum + sim.onTimeDeliveries, 0);
                    const totalDeliveries = history.reduce((sum, sim) => sum + sim.onTimeDeliveries + sim.lateDeliveries, 0);
                    return totalDeliveries > 0 ? ((totalOnTime / totalDeliveries) * 100).toFixed(1) : 0;
                  })()}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
