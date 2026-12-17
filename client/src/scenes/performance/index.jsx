import React from "react";
import { Box } from "@mui/material";
import { useSelector } from "react-redux";
import { useGetUserPerformanceQuery } from "state/api";
import PageHeader from "components/PageHeader";
import StatCard from "components/StatCard";
import DataTable from "components/DataTable";
import { formatCurrency, formatDate, formatNumber, shortId } from "utils/format";

const mono = { fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12 };

const columns = [
  { field: "_id", headerName: "Order", flex: 0.6, renderCell: ({ value }) => <span style={mono}>{shortId(value)}</span> },
  { field: "placedAt", headerName: "Placed", flex: 0.8, valueFormatter: (value) => (value ? formatDate(value) : "") },
  { field: "products", headerName: "Items", flex: 0.4, align: "right", headerAlign: "right", valueGetter: (value) => value?.length ?? 0 },
  { field: "cost", headerName: "Amount", flex: 0.7, align: "right", headerAlign: "right", valueFormatter: (value) => formatCurrency(value) },
];

const Performance = () => {
  const userId = useSelector((state) => state.auth.user?._id);
  const { data, isLoading, isError } = useGetUserPerformanceQuery(userId);

  const sales = data?.sales || [];
  const total = sales.reduce((sum, s) => sum + Number(s.cost), 0);

  return (
    <>
      <PageHeader title="Performance" subtitle="Affiliate sales attributed to your account" />

      <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={2} mb={2.5}>
        <StatCard label="Affiliate sales" loading={isLoading} value={formatNumber(sales.length)} note="All-time" />
        <StatCard label="Sales value" loading={isLoading} value={formatCurrency(total)} note="All-time" />
      </Box>

      <DataTable
        loading={isLoading}
        rows={sales}
        columns={columns}
        height="calc(100vh - 380px)"
        emptyTitle={isError ? "No affiliate data for your account" : "No affiliate sales yet"}
        emptyDescription="Sales appear here once orders are attributed to you."
        pageSizeOptions={[25, 50]}
      />
    </>
  );
};

export default Performance;
