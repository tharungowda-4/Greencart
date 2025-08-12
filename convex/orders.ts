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

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    const orders = await ctx.db.query("orders").collect();
    
    // Fetch route details for each order
    const ordersWithRoutes = await Promise.all(
      orders.map(async (order) => {
        const route = await ctx.db.get(order.routeId);
        return {
          ...order,
          route: route,
        };
      })
    );
    
    return ordersWithRoutes;
  },
});

export const get = query({
  args: { id: v.id("orders") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const order = await ctx.db.get(args.id);
    if (!order) return null;
    
    const route = await ctx.db.get(order.routeId);
    return {
      ...order,
      route: route,
    };
  },
});

export const create = mutation({
  args: {
    valueRs: v.number(),
    routeId: v.id("routes"),
    status: v.union(v.literal("pending"), v.literal("delivered"), v.literal("late")),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.insert("orders", {
      ...args,
      deliveryTimestamp: undefined,
      assignedDriverId: undefined,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("orders"),
    valueRs: v.number(),
    routeId: v.id("routes"),
    status: v.union(v.literal("pending"), v.literal("delivered"), v.literal("late")),
    deliveryTimestamp: v.optional(v.number()),
    assignedDriverId: v.optional(v.id("drivers")),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const { id, ...updates } = args;
    return await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("orders") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.delete(args.id);
  },
});

export const initializeOrders = mutation({
  args: {},
  handler: async (ctx) => {
    const routes = await ctx.db.query("routes").collect();
    if (routes.length === 0) return;

    const existingOrders = await ctx.db.query("orders").collect();
    if (existingOrders.length === 0) {
      // Create sample orders
      const sampleOrders = [
        { valueRs: 1200, routeId: routes[0]._id, status: "pending" as const },
        { valueRs: 800, routeId: routes[1]._id, status: "pending" as const },
        { valueRs: 1500, routeId: routes[2]._id, status: "pending" as const },
        { valueRs: 600, routeId: routes[3]._id, status: "pending" as const },
        { valueRs: 2000, routeId: routes[4]._id, status: "pending" as const },
        { valueRs: 900, routeId: routes[0]._id, status: "pending" as const },
        { valueRs: 1100, routeId: routes[1]._id, status: "pending" as const },
        { valueRs: 750, routeId: routes[2]._id, status: "pending" as const },
      ];

      for (const order of sampleOrders) {
        await ctx.db.insert("orders", {
          ...order,
          deliveryTimestamp: undefined,
          assignedDriverId: undefined,
        });
      }
    }
  },
});
