
import { Request, Response } from "express";
import {
  createOrder,
  getCustomerOrders,
  getCustomerOrderById,
  verifyCustomerPayment, getAllOrders,
} from "../services/orderService.js";

export const paystackCallback = (
  req: Request,
  res: Response
): void => {
  const reference = req.query.reference ?? req.query.trxref;

  if (typeof reference !== "string" || !reference.trim()) {
    res.status(400).send("Payment reference is missing.");
    return;
  }

  const returnUrl =
    process.env.PAYSTACK_APP_RETURN_URL ??
    "amoradining://payment-return";
  let appReturnUrl: URL;

  try {
    appReturnUrl = new URL(returnUrl);
  } catch {
    res.status(500).send("Payment app return URL is invalid.");
    return;
  }

  if (
    appReturnUrl.protocol !== "amoradining:" &&
    appReturnUrl.protocol !== "exp:"
  ) {
    res.status(500).send("Payment app return URL must use an app scheme.");
    return;
  }

  appReturnUrl.searchParams.set("reference", reference);
  res.redirect(302, appReturnUrl.toString());
};

export const checkout = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { delivery_address } = req.body;

    if (
      !delivery_address ||
      typeof delivery_address !== "string" ||
      !delivery_address.trim()
    ) {
      res.status(400).json({
        message: "A valid delivery address is required.",
      });
      return;
    }

    const order = await createOrder(req.user!.userId, {
      delivery_address: delivery_address.trim(),
    });

    res.status(201).json({
      message: "Order created. Continue to Paystack to complete payment.",
      order,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to create order.";

    res.status(400).json({ message });
  }
};
export const getMyOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const orders = await getCustomerOrders(req.user!.userId);

    res.status(200).json({
      message: "Order history retrieved successfully.",
      orders,
    });
  } catch {
    res.status(500).json({
      message: "Unable to retrieve order history.",
    });
  }
};

export const getMyOrderById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const orderId = req.params.id;

    if (typeof orderId !== "string") {
      res.status(400).json({
        message: "Invalid order ID.",
      });
      return;
    }

    const order = await getCustomerOrderById(
      userId,
      orderId
    );

    if (!order) {
      res.status(404).json({
        message: "Order not found.",
      });
      return;
    }

    res.status(200).json({
      message: "Order retrieved successfully.",
      order,
    });
  } catch {
    res.status(500).json({
      message: "Unable to retrieve order.",
    });
  }
};

export const verifyPayment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { reference } = req.body;

    if (!reference || typeof reference !== "string") {
      res.status(400).json({
        message: "A valid payment reference is required.",
      });
      return;
    }

    const result = await verifyCustomerPayment(
      req.user!.userId,
      reference
    );

    res.status(200).json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to verify payment.";

    res.status(400).json({ message });
  }
};
// Retrieve all customer orders for the admin dashboard.
export const getAllCustomerOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const orders = await getAllOrders();

    res.status(200).json({
      success: true,
      message: "All orders retrieved successfully.",
      orders,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve all orders.",
    });
  }
};
