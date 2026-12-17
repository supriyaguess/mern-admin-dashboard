import React, { useState } from "react";
import { Alert, Box, Link, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery, useTheme } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useGetDashboardQuery } from "state/api";
import PageHeader from "components/PageHeader";
import Panel from "components/Panel";
import StatCard from "components/StatCard";
import StatusChip from "components/StatusChip";
import RevenueChart from "components/RevenueChart";
import CategoryBars from "components/CategoryBars";
import EmptyState from "components/EmptyState";
import ProductImage from "components/ProductImage";
import { capitalize, formatCurrency, formatCurrencyWhole, formatDate, formatNumber, shortId } from "utils/format";

const RANGES = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
  { key: "1y", label: "Full year" },
];

const rangeCaption = ({ key, days, from, to }) =>
  key === "1y"
    ? `Full dataset · ${formatDate(from, false)} – ${formatDate(to)}`
    : `Last ${days} days of data · ${formatDate(from, false)} – ${formatDate(to)}`;

const Dashboard = () => {
  const { tokens } = useTheme();
  const isWide = useMediaQuery("(min-width: 1100px)");
  const [range, setRange] = useState("30d");
  const { data, isLoading, isFetching, isError } = useGetDashboardQuery(range);

  const compareLabel = data ? `vs previous ${data.range.days} days` : "";
  const noPriorNote = range === "1y" ? "Full-year total" : "No earlier period to compare";

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={data ? `Data through ${formatDate(data.range.dataThrough)}` : "Loading store performance"}
        actions={
          <ToggleButtonGroup
            exclusive
            size="small"
            value={range}
            onChange={(_, value) => value && setRange(value)}
            aria-label="Date range"
            sx={{ border: `1px solid ${tokens.border}`, background: tokens.surface, p: 0.25, borderRadius: "8px", gap: 0.25 }}
          >
            {RANGES.map((r) => (
              <ToggleButton key={r.key} value={r.key} sx={{ borderRadius: "6px !important" }}>
                {r.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        }
      />

      {isError && <Alert severity="error" sx={{ mb: 2 }}>Couldn't load dashboard data.</Alert>}

      <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={2} mb={2}>
        <StatCard
          label="Revenue"
          loading={isLoading}
          value={data && formatCurrencyWhole(data.kpis.revenue.value)}
          changePct={data?.kpis.revenue.changePct}
          compareLabel={compareLabel}
          note={noPriorNote}
        />
        <StatCard
          label="Orders"
          loading={isLoading}
          value={data && formatNumber(data.kpis.orders.value)}
          changePct={data?.kpis.orders.changePct}
          compareLabel={compareLabel}
          note={data ? `${data.kpis.refundRate.value}% refunded` : noPriorNote}
        />
        <StatCard
          label="Average order value"
          loading={isLoading}
          value={data && formatCurrencyWhole(data.kpis.aov.value)}
          changePct={data?.kpis.aov.changePct}
          compareLabel={compareLabel}
          note="Paid orders only"
        />
        <StatCard
          label="Active customers"
          loading={isLoading}
          value={data && formatNumber(data.kpis.customers.value)}
          changePct={data?.kpis.customers.changePct}
          compareLabel={compareLabel}
          note="Customers with a paid order"
        />
      </Box>

      <Box display="grid" gridTemplateColumns={isWide ? "2fr 1fr" : "1fr"} gap={2} mb={2}>
        <Panel
          fill
          title="Revenue"
          caption={data ? `${rangeCaption(data.range)}${data.series.previous ? " · dashed line is the previous period" : ""}` : undefined}
        >
          {!data ? (
            <Skeleton variant="rounded" height={300} />
          ) : (
            <Box sx={{ flex: 1, minHeight: 320, opacity: isFetching ? 0.5 : 1, transition: "opacity 150ms" }}>
              <RevenueChart current={data.series.current} previous={data.series.previous} height="100%" />
            </Box>
          )}
        </Panel>

        <Box display="grid" gap={2} alignContent="start">
          <Panel title="Sales by category" caption={data ? "Share of paid sales in this range" : undefined}>
            {!data ? <Skeleton variant="rounded" height={160} /> : <CategoryBars categories={data.categories} />}
          </Panel>

          <Panel
            title="Low stock"
            caption={data ? `Under ${data.lowStock.threshold} units in stock` : undefined}
            action={
              data?.lowStock.count > 0 && (
                <Link component={RouterLink} to="/products?stock=low" underline="hover" sx={{ fontSize: 12.5, color: tokens.accent }}>
                  View all {data.lowStock.count}
                </Link>
              )
            }
          >
            {!data ? (
              <Skeleton variant="rounded" height={120} />
            ) : data.lowStock.items.length === 0 ? (
              <Typography variant="body2" sx={{ color: tokens.muted }}>All products are well stocked.</Typography>
            ) : (
              <Box display="grid" gap={1.5}>
                {data.lowStock.items.map((p) => (
                  <Box key={p._id} display="flex" justifyContent="space-between" alignItems="center" gap={1}>
                    <Box display="flex" alignItems="center" gap={1.25} minWidth={0}>
                      <ProductImage src={p.imageUrl} alt="" size={96} radius="6px" sx={{ width: 36 }} />
                      <Box minWidth={0}>
                        <Typography noWrap variant="body2">{p.name}</Typography>
                        <Typography variant="caption" sx={{ color: tokens.muted }}>{capitalize(p.category)}</Typography>
                      </Box>
                    </Box>
                    <StatusChip status="low" label={`${formatNumber(p.supply)} left`} />
                  </Box>
                ))}
              </Box>
            )}
          </Panel>
        </Box>
      </Box>

      <Panel title="Top products" caption="By revenue in this range" padded={false} sx={{ mb: 2 }}>
        {!data ? (
          <Box p={2.5}><Skeleton variant="rounded" height={120} /></Box>
        ) : data.topProducts.length === 0 ? (
          <EmptyState title="No sales in this range" />
        ) : (
          <Table size="small" sx={{ "& td, & th": { borderColor: tokens.border, px: 2.5, py: 1.25 } }}>
            <TableBody>
              {data.topProducts.map((p, i) => (
                <TableRow key={p._id} sx={{ "&:last-child td": { borderBottom: 0 } }}>
                  <TableCell sx={{ width: 32, color: tokens.muted }}>{i + 1}</TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <ProductImage src={p.imageUrl} alt="" size={96} radius="6px" sx={{ width: 36 }} />
                      <Box minWidth={0}>
                        <Typography variant="body2">{p.name}</Typography>
                        <Typography variant="caption" sx={{ color: tokens.muted }}>{capitalize(p.category)}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ color: tokens.muted }}>{formatNumber(p.units)} sold</TableCell>
                  <TableCell align="right">{formatCurrencyWhole(p.revenue)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>

      <Panel
        title="Latest orders"
        caption="Most recently placed"
        padded={false}
        action={
          <Link component={RouterLink} to="/orders" underline="hover" sx={{ fontSize: 12.5, color: tokens.accent }}>
            View all
          </Link>
        }
      >
        {!data ? (
          <Box p={2.5}><Skeleton variant="rounded" height={200} /></Box>
        ) : data.recentOrders.length === 0 ? (
          <EmptyState title="No orders yet" />
        ) : (
          <Box sx={{ overflowX: "auto" }}>
            <Table size="small" sx={{ "& td, & th": { borderColor: tokens.border, px: 2.5, py: 1.25 } }}>
              <TableHead>
                <TableRow sx={{ "& th": { fontSize: 11.5, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.03em", color: tokens.muted } }}>
                  <TableCell>Order</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Placed</TableCell>
                  <TableCell align="right">Items</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.recentOrders.map((o) => (
                  <TableRow key={o._id} hover sx={{ "&:last-child td": { borderBottom: 0 } }}>
                    <TableCell sx={{ fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12, color: tokens.muted }}>{shortId(o._id)}</TableCell>
                    <TableCell>{o.customerName || shortId(o.userId)}</TableCell>
                    <TableCell>{formatDate(o.placedAt)}</TableCell>
                    <TableCell align="right">{o.products?.length ?? 0}</TableCell>
                    <TableCell align="right">{formatCurrency(o.cost)}</TableCell>
                    <TableCell><StatusChip status={o.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Panel>
    </>
  );
};

export default Dashboard;
