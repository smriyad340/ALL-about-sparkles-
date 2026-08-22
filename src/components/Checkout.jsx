import { useState } from "react";
import {
  ArrowLeft,
  ShoppingBag,
  CheckCircle,
  Loader2,
  CreditCard,
  Banknote,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { supabase } from "../supabase";

function Checkout({ onBack }) {
  const {
    cartItems,
    cartTotal,
    clearCart,
  } = useCart();

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState("Cash on Delivery");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    area: "Dhaka",
  });

  /* =======================================================
     HANDLE FORM INPUT
     ======================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  /* =======================================================
     DELIVERY
     ======================================================= */

  const deliveryCharge =
    formData.area === "Dhaka" ? 70 : 130;

  const grandTotal =
    Number(cartTotal) + Number(deliveryCharge);

  /* =======================================================
     HANDLE ORDER
     ======================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    /* =====================================================
       CHECK CART
       ===================================================== */

    if (cartItems.length === 0) {
      setError(
        "Your cart is empty. Please add a product first."
      );
      return;
    }

    /* =====================================================
       CLEAN CUSTOMER DATA
       ===================================================== */

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();
    const cleanAddress = formData.address.trim();

    if (
      !cleanName ||
      !cleanPhone ||
      !cleanAddress
    ) {
      setError(
        "Please complete all required customer information."
      );
      return;
    }

    /* =====================================================
       PHONE VALIDATION
       ===================================================== */

    const phoneRegex = /^01[3-9]\d{8}$/;

    if (!phoneRegex.test(cleanPhone)) {
      setError(
        "Please enter a valid Bangladesh phone number."
      );
      return;
    }

    /* =====================================================
       START
       ===================================================== */

    setPlacingOrder(true);
    setError("");

    try {
      console.log(
        "===================================="
      );

      console.log("🛍️ CHECKOUT START");

      console.log(
        "Payment:",
        paymentMethod
      );

      console.log(
        "Customer:",
        cleanName
      );

      console.log(
        "Phone:",
        cleanPhone
      );

      console.log(
        "Area:",
        formData.area
      );

      console.log(
        "Subtotal:",
        cartTotal
      );

      console.log(
        "Delivery:",
        deliveryCharge
      );

      console.log(
        "Total:",
        grandTotal
      );

      console.log(
        "===================================="
      );

      /* ===================================================
         STEP 1
         CREATE ORDER
         =================================================== */

      const {
        data: order,
        error: orderError,
      } = await supabase
        .from("orders")
        .insert([
          {
            customer_name: cleanName,

            phone: cleanPhone,

            address: cleanAddress,

            area: formData.area,

            payment_method:
              paymentMethod,

            payment_status:
              "Unpaid",

            subtotal:
              Number(cartTotal),

            delivery_charge:
              Number(deliveryCharge),

            total:
              Number(grandTotal),

            status: "Pending",
          },
        ])
        .select()
        .single();

      if (orderError) {
        console.error(
          "❌ ORDER ERROR:",
          orderError
        );

        throw new Error(
          orderError.message ||
            "Unable to create order."
        );
      }

      console.log(
        "✅ ORDER CREATED:",
        order
      );

      /* ===================================================
         STEP 2
         SAVE ORDER ITEMS
         =================================================== */

      const orderItems =
        cartItems.map((item) => ({
          order_id: order.id,

          product_id: item.id,

          product_name:
            item.name,

          price:
            Number(item.price || 0),

          quantity:
            Number(item.quantity || 1),

          image:
            item.image || null,
        }));

      console.log(
        "📦 ORDER ITEMS:",
        orderItems
      );

      const {
        error: itemsError,
      } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error(
          "❌ ORDER ITEMS ERROR:",
          itemsError
        );

        await supabase
          .from("orders")
          .delete()
          .eq("id", order.id);

        throw new Error(
          itemsError.message ||
            "Unable to save order items."
        );
      }

      console.log(
        "✅ ORDER ITEMS SAVED"
      );

      /* ===================================================
         STEP 3
         CASH ON DELIVERY
         =================================================== */

      if (
        paymentMethod ===
        "Cash on Delivery"
      ) {
        setOrderId(order.id);

        clearCart();

        setOrderPlaced(true);

        console.log(
          "✅ COD ORDER COMPLETED:",
          order.id
        );

        return;
      }

      /* ===================================================
         STEP 4
         ONLINE PAYMENT
         =================================================== */

      console.log(
        "💳 STARTING ONLINE PAYMENT"
      );

      const {
        data: paymentData,
        error: paymentError,
      } = await supabase.functions.invoke(
        "create-payment",
        {
          body: {
            orderId: order.id,

            customerName:
              cleanName,

            phone:
              cleanPhone,

            address:
              cleanAddress,

            area:
              formData.area,
          },
        }
      );

      if (paymentError) {
        console.error(
          "❌ PAYMENT FUNCTION ERROR:",
          paymentError
        );

        throw new Error(
          paymentError.message ||
            "Unable to start online payment."
        );
      }

      console.log(
        "💳 PAYMENT RESPONSE:",
        paymentData
      );

      if (
        !paymentData?.success ||
        !paymentData?.gatewayUrl
      ) {
        throw new Error(
          paymentData?.error ||
            "Payment gateway could not be started."
        );
      }

      console.log(
        "✅ PAYMENT SESSION CREATED"
      );

      console.log(
        "➡️ REDIRECTING TO SSLCOMMERZ"
      );

      /*
       * IMPORTANT:
       * Don't clear the cart yet.
       * The order must be marked paid
       * only after payment validation.
       */

      window.location.href =
        paymentData.gatewayUrl;
    } catch (err) {
      console.error(
        "❌ CHECKOUT ERROR:",
        err
      );

      setError(
        err?.message ||
          "Something went wrong while placing your order."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  /* =======================================================
     SUCCESS SCREEN
     ======================================================= */

  if (orderPlaced) {
    return (
      <section
        id="checkout"
        className="min-h-screen bg-gray-50 px-6 py-20"
      >
        <div className="mx-auto max-w-2xl rounded-3xl bg-white px-6 py-16 text-center shadow-sm">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle
              size={42}
              className="text-green-600"
            />
          </div>

          <h1 className="mt-6 text-4xl font-bold text-gray-900">
            Order Placed Successfully!
          </h1>

          <p className="mx-auto mt-4 max-w-lg leading-7 text-gray-500">
            Thank you for shopping with{" "}
            <span className="font-semibold text-pink-600">
              ALL about sparkles
            </span>
            . We will contact you shortly to confirm your order.
          </p>

          {orderId && (
            <div className="mx-auto mt-6 w-fit rounded-xl bg-gray-50 px-5 py-3">
              <p className="text-xs uppercase tracking-wider text-gray-400">
                Order Number
              </p>

              <p className="mt-1 text-lg font-bold text-gray-900">
                #{orderId}
              </p>
            </div>
          )}

          <div className="mx-auto mt-4 w-fit rounded-xl bg-pink-50 px-5 py-3">
            <p className="text-xs uppercase tracking-wider text-pink-400">
              Order Total
            </p>

            <p className="mt-1 text-lg font-bold text-pink-600">
              ৳
              {Number(
                grandTotal
              ).toLocaleString("en-BD")}
            </p>
          </div>

          <div className="mx-auto mt-4 w-fit rounded-xl bg-green-50 px-5 py-3">
            <p className="text-xs uppercase tracking-wider text-green-500">
              Payment
            </p>

            <p className="mt-1 text-sm font-semibold text-green-700">
              Cash on Delivery
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-gray-900 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-pink-600"
          >
            <ShoppingBag size={17} />
            Continue Shopping
          </button>

        </div>
      </section>
    );
  }

  /* =======================================================
     CHECKOUT PAGE
     ======================================================= */

  return (
    <section
      id="checkout"
      className="min-h-screen bg-gray-50 px-6 py-16"
    >
      <div className="mx-auto max-w-7xl">

        {/* =================================================
            HEADER
            ================================================= */}

        <div className="mb-10">

          <button
            type="button"
            onClick={onBack}
            disabled={placingOrder}
            className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-pink-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeft size={17} />
            Back to Cart
          </button>

          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-pink-600">
            Complete Your Order
          </p>

          <h1 className="mt-2 text-4xl font-bold text-gray-900">
            Checkout
          </h1>

        </div>

        <div className="grid gap-8 lg:grid-cols-3">

          {/* =================================================
              CUSTOMER INFORMATION
              ================================================= */}

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2"
          >

            <h2 className="text-xl font-bold text-gray-900">
              Customer Information
            </h2>

            {/* NAME */}

            <div className="mt-6">

              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                disabled={placingOrder}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100 disabled:bg-gray-100"
              />

            </div>

            {/* PHONE */}

            <div className="mt-5">

              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Phone Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                required
                value={formData.phone}
                onChange={handleChange}
                disabled={placingOrder}
                placeholder="01XXXXXXXXX"
                maxLength={11}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100 disabled:bg-gray-100"
              />

            </div>

            {/* DELIVERY AREA */}

            <div className="mt-5">

              <label
                htmlFor="area"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Delivery Area
              </label>

              <select
                id="area"
                name="area"
                value={formData.area}
                onChange={handleChange}
                disabled={placingOrder}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100 disabled:bg-gray-100"
              >
                <option value="Dhaka">
                  Inside Dhaka — ৳70
                </option>

                <option value="Outside Dhaka">
                  Outside Dhaka — ৳130
                </option>
              </select>

            </div>

            {/* ADDRESS */}

            <div className="mt-5">

              <label
                htmlFor="address"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Full Delivery Address
              </label>

              <textarea
                id="address"
                name="address"
                required
                rows="4"
                value={formData.address}
                onChange={handleChange}
                disabled={placingOrder}
                placeholder="House number, road, area, city..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100 disabled:bg-gray-100"
              />

            </div>

            {/* =================================================
                PAYMENT METHOD
                ================================================= */}

            <div className="mt-8">

              <p className="mb-3 text-sm font-semibold text-gray-900">
                Payment Method
              </p>

              <div className="grid gap-3 sm:grid-cols-2">

                {/* COD */}

                <label
                  className={
                    paymentMethod ===
                    "Cash on Delivery"
                      ? "flex cursor-pointer items-center gap-3 rounded-xl border-2 border-pink-500 bg-pink-50 p-4"
                      : "flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-pink-300"
                  }
                >

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Cash on Delivery"
                    checked={
                      paymentMethod ===
                      "Cash on Delivery"
                    }
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value
                      )
                    }
                    disabled={placingOrder}
                    className="h-4 w-4 accent-pink-600"
                  />

                  <Banknote
                    size={22}
                    className="text-pink-600"
                  />

                  <div>

                    <p className="text-sm font-semibold text-gray-900">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Pay when your order arrives.
                    </p>

                  </div>

                </label>

                {/* ONLINE PAYMENT */}

                <label
                  className={
                    paymentMethod ===
                    "Online Payment"
                      ? "flex cursor-pointer items-center gap-3 rounded-xl border-2 border-pink-500 bg-pink-50 p-4"
                      : "flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-pink-300"
                  }
                >

                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Online Payment"
                    checked={
                      paymentMethod ===
                      "Online Payment"
                    }
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value
                      )
                    }
                    disabled={placingOrder}
                    className="h-4 w-4 accent-pink-600"
                  />

                  <CreditCard
                    size={22}
                    className="text-pink-600"
                  />

                  <div>

                    <p className="text-sm font-semibold text-gray-900">
                      Online Payment
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Pay securely via SSLCOMMERZ.
                    </p>

                  </div>

                </label>

              </div>

              {paymentMethod ===
                "Online Payment" && (
                <div className="mt-3 rounded-xl border border-pink-100 bg-pink-50 px-4 py-3">

                  <p className="text-xs leading-5 text-pink-700">
                    You will be redirected to
                    SSLCOMMERZ to complete your
                    payment securely.
                  </p>

                </div>
              )}

            </div>

            {/* ERROR */}

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3">

                <p className="text-sm font-medium text-red-600">
                  {error}
                </p>

              </div>
            )}

            {/* =================================================
                SUBMIT
                ================================================= */}

            <button
              type="submit"
              disabled={
                placingOrder ||
                cartItems.length === 0
              }
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-4 text-sm font-semibold text-white transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:bg-gray-400"
            >

              {placingOrder ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  {paymentMethod ===
                  "Online Payment"
                    ? "Starting Payment..."
                    : "Placing Order..."}
                </>
              ) : (
                <>
                  {paymentMethod ===
                  "Online Payment" ? (
                    <>
                      <CreditCard size={18} />
                      Continue to Payment
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      Place Order
                    </>
                  )}
                </>
              )}

            </button>

          </form>

          {/* =================================================
              ORDER SUMMARY
              ================================================= */}

          <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">

            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4">

              {cartItems.map((item) => (

                <div
                  key={item.id}
                  className="flex gap-3"
                >

                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-[10px] text-gray-400">
                      No Image
                    </div>
                  )}

                  <div className="min-w-0 flex-1">

                    <p className="truncate text-sm font-semibold text-gray-900">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Qty: {item.quantity}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      ৳
                      {Number(
                        item.price
                      ).toLocaleString("en-BD")}{" "}
                      each
                    </p>

                  </div>

                  <p className="text-sm font-semibold text-gray-900">
                    ৳
                    {(
                      Number(
                        item.price || 0
                      ) *
                      Number(
                        item.quantity || 0
                      )
                    ).toLocaleString(
                      "en-BD"
                    )}
                  </p>

                </div>

              ))}

            </div>

            {/* SUBTOTAL */}

            <div className="mt-6 flex justify-between border-t border-gray-100 pt-5">

              <span className="text-sm text-gray-500">
                Subtotal
              </span>

              <span className="font-semibold text-gray-900">
                ৳
                {Number(
                  cartTotal
                ).toLocaleString("en-BD")}
              </span>

            </div>

            {/* DELIVERY */}

            <div className="mt-4 flex justify-between">

              <span className="text-sm text-gray-500">
                Delivery
              </span>

              <span className="font-semibold text-gray-900">
                ৳
                {Number(
                  deliveryCharge
                ).toLocaleString("en-BD")}
              </span>

            </div>

            {/* TOTAL */}

            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">

              <span className="text-lg font-bold text-gray-900">
                Total
              </span>

              <span className="text-2xl font-bold text-pink-600">
                ৳
                {Number(
                  grandTotal
                ).toLocaleString("en-BD")}
              </span>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

export default Checkout;