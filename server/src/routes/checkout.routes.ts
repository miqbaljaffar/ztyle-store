import { Router, Response } from 'express';
import { randomUUID } from 'node:crypto';

import prisma from '../lib/prisma';
import { createSnapTransaction, MidtransConfigurationError } from '../lib/midtrans';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

const router = Router();

const checkoutSchema = z.object({
  shippingAddress: z.string().trim().min(1).max(500),
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().positive(),
  })).min(1).refine(
    (items) => new Set(items.map((item) => item.productId)).size === items.length,
    'Produk duplikat tidak diizinkan.',
  ),
});

// ─── POST /api/checkout ───────────────────────────────────────
router.post('/', authenticateJWT, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Data checkout tidak valid.', errors: parsed.error.flatten().fieldErrors });
    }
    const { shippingAddress, items } = parsed.data;

    const userId = req.user.id;
    const productIds = items.map((item) => item.productId);

    const productsFromDb = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const productMap = new Map(productsFromDb.map((p) => [p.id, { ...p, price: Number(p.price) }]));

    let totalAmount = 0;
    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan.`);
      if (product.stock < item.quantity) {
        throw new Error(`Stok untuk produk ${product.name} tidak mencukupi.`);
      }
      totalAmount += product.price * item.quantity;
    }

    const midtransOrderId = `ZTYLE-${randomUUID()}`;
    const snapToken = await createSnapTransaction({
      orderId: midtransOrderId,
      grossAmount: Math.round(totalAmount),
      itemDetails: items.map((item) => {
        const product = productMap.get(item.productId)!;
        return {
          id: String(item.productId),
          price: Math.round(product.price),
          quantity: item.quantity,
          name: product.name.substring(0, 50),
        };
      }),
      customerDetails: {
        first_name: req.user.name || 'Pelanggan',
        email: req.user.email || '',
      },
    });

    const order = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          const p = productMap.get(item.productId);
          throw new Error(`Stok untuk produk ${p?.name ?? 'yang Anda pilih'} tidak mencukupi.`);
        }
      }

      const createdOrder = await tx.order.create({
        data: {
          userId,
          totalAmount,
          status: 'PENDING',
          shippingAddress,
          paymentMethod: 'midtrans',
          midtransOrderId,
          snapToken,
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: productMap.get(item.productId)!.price,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });

      const cart = await tx.cart.findUnique({ where: { userId } });
      if (cart !== null) {
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      }

      return createdOrder;
    });

    return res.status(201).json({ ...order, snapToken });
  } catch (error) {
    console.error("[checkout]", error);
    if (error instanceof MidtransConfigurationError) {
      return res.status(503).json({ message: error.message });
    }
    if (error instanceof Error && (error.message.startsWith('Stok') || error.message.startsWith('Produk dengan ID'))) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

export default router;
