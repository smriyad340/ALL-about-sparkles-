import { CheckCircle } from "lucide-react";

function PaymentSuccess() {
  return (
    <div className="min-h-screen bg-[#090709] px-6 py-20 text-white">
      <div className="mx-auto max-w-xl rounded-3xl border border-green-500/20 bg-white/[0.04] p-10 text-center">

        <CheckCircle
          size={70}
          className="mx-auto text-green-400"
        />

        <h1 className="mt-6 text-4xl font-semibold">
          Payment Successful
        </h1>

        <p className="mt-4 text-gray-400">
          Your payment was received successfully.
          Your order is being processed.
        </p>

        <a
          href="/"
          className="mt-8 inline-flex rounded-xl bg-pink-600 px-6 py-3 font-semibold text-white transition hover:bg-pink-500"
        >
          Back to Store
        </a>

      </div>
    </div>
  );
}

export default PaymentSuccess;