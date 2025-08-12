import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  drivers: defineTable({
    name: v.string(),
    currentShiftHours: v.number(),
    pastWeekHours: v.number(),
    isActive: v.boolean(),
  }),
  
  routes: defineTable({
    name: v.string(),
    distanceKm: v.number(),
    trafficLevel: v.union(v.literal("Low"), v.literal("Medium"), v.literal("High")),
    baseTimeMinutes: v.number(),
  }),
  
  orders: defineTable({
    valueRs: v.number(),
    routeId: v.id("routes"),
    deliveryTimestamp: v.optional(v.number()),
    status: v.union(v.literal("pending"), v.literal("delivered"), v.literal("late")),
    assignedDriverId: v.optional(v.id("drivers")),
  }).index("by_route", ["routeId"]),
  
  simulationResults: defineTable({
    timestamp: v.number(),
    totalProfit: v.number(),
    efficiencyScore: v.number(),
    onTimeDeliveries: v.number(),
    lateDeliveries: v.number(),
    fuelCostBreakdown: v.object({
      baseCost: v.number(),
      trafficSurcharge: v.number(),
      total: v.number(),
    }),
    parameters: v.object({
      availableDrivers: v.number(),
      routeStartTime: v.string(),
      maxHoursPerDriver: v.number(),
    }),
  }).index("by_timestamp", ["timestamp"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
