
interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: {
    status: string;
    reference: string;
    amount: number;
    currency: string;
    gateway_response: string;
    channel?: string;
    authorization?: {
      card_type: string | null;
      last4: string | null;
      reusable: boolean;
    };
  };
}
export const initializePaystackPayment = async (
  email: string,
  amount: number,
  orderId: string
) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
const callbackUrl = process.env.PAYSTACK_CALLBACK_URL;

console.log("Paystack callback URL:", callbackUrl);
  if (!secretKey) {
    throw new Error("Paystack secret key is not configured.");
  }

  const response = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
     body: JSON.stringify({
  email,
  amount: Math.round(amount * 100),
  currency: "ZAR",
  callback_url: callbackUrl,
  metadata: {
    order_id: orderId,
  },
}),
    }
  );

  const result =
    (await response.json()) as PaystackInitializeResponse;

  if (!response.ok || !result.status || !result.data) {
    throw new Error(
      result.message || "Unable to initialize Paystack payment."
    );
  }

  return result.data;
};

export const verifyPaystackPayment = async (
  reference: string
) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Paystack secret key is not configured.");
  }

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    }
  );

  const result =
    (await response.json()) as PaystackVerifyResponse;

  if (!response.ok || !result.status || !result.data) {
    throw new Error(
      result.message || "Unable to verify Paystack payment."
    );
  }

  return result.data;
};
