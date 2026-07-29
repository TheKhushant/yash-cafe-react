import type { ActivityEntry, DashboardStats } from "@/types";
import { apiClient, delay, USE_MOCKS } from "../client";
import { db } from "../mock-data";

function isWithinDateRange(
  date: string,
  fromDate?: string,
  toDate?: string
) {
  const current = new Date(date);

  if (fromDate && current < new Date(`${fromDate}T00:00:00`)) {
    return false;
  }

  if (toDate && current > new Date(`${toDate}T23:59:59.999`)) {
    return false;
  }

  return true;
}

export const dashboardService = {
  async stats(
    venueId: string | null,
    fromDate?: string,
    toDate?: string
  ): Promise<DashboardStats> {
    if (USE_MOCKS) {
      let orders = venueId
        ? db().orders.filter((o) => o.venueId === venueId)
        : db().orders;

      let events = venueId
        ? db().events.filter((e) => e.venueId === venueId)
        : db().events;

      const users = venueId
        ? db().users.filter((u) => u.venueId === venueId)
        : db().users;

      const menu = venueId
        ? db().menu.filter((m) => m.venueId === venueId)
        : db().menu;

      if (fromDate || toDate) {
        orders = orders.filter((o) =>
          isWithinDateRange(o.createdAt, fromDate, toDate)
        );

        events = events.filter((e) =>
          isWithinDateRange(e.createdAt, fromDate, toDate)
        );
      }

      const revenue = orders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, order) => sum + order.total, 0);

      const inventoryAlerts = menu.filter(
        (item) => item.outOfStock || item.stock <= 5
      ).length;

      return delay({
        revenue,
        revenueChange: 12.4,
        orders: orders.length,
        ordersChange: 8.1,
        activeEvents: events.filter((e) => e.status === "Published").length,
        users: users.length,
        usersChange: 5.3,
        inventoryAlerts,
      });
    }

    const { data } = await apiClient.get<DashboardStats>(
      "/dashboard/stats",
      {
        params: {
          venueId: venueId || undefined,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
        },
      }
    );

    return data;
  },

  async activity(
    venueId: string | null,
    fromDate?: string,
    toDate?: string
  ): Promise<ActivityEntry[]> {
    if (USE_MOCKS) {
      let orders = venueId
        ? db().orders.filter((o) => o.venueId === venueId)
        : db().orders;

      if (fromDate || toDate) {
        orders = orders.filter((o) =>
          isWithinDateRange(o.createdAt, fromDate, toDate)
        );
      }

      orders = orders
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6);

      const fmt = (iso: string) => {
        const mins = Math.round(
          (Date.now() - new Date(iso).getTime()) / 60000
        );

        if (mins < 60) return `${mins}m ago`;

        return `${Math.round(mins / 60)}h ago`;
      };

      const entries: ActivityEntry[] = orders.map((o) => ({
        id: o.id,
        icon: o.status === "Cancelled" ? "x" : "receipt",
        text: `Order ${o.id} • ${o.customerName} • ${o.status}`,
        time: fmt(o.createdAt),
      }));

      return delay(entries);
    }

    const { data } = await apiClient.get<ActivityEntry[]>(
      "/dashboard/activity",
      {
        params: {
          venueId: venueId || undefined,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
        },
      }
    );

    return data;
  },
};