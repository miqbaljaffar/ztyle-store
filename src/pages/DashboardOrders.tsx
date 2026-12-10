import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { EyeIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import Pagination from '../ui/pagination';
import { useNotificationStore } from '../store/notification';

interface Order {
  id: number;
  user: { name: string };
  createdAt: string;
  totalAmount: number;
  status: string;
  paymentProof: string | null;
}

const ProofModal = ({ imageUrl, onClose }: { imageUrl: string; onClose: () => void }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-label="Bukti pembayaran">
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-4">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup bukti pembayaran"
          className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-700 font-bold text-white transition-colors hover:bg-red-800"
        >
          &times;
        </button>
        <div className="relative flex h-[70vh] max-h-[500px] w-full items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
          <img src={imageUrl} alt="Bukti pembayaran" className="max-h-full max-w-full object-contain" style={{ aspectRatio: '4 / 3' }} />
        </div>
      </div>
    </div>
  );
};

const getStatusBadge = (status: string) => {
  switch (status.toUpperCase()) {
    case 'PAID':
    case 'SHIPPED':
    case 'DELIVERED':
      return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 uppercase tracking-wider">Paid / Shipped</span>;
    case 'WAITING_CONFIRMATION':
      return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700 uppercase tracking-wider">Menunggu Konfirmasi</span>;
    case 'CANCELLED':
      return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 uppercase tracking-wider">Dibatalkan</span>;
    case 'PENDING':
    default:
      return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700 uppercase tracking-wider">Pending</span>;
  }
};

function OrdersComponent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewingProof, setViewingProof] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const closeProof = useCallback(() => setViewingProof(null), []);

  const [searchParams] = useSearchParams();
  const currentPage = Number(searchParams.get('page')) || 1;

  const decrementCount = useNotificationStore((state) => state.decrementCount);

  const fetchOrders = async (page: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/orders/all?page=${page}`);
      if (!res.ok) throw new Error('Gagal mengambil data pesanan.');
      const data = await res.json();
      if (data && Array.isArray(data.orders)) {
        setOrders(data.orders);
        setTotalPages(data.totalPages);
      } else {
        setOrders([]);
        setTotalPages(0);
      }
    } catch (error) {
      console.error(error);
      toast.error('Gagal memuat data pesanan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage]);

  const handleUpdateStatus = async (orderId: number, newStatus: 'PAID' | 'CANCELLED') => {
    const isConfirming = newStatus === 'PAID';
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin ${isConfirming ? 'mengonfirmasi' : 'membatalkan'} pesanan ini?`);
    if (!isConfirmed) return;

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        throw new Error('Gagal memperbarui status pesanan.');
      }
      toast.success('Status pesanan berhasil diperbarui!');
      decrementCount();
      fetchOrders(currentPage);
    } catch (error) {
      toast.error('Gagal memperbarui status pesanan.');
    }
  };

  if (isLoading && orders.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">Manajemen Pesanan</h1>
        <p className="text-gray-500 mt-1.5 text-sm">Lacak dan kelola semua pesanan yang masuk dari pelanggan.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th scope="col" className="px-6 py-4 font-bold text-gray-400 uppercase tracking-wider text-xs">Order ID</th>
                <th scope="col" className="px-6 py-4 font-bold text-gray-400 uppercase tracking-wider text-xs">Pelanggan</th>
                <th scope="col" className="px-6 py-4 font-bold text-gray-400 uppercase tracking-wider text-xs">Tanggal</th>
                <th scope="col" className="px-6 py-4 font-bold text-gray-400 uppercase tracking-wider text-xs">Total</th>
                <th scope="col" className="px-6 py-4 font-bold text-gray-400 uppercase tracking-wider text-xs">Status</th>
                <th scope="col" className="px-6 py-4 font-bold text-gray-400 uppercase tracking-wider text-xs text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-blue-600">#ZTYLE-{order.id}</td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{order.user?.name || 'Customer'}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-900">Rp{order.totalAmount.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4">{getStatusBadge(order.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center items-center gap-1.5">
                      {order.paymentProof && (
                        <button
                          type="button"
                          onClick={() => setViewingProof(order.paymentProof)}
                          aria-label={`Lihat bukti pembayaran pesanan ${order.id}`}
                          className="min-w-11 rounded-lg bg-gray-50 p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-blue-700"
                          title="Lihat Bukti Bayar"
                        >
                          <EyeIcon className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                      {order.status === 'WAITING_CONFIRMATION' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(order.id, 'PAID')}
                            aria-label={`Konfirmasi pembayaran pesanan ${order.id}`}
                            className="min-w-11 rounded-lg bg-green-50 p-2 text-green-700 transition-colors hover:bg-green-100"
                            title="Konfirmasi Pembayaran"
                          >
                            <CheckCircleIcon className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(order.id, 'CANCELLED')}
                            aria-label={`Batalkan pesanan ${order.id}`}
                            className="min-w-11 rounded-lg bg-red-50 p-2 text-red-700 transition-colors hover:bg-red-100"
                            title="Batalkan Pesanan"
                          >
                            <XCircleIcon className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && !isLoading && (
            <p className="text-center text-gray-500 py-10 text-sm">Belum ada pesanan yang masuk.</p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </div>

      {viewingProof && <ProofModal imageUrl={viewingProof} onClose={closeProof} />}
    </div>
  );
}

export default function DashboardOrders() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    }>
      <OrdersComponent />
    </Suspense>
  );
}
