
import { Request, Response } from "express";
import {
  createOrder,
  getCustomerOrders,
  getCustomerOrderById,
} from "../services/orderService.js";

export const checkout = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { delivery_address, payment_method_reference } = req.body;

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

    if (
      !payment_method_reference ||
      typeof payment_method_reference !== "string" ||
      !payment_method_reference.trim()
    ) {
      res.status(400).json({
        message: "A valid payment method is required.",
      });
      return;
    }

    const order = await createOrder(userId, {
      delivery_address: delivery_address.trim(),
      payment_method_reference:
        payment_method_reference.trim(),
    });

    res.status(201).json({
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete checkout.";

    res.status(400).json({ message });
  }
};

export const getMyOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const orders = await getCustomerOrders(userId);

    res.status(200).json({
      message: "Orders retrieved successfully.",
      orders,
    });
  } catch {
    res.status(500).json({
      message: "Unable to retrieve orders.",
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
