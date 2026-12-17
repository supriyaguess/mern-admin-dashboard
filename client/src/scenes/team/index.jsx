import React from "react";
import { useGetAdminsQuery } from "state/api";
import PageHeader from "components/PageHeader";
import DataTable from "components/DataTable";

const columns = [
  { field: "name", headerName: "Name", flex: 0.8 },
  { field: "email", headerName: "Email", flex: 1.2 },
  { field: "phoneNumber", headerName: "Phone", flex: 0.7 },
  { field: "country", headerName: "Country", flex: 0.5 },
  { field: "occupation", headerName: "Occupation", flex: 1 },
];

const Team = () => {
  const { data, isLoading } = useGetAdminsQuery();

  return (
    <>
      <PageHeader title="Admins" subtitle={data ? `${data.length} people with admin access` : "People with admin access"} />
      <DataTable loading={isLoading} rows={data || []} columns={columns} pageSizeOptions={[25, 50]} emptyTitle="No admins found" />
    </>
  );
};

export default Team;
