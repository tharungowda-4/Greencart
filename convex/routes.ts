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
    return await ctx.db.query("routes").collect();
  },
});

export const get = query({
  args: { id: v.id("routes") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    distanceKm: v.number(),
    trafficLevel: v.union(v.literal("Low"), v.literal("Medium"), v.literal("High")),
    baseTimeMinutes: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.insert("routes", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("routes"),
    name: v.string(),
    distanceKm: v.number(),
    trafficLevel: v.union(v.literal("Low"), v.literal("Medium"), v.literal("High")),
    baseTimeMinutes: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const { id, ...updates } = args;
    return await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("routes") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.delete(args.id);
  },
});

export const initializeRoutes = mutation({
  args: {},
  handler: async (ctx) => {
    // Initialize with sample routes
    const sampleRoutes = [
      { name: "Central Delhi to Gurgaon", distanceKm: 25, trafficLevel: "High" as const, baseTimeMinutes: 45 },
      { name: "Noida to Faridabad", distanceKm: 35, trafficLevel: "Medium" as const, baseTimeMinutes: 60 },
      { name: "Dwarka to Rohini", distanceKm: 20, trafficLevel: "Low" as const, baseTimeMinutes: 35 },
      { name: "Lajpat Nagar to Karol Bagh", distanceKm: 15, trafficLevel: "High" as const, baseTimeMinutes: 30 },
      { name: "Vasant Kunj to Greater Kailash", distanceKm: 12, trafficLevel: "Medium" as const, baseTimeMinutes: 25 },
    ];

    const existingRoutes = await ctx.db.query("routes").collect();
    if (existingRoutes.length === 0) {
      for (const route of sampleRoutes) {
        await ctx.db.insert("routes", route);
      }
    }
  },
});
