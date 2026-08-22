import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseUrl =
  Deno.env.get("SUPABASE_URL")!;

const supabaseServiceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const storeId =
  Deno.env.get("SSLCOMMERZ_STORE_ID");

const storePassword =
  Deno.env.get("SSLCOMMERZ_STORE_PASSWORD");

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey
);

const validationUrl =
  "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";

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

    /* =====================================================
       READ IPN DATA
       ===================================================== */

    const contentType =
      req.headers.get("content-type") || "";

    let paymentData: Record<string, string> = {};

    if (
      contentType.includes(
        "application/x-www-form-urlencoded"
      )
    ) {
      const formData =
        await req.formData();

      for (const [key, value] of formData.entries()) {
        paymentData[key] = String(value);
      }
    } else {
      paymentData = await req.json();
    }

    console.log(
      "===================================="
    );

    console.log(
      "💳 SSLCOMMERZ IPN RECEIVED"
    );

    console.log(
      "===================================="
    );

    console.log(
      "Transaction:",
      paymentData.tran_id
    );

    console.log(
      "Status:",
      paymentData.status
    );

    console.log(
      "Amount:",
      paymentData.amount
    );

    /* =====================================================
       BASIC VALIDATION
       ===================================================== */

    const tranId =
      paymentData.tran_id;

    if (!tranId) {
      throw new Error(
        "Missing transaction ID."
      );
    }

    /* =====================================================
       VALIDATE TRANSACTION WITH SSLCOMMERZ
       ===================================================== */

    const validationParams =
      new URLSearchParams();

    validationParams.append(
      "val_id",
      paymentData.val_id || ""
    );

    validationParams.append(
      "store_id",
      storeId
    );

    validationParams.append(
      "store_passwd",
      storePassword
    );

    validationParams.append(
      "format",
      "json"
    );

    const validationResponse =
      await fetch(
        validationUrl,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },
          body:
            validationParams.toString(),
        }
      );

    if (!validationResponse.ok) {
      throw new Error(
        `SSLCOMMERZ validation failed with HTTP ${validationResponse.status}.`
      );
    }

    const validationResult =
      await validationResponse.json();

    console.log(
      "VALIDATION RESPONSE:",
      validationResult
    );

    /* =====================================================
       VALIDATION CHECK
       ===================================================== */

    const validStatus =
      validationResult.status;

    const validatedTranId =
      validationResult.tran_id;

    const validatedAmount =
      Number(
        validationResult.amount || 0
      );

    if (
      validStatus !== "VALID" &&
      validStatus !== "VALIDATED"
    ) {
      console.error(
        "❌ PAYMENT NOT VALID:"
        ,
        validStatus
      );

      return new Response(
        JSON.stringify({
          success: false,
          message:
            "Payment validation failed.",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type":
              "application/json",
          },
        }
      );
    }

    /* =====================================================
       FIND ORDER
       ===================================================== */

    const {
      data: order,
      error: orderError,
    } =
      await supabaseAdmin
        .from("orders")
        .select("*")
        .eq(
          "transaction_id",
          validatedTranId
        )
        .single();

    if (orderError || !order) {
      throw new Error(
        "Order associated with this transaction was not found."
      );
    }

    /* =====================================================
       AMOUNT CHECK
       ===================================================== */

    const orderTotal =
      Number(order.total);

    if (
      Math.abs(
        orderTotal -
          validatedAmount
      ) > 0.01
    ) {
      throw new Error(
        `Payment amount mismatch. Order total: ${orderTotal}, validated amount: ${validatedAmount}`
      );
    }

    /* =====================================================
       SUCCESSFUL PAYMENT
       ===================================================== */

    const {
      error: updateError,
    } =
      await supabaseAdmin
        .from("orders")
        .update({
          payment_status:
            "Paid",

          payment_method:
            "Online Payment",

          status:
            "Confirmed",
        })
        .eq("id", order.id);

    if (updateError) {
      throw updateError;
    }

    console.log(
      "===================================="
    );

    console.log(
      "✅ PAYMENT VERIFIED"
    );

    console.log(
      "Order ID:",
      order.id
    );

    console.log(
      "Transaction ID:",
      validatedTranId
    );

    console.log(
      "Amount:",
      validatedAmount
    );

    console.log(
      "===================================="
    );

    return new Response(
      JSON.stringify({
        success: true,
        message:
          "Payment verified successfully.",
        orderId: order.id,
        transactionId:
          validatedTranId,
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
      "❌ PAYMENT IPN ERROR:",
      error
    );

    return new Response(
      JSON.stringify({
        success: false,
        error:
          error?.message ||
          "Payment verification failed.",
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