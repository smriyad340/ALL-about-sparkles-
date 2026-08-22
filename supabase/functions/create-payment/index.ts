import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const storeId =
  Deno.env.get("SSLCOMMERZ_STORE_ID");

const storePassword =
  Deno.env.get("SSLCOMMERZ_STORE_PASSWORD");

const siteUrl =
  Deno.env.get("SITE_URL") ||
  "http://localhost:5173";

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey
);

const sslcommerzUrl =
  "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  try {
    if (!storeId || !storePassword) {
      throw new Error(
        "SSLCOMMERZ credentials are missing."
      );
    }

    const body = await req.json();

    const {
      orderId,
      customerName,
      phone,
      address,
      area,
    } = body;

    if (
      !orderId ||
      !customerName ||
      !phone ||
      !address ||
      !area
    ) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing required order information.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    /* ================================================
       GET ORDER FROM SUPABASE
       ================================================ */

    const { data: order, error: orderError } =
      await supabaseAdmin
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

    if (orderError || !order) {
      throw new Error("Order not found.");
    }

    /* ================================================
       PREVENT PAYMENT FOR ALREADY PAID ORDER
       ================================================ */

    if (
      order.payment_status === "Paid"
    ) {
      throw new Error(
        "This order has already been paid."
      );
    }

    /* ================================================
       CREATE UNIQUE TRANSACTION ID
       ================================================ */

    const transactionId =
      `AAS_${order.id}_${Date.now()}`;

    /* ================================================
       CREATE SSLCOMMERZ REQUEST
       ================================================ */

    const form = new URLSearchParams();

    form.append(
      "store_id",
      storeId
    );

    form.append(
      "store_passwd",
      storePassword
    );

    form.append(
      "total_amount",
      Number(order.total).toFixed(2)
    );

    form.append(
      "currency",
      "BDT"
    );

    form.append(
      "tran_id",
      transactionId
    );

    form.append(
      "success_url",
      `${siteUrl}/payment/success`
    );

    form.append(
      "fail_url",
      `${siteUrl}/payment/fail`
    );

    form.append(
      "cancel_url",
      `${siteUrl}/payment/cancel`
    );

   form.append(
  "ipn_url",
  "https://ojkumvjgtquknpktezsm.supabase.co/functions/v1/payment-ipn"
);

    form.append(
      "cus_name",
      customerName
    );

    form.append(
      "cus_phone",
      phone
    );

    form.append(
      "cus_add1",
      address
    );

    form.append(
      "cus_city",
      area === "Dhaka"
        ? "Dhaka"
        : "Outside Dhaka"
    );

    form.append(
      "cus_country",
      "Bangladesh"
    );

    form.append(
      "shipping_method",
      "Courier"
    );

    form.append(
      "product_name",
      "ALL about sparkles order"
    );

    form.append(
      "product_category",
      "Women Bags"
    );

    form.append(
      "product_profile",
      "physical-goods"
    );

    /* ================================================
       SEND TO SSLCOMMERZ
       ================================================ */

    const response = await fetch(
      sslcommerzUrl,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      }
    );

    if (!response.ok) {
      throw new Error(
        `SSLCOMMERZ returned HTTP ${response.status}.`
      );
    }

    const result =
      await response.json();

    console.log(
      "SSLCOMMERZ RESPONSE:",
      result
    );

    if (
      result?.status !== "SUCCESS" ||
      !result?.GatewayPageURL
    ) {
      throw new Error(
        result?.failedreason ||
          "Unable to create payment session."
      );
    }

    /* ================================================
       SAVE TRANSACTION ID
       ================================================ */

    const {
      error: updateError,
    } = await supabaseAdmin
      .from("orders")
      .update({
        transaction_id:
          transactionId,

        payment_method:
          "Online Payment",

        payment_status:
          "Unpaid",
      })
      .eq("id", order.id);

    if (updateError) {
      throw updateError;
    }

    /* ================================================
       RETURN GATEWAY URL
       ================================================ */

    return new Response(
      JSON.stringify({
        success: true,

        orderId: order.id,

        transactionId,

        gatewayUrl:
          result.GatewayPageURL,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type":
            "application/json",
        },
      }
    );
  } catch (error) {
    console.error(
      "CREATE PAYMENT ERROR:",
      error
    );

    return new Response(
      JSON.stringify({
        success: false,
        error:
          error?.message ||
          "Payment initialization failed.",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type":
            "application/json",
        },
      }
    );
  }
});