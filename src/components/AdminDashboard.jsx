import { useEffect, useState } from "react";
import {
  LogOut,
  RefreshCw,
  Package,
  User,
  Phone,
  MapPin,
  Calendar,
} from "lucide-react";

import { supabase } from "../supabase";

const STATUS_OPTIONS = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function AdminDashboard({ user, onLogout }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: ordersData, error: ordersError } =
        await supabase
          .from("orders")
          .select("*")
          .order("created_at", {
            ascending: false,
          });

      if (ordersError) {
        throw ordersError;
      }

      const orderIds = (ordersData || []).map(
        (order) => order.id
      );

      let itemsData = [];

      if (orderIds.length > 0) {
        const {
          data,
          error: itemsError,
        } = await supabase
          .from("order_items")
          .select("*")
          .in("order_id", orderIds);

        if (itemsError) {
          throw itemsError;
        }

        itemsData = data || [];
      }

      const combined = (ordersData || []).map(
        (order) => ({
          ...order,
          items: itemsData.filter(
            (item) =>
              item.order_id === order.id
          ),
        })
      );

      setOrders(combined);
    } catch (err) {
      console.error(
        "ADMIN ORDERS ERROR:",
        err
      );

      setError(
        err?.message ||
          "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (
    orderId,
    status
  ) => {
    try {
      const { error: updateError } =
        await supabase
          .from("orders")
          .update({ status })
          .eq("id", orderId);

      if (updateError) {
        throw updateError;
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? { ...order, status }
            : order
        )
      );
    } catch (err) {
      console.error(
        "STATUS UPDATE ERROR:",
        err
      );

      alert(
        err?.message ||
          "Unable to update order status."
      );
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString(
      "en-BD",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#090709] px-4 py-8 text-white md:px-8">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <header className="mb-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 md:flex-row md:items-center md:justify-between">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-pink-400">
              ALL about sparkles
            </p>

            <h1 className="mt-2 text-3xl font-semibold">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-gray-400">
              {user?.email}
            </p>
          </div>

          <div className="flex gap-2">

            <button
              type="button"
              onClick={fetchOrders}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-gray-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  loading
                    ? "animate-spin"
                    : ""
                }
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
            >
              <LogOut size={16} />
              Logout
            </button>

          </div>
        </header>

        {/* STATS */}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-gray-400">
              Total Orders
            </p>

            <p className="mt-2 text-3xl font-bold">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-gray-400">
              Pending
            </p>

            <p className="mt-2 text-3xl font-bold text-yellow-400">
              {
                orders.filter(
                  (order) =>
                    order.status ===
                    "Pending"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-gray-400">
              Confirmed
            </p>

            <p className="mt-2 text-3xl font-bold text-blue-400">
              {
                orders.filter(
                  (order) =>
                    order.status ===
                    "Confirmed"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-gray-400">
              Delivered
            </p>

            <p className="mt-2 text-3xl font-bold text-green-400">
              {
                orders.filter(
                  (order) =>
                    order.status ===
                    "Delivered"
                ).length
              }
            </p>
          </div>

        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4">
            <p className="text-sm text-red-300">
              {error}
            </p>
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-12 text-center">
            <RefreshCw
              className="mx-auto animate-spin text-pink-400"
              size={28}
            />

            <p className="mt-4 text-gray-400">
              Loading orders...
            </p>
          </div>
        )}

        {/* NO ORDERS */}

        {!loading &&
          !error &&
          orders.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-12 text-center">
              <Package
                className="mx-auto text-gray-500"
                size={38}
              />

              <h2 className="mt-4 text-xl font-semibold">
                No orders yet
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                New customer orders will appear here.
              </p>
            </div>
          )}

        {/* ORDERS */}

        {!loading &&
          orders.length > 0 && (
            <div className="space-y-5">

              {orders.map((order) => (

                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
                >

                  {/* ORDER HEADER */}

                  <div className="flex flex-col gap-4 border-b border-white/10 p-5 md:flex-row md:items-center md:justify-between">

                    <div>
                      <p className="text-xs text-gray-500">
                        Order
                      </p>

                      <h2 className="mt-1 text-xl font-bold">
                        #{order.id}
                      </h2>

                      <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                        <Calendar size={14} />
                        {formatDate(
                          order.created_at
                        )}
                      </div>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(
                          order.id,
                          e.target.value
                        )
                      }
                      className="rounded-xl border border-white/10 bg-[#171217] px-4 py-3 text-sm text-white outline-none focus:border-pink-500"
                    >
                      {STATUS_OPTIONS.map(
                        (status) => (
                          <option
                            key={status}
                            value={status}
                          >
                            {status}
                          </option>
                        )
                      )}
                    </select>

                  </div>

                  {/* CUSTOMER + ITEMS */}

                  <div className="grid gap-6 p-5 lg:grid-cols-2">

                    {/* CUSTOMER */}

                    <div>

                      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-pink-400">
                        Customer
                      </h3>

                      <div className="space-y-3">

                        <div className="flex gap-3">
                          <User
                            size={17}
                            className="mt-0.5 text-gray-500"
                          />

                          <div>
                            <p className="text-sm text-gray-200">
                              {order.customer_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Name
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <Phone
                            size={17}
                            className="mt-0.5 text-gray-500"
                          />

                          <div>
                            <p className="text-sm text-gray-200">
                              {order.phone}
                            </p>
                            <p className="text-xs text-gray-500">
                              Phone
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <MapPin
                            size={17}
                            className="mt-0.5 text-gray-500"
                          />

                          <div>
                            <p className="text-sm text-gray-200">
                              {order.address}
                            </p>

                            <p className="mt-1 text-xs text-pink-400">
                              {order.area}
                            </p>
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* PRODUCTS */}

                    <div>

                      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-pink-400">
                        Products
                      </h3>

                      <div className="space-y-3">

                        {order.items.map(
                          (item) => (
                            <div
                              key={item.id}
                              className="flex gap-3 rounded-xl bg-black/20 p-3"
                            >

                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={
                                    item.product_name
                                  }
                                  className="h-14 w-14 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-white/5 text-[9px] text-gray-500">
                                  No Image
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-gray-200">
                                  {
                                    item.product_name
                                  }
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  Qty:{" "}
                                  {
                                    item.quantity
                                  }{" "}
                                  × ৳
                                  {Number(
                                    item.price
                                  ).toLocaleString(
                                    "en-BD"
                                  )}
                                </p>
                              </div>

                              <p className="text-sm font-semibold text-gray-200">
                                ৳
                                {(
                                  Number(
                                    item.price
                                  ) *
                                  Number(
                                    item.quantity
                                  )
                                ).toLocaleString(
                                  "en-BD"
                                )}
                              </p>

                            </div>
                          )
                        )}

                      </div>

                    </div>

                  </div>

                  {/* ORDER TOTAL */}

                  <div className="border-t border-white/10 bg-black/20 p-5">

                    <div className="ml-auto max-w-sm space-y-3">

                      <div className="flex justify-between text-sm text-gray-400">
                        <span>Subtotal</span>
                        <span>
                          ৳
                          {Number(
                            order.subtotal
                          ).toLocaleString(
                            "en-BD"
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm text-gray-400">
                        <span>
                          Delivery
                        </span>
                        <span>
                          ৳
                          {Number(
                            order.delivery_charge
                          ).toLocaleString(
                            "en-BD"
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between border-t border-white/10 pt-3">
                        <span className="font-semibold">
                          Total
                        </span>

                        <span className="text-xl font-bold text-pink-400">
                          ৳
                          {Number(
                            order.total
                          ).toLocaleString(
                            "en-BD"
                          )}
                        </span>
                      </div>

                      <p className="text-right text-xs text-gray-500">
                        {
                          order.payment_method
                        }
                      </p>

                    </div>

                  </div>

                </article>

              ))}

            </div>
          )}

      </div>
    </div>
  );
}

export default AdminDashboard;