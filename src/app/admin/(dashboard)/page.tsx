import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/admin/StatusBadge";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Stats = {
  todayOrders: number;
  pendingOrders: number;
  monthRevenue: number;
  totalProducts: number;
  recent: Awaited<ReturnType<typeof getRecent>>;
};

async function getRecent() {
  return prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
}

async function getStats(): Promise<Stats | null> {
  try {
    const now = new Date();
    const startToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayOrders, pendingOrders, monthAgg, totalProducts, recent] =
      await Promise.all([
        prisma.order.count({ where: { createdAt: { gte: startToday } } }),
        prisma.order.count({ where: { status: "pending" } }),
        prisma.order.aggregate({
          _sum: { total: true },
          where: {
            createdAt: { gte: startMonth },
            status: { not: "cancelled" },
          },
        }),
        prisma.product.count({ where: { active: true } }),
        getRecent(),
      ]);

    return {
      todayOrders,
      pendingOrders,
      monthRevenue: monthAgg._sum.total ?? 0,
      totalProducts,
      recent,
    };
  } catch {
    return null;
  }
}

function StatCard({
  label,
  value,
  subtitle,
  tone,
}: {
  label: string;
  value: string | number;
  subtitle?: string;
  tone: "blue" | "red" | "grey" | "green" | "purple";
}) {
  const tones: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700",
    red: "bg-danger/10 text-danger",
    grey: "bg-line/60 text-ink",
    green: "bg-forest/10 text-forest",
    purple: "bg-purple-50 text-purple-700",
  };
  return (
    <div className={`rounded-2xl p-5 ${tones[tone]}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      {subtitle && <p className="mt-1 text-xs font-medium">{subtitle}</p>}
    </div>
  );
}

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/admin/login");

  const stats = await getStats();

  if (!stats) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
        <p className="font-serif text-xl text-ink">Database not connected</p>
        <p className="mt-2 text-sm text-muted">
          Add your <code>DATABASE_URL</code>, run{" "}
          <code>npx prisma db push</code> and seed to see live stats.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's Orders" value={stats.todayOrders} tone="blue" />
        <StatCard
          label="Pending Orders"
          value={stats.pendingOrders}
          tone={stats.pendingOrders > 0 ? "red" : "grey"}
          subtitle={stats.pendingOrders > 0 ? "Needs attention" : undefined}
        />
        <StatCard
          label="This Month Revenue"
          value={formatPrice(stats.monthRevenue)}
          tone="green"
        />
        <StatCard
          label="Total Products"
          value={stats.totalProducts}
          tone="purple"
        />
      </div>

      {/* Recent orders */}
      <div className="rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-serif text-lg font-semibold text-ink">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-sm font-medium text-forest hover:underline"
          >
            View All Orders →
          </Link>
        </div>

        {stats.recent.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">
            No orders yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-5 py-3 font-medium">Order #</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">City</th>
                  <th className="px-5 py-3 font-medium">Items</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stats.recent.map((o) => (
                  <tr key={o.id} className="hover:bg-cream/60">
                    <td className="px-5 py-3 font-mono text-xs text-ink">
                      {o.orderNumber}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{o.customerName}</p>
                      <p className="text-xs text-muted">{o.customerPhone}</p>
                    </td>
                    <td className="px-5 py-3 text-muted">{o.city}</td>
                    <td className="px-5 py-3 text-muted">{o.items.length}</td>
                    <td className="px-5 py-3 font-medium text-amber">
                      {formatPrice(o.total)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-5 py-3 text-muted">
                      {new Date(o.createdAt).toLocaleDateString("en-PK")}
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="text-sm font-medium text-forest hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
