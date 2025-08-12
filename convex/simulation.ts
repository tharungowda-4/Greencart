import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

async function requireAuth(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Authentication required");
  }
  return userId;
}

export const runSimulation = mutation({
  args: {
    availableDrivers: v.number(),
    routeStartTime: v.string(),
    maxHoursPerDriver: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);

    // Get all pending orders
    const orders = await ctx.db.query("orders").collect();
    const pendingOrders = orders.filter(order => order.status === "pending");
    
    // Get drivers and routes
    const drivers = await ctx.db.query("drivers").collect();
    const routes = await ctx.db.query("routes").collect();
    const routeMap = new Map(routes.map(r => [r._id, r]));

    // Simulation logic
    let totalProfit = 0;
    let onTimeDeliveries = 0;
    let lateDeliveries = 0;
    let totalFuelCost = 0;
    let trafficSurcharge = 0;

    const availableDriversList = drivers.slice(0, args.availableDrivers);
    
    for (let i = 0; i < pendingOrders.length && i < availableDriversList.length; i++) {
      const order = pendingOrders[i];
      const driver = availableDriversList[i];
      const route = routeMap.get(order.routeId);
      
      if (!route) continue;

      // Calculate delivery time
      let deliveryTime = route.baseTimeMinutes;
      
      // Driver fatigue rule: >8 hrs/day → 30% speed decrease
      if (driver.currentShiftHours > 8) {
        deliveryTime *= 1.3;
      }

      // Traffic impact
      if (route.trafficLevel === "High") {
        deliveryTime *= 1.2;
      } else if (route.trafficLevel === "Medium") {
        deliveryTime *= 1.1;
      }

      // Determine if delivery is on time (base time + 10 min tolerance)
      const isOnTime = deliveryTime <= (route.baseTimeMinutes + 10);
      
      // Calculate profit for this order
      let orderProfit = order.valueRs;
      
      // High-value bonus: order > ₹1000 and on-time → +10% bonus
      if (order.valueRs > 1000 && isOnTime) {
        orderProfit *= 1.1;
      }
      
      // Late delivery penalty: ₹50 if late
      if (!isOnTime) {
        orderProfit -= 50;
        lateDeliveries++;
      } else {
        onTimeDeliveries++;
      }
      
      // Fuel cost calculation
      let fuelCost = route.distanceKm * 5; // Base: ₹5/km
      if (route.trafficLevel === "High") {
        const surcharge = route.distanceKm * 2; // +₹2/km surcharge
        fuelCost += surcharge;
        trafficSurcharge += surcharge;
      }
      
      totalFuelCost += fuelCost;
      orderProfit -= fuelCost;
      totalProfit += orderProfit;

      // Update order status
      await ctx.db.patch(order._id, {
        status: isOnTime ? "delivered" : "late",
        deliveryTimestamp: Date.now(),
        assignedDriverId: driver._id,
      });

      // Update driver hours
      await ctx.db.patch(driver._id, {
        currentShiftHours: driver.currentShiftHours + (deliveryTime / 60),
      });
    }

    // Calculate efficiency score
    const totalDeliveries = onTimeDeliveries + lateDeliveries;
    const efficiencyScore = totalDeliveries > 0 ? (onTimeDeliveries / totalDeliveries) * 100 : 0;

    // Save simulation result
    const simulationResult = {
      timestamp: Date.now(),
      totalProfit,
      efficiencyScore,
      onTimeDeliveries,
      lateDeliveries,
      fuelCostBreakdown: {
        baseCost: totalFuelCost - trafficSurcharge,
        trafficSurcharge,
        total: totalFuelCost,
      },
      parameters: args,
    };

    await ctx.db.insert("simulationResults", simulationResult);

    return simulationResult;
  },
});

export const getLatestKPIs = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    
    const latestSimulation = await ctx.db
      .query("simulationResults")
      .withIndex("by_timestamp")
      .order("desc")
      .first();

    if (!latestSimulation) {
      return {
        totalProfit: 0,
        efficiencyScore: 0,
        onTimeDeliveries: 0,
        lateDeliveries: 0,
        fuelCostBreakdown: {
          baseCost: 0,
          trafficSurcharge: 0,
          total: 0,
        },
      };
    }

    return {
      totalProfit: latestSimulation.totalProfit,
      efficiencyScore: latestSimulation.efficiencyScore,
      onTimeDeliveries: latestSimulation.onTimeDeliveries,
      lateDeliveries: latestSimulation.lateDeliveries,
      fuelCostBreakdown: latestSimulation.fuelCostBreakdown,
    };
  },
});

export const getHistory = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    
    return await ctx.db
      .query("simulationResults")
      .withIndex("by_timestamp")
      .order("desc")
      .take(20);
  },
});

export const initializeData = mutation({
  args: {},
  handler: async (ctx) => {
    // Initialize all sample data
    const drivers = await ctx.db.query("drivers").collect();
    const routes = await ctx.db.query("routes").collect();
    const orders = await ctx.db.query("orders").collect();

    if (drivers.length === 0) {
      const sampleDrivers = [
        { name: "Rajesh Kumar", currentShiftHours: 6, pastWeekHours: 42, isActive: true },
        { name: "Priya Sharma", currentShiftHours: 4, pastWeekHours: 38, isActive: true },
        { name: "Amit Singh", currentShiftHours: 8, pastWeekHours: 45, isActive: true },
        { name: "Sunita Devi", currentShiftHours: 5, pastWeekHours: 40, isActive: true },
        { name: "Vikram Yadav", currentShiftHours: 7, pastWeekHours: 44, isActive: true },
      ];

      for (const driver of sampleDrivers) {
        await ctx.db.insert("drivers", driver);
      }
    }

    if (routes.length === 0) {
      const sampleRoutes = [
        { name: "Central Delhi to Gurgaon", distanceKm: 25, trafficLevel: "High" as const, baseTimeMinutes: 45 },
        { name: "Noida to Faridabad", distanceKm: 35, trafficLevel: "Medium" as const, baseTimeMinutes: 60 },
        { name: "Dwarka to Rohini", distanceKm: 20, trafficLevel: "Low" as const, baseTimeMinutes: 35 },
        { name: "Lajpat Nagar to Karol Bagh", distanceKm: 15, trafficLevel: "High" as const, baseTimeMinutes: 30 },
        { name: "Vasant Kunj to Greater Kailash", distanceKm: 12, trafficLevel: "Medium" as const, baseTimeMinutes: 25 },
      ];

      for (const route of sampleRoutes) {
        await ctx.db.insert("routes", route);
      }
    }

    if (orders.length === 0) {
      const allRoutes = await ctx.db.query("routes").collect();
      const sampleOrders = [
        { valueRs: 1200, routeId: allRoutes[0]._id, status: "pending" as const },
        { valueRs: 800, routeId: allRoutes[1]._id, status: "pending" as const },
        { valueRs: 1500, routeId: allRoutes[2]._id, status: "pending" as const },
        { valueRs: 600, routeId: allRoutes[3]._id, status: "pending" as const },
        { valueRs: 2000, routeId: allRoutes[4]._id, status: "pending" as const },
        { valueRs: 900, routeId: allRoutes[0]._id, status: "pending" as const },
        { valueRs: 1100, routeId: allRoutes[1]._id, status: "pending" as const },
        { valueRs: 750, routeId: allRoutes[2]._id, status: "pending" as const },
      ];

      for (const order of sampleOrders) {
        await ctx.db.insert("orders", {
          ...order,
          deliveryTimestamp: undefined,
          assignedDriverId: undefined,
        });
      }
    }

    return { success: true };
  },
});
