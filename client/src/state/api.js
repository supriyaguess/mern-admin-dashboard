import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { logout } from "state/authSlice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.REACT_APP_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token;
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

// log the user out when any request comes back 401 (expired or invalid token)
const baseQuery = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra);
  const isAuthCall = typeof args === "object" && args.url?.startsWith("auth/login");
  if (result.error?.status === 401 && !isAuthCall) api.dispatch(logout());
  return result;
};

export const api = createApi({
  baseQuery,
  reducerPath: "adminApi",
  tagTypes: ["User", "Products", "Customers", "Transactions", "Geography", "Sales", "Admins", "Performance", "Dashboard"],
  endpoints: (build) => ({
    login: build.mutation({
      query: (body) => ({ url: "auth/login", method: "POST", body }),
    }),
    register: build.mutation({
      query: (body) => ({ url: "auth/register", method: "POST", body }),
    }),

    getUser: build.query({
      query: (id) => `general/user/${id}`,
      providesTags: ["User"],
    }),
    getProducts: build.query({
      query: () => "client/products",
      providesTags: ["Products"],
    }),
    getCustomers: build.query({
      query: () => "client/customers",
      providesTags: ["Customers"],
    }),
    getTransactions: build.query({
      query: ({ page, pageSize, sort, search }) => ({
        url: "client/transactions",
        method: "GET",
        params: { page, pageSize, sort, search },
      }),
      providesTags: ["Transactions"],
    }),
    getGeography: build.query({
      query: () => "client/geography",
      providesTags: ["Geography"],
    }),
    getSales: build.query({
      query: () => "sales/sales",
      providesTags: ["Sales"],
    }),
    getAdmins: build.query({
      query: () => "management/admins",
      providesTags: ["Admins"],
    }),
    getUserPerformance: build.query({
      query: (id) => `management/performance/${id}`,
      providesTags: ["Performance"],
    }),
    getDashboard: build.query({
      query: (range = "30d") => ({ url: "general/dashboard", params: { range } }),
      providesTags: ["Dashboard"],
    }),

    createProduct: build.mutation({
      query: (body) => ({ url: "client/products", method: "POST", body }),
      invalidatesTags: ["Products"],
    }),
    updateProduct: build.mutation({
      query: ({ id, ...body }) => ({ url: `client/products/${id}`, method: "PUT", body }),
      invalidatesTags: ["Products"],
    }),
    deleteProduct: build.mutation({
      query: (id) => ({ url: `client/products/${id}`, method: "DELETE" }),
      invalidatesTags: ["Products"],
    }),
    createCustomer: build.mutation({
      query: (body) => ({ url: "client/customers", method: "POST", body }),
      invalidatesTags: ["Customers", "Geography"],
    }),
    updateCustomer: build.mutation({
      query: ({ id, ...body }) => ({ url: `client/customers/${id}`, method: "PUT", body }),
      invalidatesTags: ["Customers", "Geography"],
    }),
    deleteCustomer: build.mutation({
      query: (id) => ({ url: `client/customers/${id}`, method: "DELETE" }),
      invalidatesTags: ["Customers", "Geography"],
    }),
    createTransaction: build.mutation({
      query: (body) => ({ url: "client/transactions", method: "POST", body }),
      invalidatesTags: ["Transactions", "Dashboard"],
    }),
    deleteTransaction: build.mutation({
      query: (id) => ({ url: `client/transactions/${id}`, method: "DELETE" }),
      invalidatesTags: ["Transactions", "Dashboard"],
    }),
  }),
});

export const {
  useLoginMutation, useRegisterMutation,
  useGetUserQuery, useGetProductsQuery, useGetCustomersQuery, useGetTransactionsQuery,
  useGetGeographyQuery, useGetSalesQuery, useGetAdminsQuery, useGetUserPerformanceQuery,
  useGetDashboardQuery,
  useCreateProductMutation, useUpdateProductMutation, useDeleteProductMutation,
  useCreateCustomerMutation, useUpdateCustomerMutation, useDeleteCustomerMutation,
  useCreateTransactionMutation, useDeleteTransactionMutation,
} = api;
