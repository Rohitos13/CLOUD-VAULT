
import { z } from "zod";

import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

import {
  listBackupGroups,
  getBackupContents,
  restoreBackup,
  getLambdaMetrics,
  getStorageOverview,
  getStorageDistribution,
  getBackupHistory,
  getLambdaDailyActivity,
  triggerBackup,
} from "./awsStorage";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);

      ctx.res.clearCookie(COOKIE_NAME, {
        ...cookieOptions,
        maxAge: -1,
      });

      return { success: true } as const;
    }),
  }),

  cloudStorage: router({
    listBackups: publicProcedure.query(async () => {
      return await listBackupGroups();
    }),

    getBackupContents: publicProcedure
      .input(z.object({
        backupId: z.string().min(1).max(128),
      }))
      .query(async ({ input }) => {
        return await getBackupContents(input.backupId);
      }),

    restoreBackup: publicProcedure
      .input(z.object({
        backupId: z.string().min(1).max(128),
      }))
      .mutation(async ({ input }) => {
        return await restoreBackup(input.backupId);
      }),

    runBackup: publicProcedure.mutation(async () => {
      return await triggerBackup();
    }),

    getLambdaMetrics: publicProcedure.query(async () => {
      return await getLambdaMetrics();
    }),

    getStorageOverview: publicProcedure.query(async () => {
      return await getStorageOverview();
    }),

    getStorageDistribution: publicProcedure.query(async () => {
      return await getStorageDistribution();
    }),

    getBackupHistory: publicProcedure.query(async () => {
      return await getBackupHistory();
    }),

    getLambdaDailyActivity: publicProcedure.query(async () => {
      return await getLambdaDailyActivity();
    }),
  }),
});

export type AppRouter = typeof appRouter;
