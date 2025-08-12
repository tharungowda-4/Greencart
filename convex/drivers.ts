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
    return await ctx.db.query("drivers").collect();
  },
});

export const get = query({
  args: { id: v.id("drivers") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    currentShiftHours: v.number(),
    pastWeekHours: v.number(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.insert("drivers", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("drivers"),
    name: v.string(),
    currentShiftHours: v.number(),
    pastWeekHours: v.number(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const { id, ...updates } = args;
    return await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("drivers") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    return await ctx.db.delete(args.id);
  },
});

export const initializeDrivers = mutation({
  args: {},
  handler: async (ctx) => {
    // Initialize with sample drivers
    const sampleDrivers = [
      { name: "Rajesh Kumar", currentShiftHours: 6, pastWeekHours: 42, isActive: true },
      { name: "Priya Sharma", currentShiftHours: 4, pastWeekHours: 38, isActive: true },
      { name: "Amit Singh", currentShiftHours: 8, pastWeekHours: 45, isActive: true },
      { name: "Sunita Devi", currentShiftHours: 5, pastWeekHours: 40, isActive: true },
      { name: "Vikram Yadav", currentShiftHours: 7, pastWeekHours: 44, isActive: true },
    ];

    const existingDrivers = await ctx.db.query("drivers").collect();
    if (existingDrivers.length === 0) {
      for (const driver of sampleDrivers) {
        await ctx.db.insert("drivers", driver);
      }
    }
  },
});
