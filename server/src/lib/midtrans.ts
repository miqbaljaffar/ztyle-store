import MidtransClient from 'midtrans-client';
import { APP_URL } from './config';

export class MidtransConfigurationError extends Error {
  constructor() {
    super('Pembayaran belum dikonfigurasi. Hubungi administrator.');
    this.name = 'MidtransConfigurationError';
  }
}

export interface MidtransItemDetail {
  id: string;
  price: number;
  quantity: number;
  name: string;
}

export interface MidtransCustomerDetail {
  first_name: string;
  email: string;
  phone?: string;
}

export interface CreateSnapTransactionParams {
  orderId: string;       
  grossAmount: number;   
  itemDetails: MidtransItemDetail[];
  customerDetails: MidtransCustomerDetail;
}

function getSnapClient() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  const clientKey = (
    process.env.MIDTRANS_CLIENT_KEY || process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
  )?.trim();
  if (!serverKey || !clientKey) throw new MidtransConfigurationError();

  return new MidtransClient.Snap({
    isProduction: process.env.NODE_ENV === 'production',
    serverKey,
    clientKey,
  });
}

export async function createSnapTransaction(params: CreateSnapTransactionParams): Promise<string> {
  const { orderId, grossAmount, itemDetails, customerDetails } = params;

  const parameter = {
    transaction_details: {
      order_id: orderId,
      gross_amount: grossAmount,
    },
    item_details: itemDetails,
    customer_details: customerDetails,
    callbacks: {
      finish: `${APP_URL}/payment/success`,
      error: `${APP_URL}/payment/error`,
      pending: `${APP_URL}/payment/pending`,
    },
  };

  const transaction = await getSnapClient().createTransaction(parameter);
  return transaction.token;
}
