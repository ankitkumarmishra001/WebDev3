import { useState, useEffect, useCallback } from 'react';
import { Search, Eye } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { adminService, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const AdminOrders = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [pendingCancel, setPendingCancel] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getOrders({ search, status: statusFilter, limit: 50 });
      setOrders(data.orders || []);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const applyStatusChange = async (orderId, nextStatus) => {
    try {
      const data = await adminService.updateOrderStatus(orderId, { orderStatus: nextStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.order);
      }
      showToast(`Order updated to ${nextStatus}`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleStatusSelect = (order, nextStatus) => {
    if (nextStatus === order.orderStatus) return;
    if (nextStatus === 'Cancelled') {
      setPendingCancel({ orderId: order._id, orderRef: order.orderReference });
      return;
    }
    applyStatusChange(order._id, nextStatus);
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '20px' }}>Manage Orders</h1>

      <div className="card" style={{ marginBottom: '18px', padding: '14px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '240px' }}>
          <Search size={18} color="#64748b" />
          <input
            className="form-control"
            placeholder="Search by Order Ref, Customer Name, or Mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-control"
          style={{ width: 'auto', minWidth: '180px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Order Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="data-table-wrap">
        {loading ? (
          <div className="skeleton" style={{ height: '260px', width: '100%' }} />
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order Ref</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Update Fulfilment</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><strong>{o.orderReference}</strong></td>
                  <td>
                    <div>{o.userId?.name || o.addressSnapshot?.fullName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {o.userId?.email || o.addressSnapshot?.mobile}
                    </div>
                  </td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td><strong>{formatCurrency(o.total)}</strong></td>
                  <td>
                    {o.paymentMethod}
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{o.paymentStatus}</div>
                  </td>
                  <td>
                    <span className={`status-badge status-${o.orderStatus}`}>{o.orderStatus}</span>
                  </td>
                  <td>
                    <select
                      className="form-control"
                      style={{ padding: '6px 10px', fontSize: '0.82rem', minWidth: '130px' }}
                      value={o.orderStatus}
                      disabled={o.orderStatus === 'Cancelled'}
                      onChange={(e) => handleStatusSelect(o, e.target.value)}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setSelectedOrder(o)}
                    >
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="modal-card" style={{ maxWidth: '620px', maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                Order #{selectedOrder.orderReference}
              </h2>
              <span className={`status-badge status-${selectedOrder.orderStatus}`}>
                {selectedOrder.orderStatus}
              </span>
            </div>

            <div style={{ fontSize: '0.88rem', marginBottom: '14px', color: '#334155' }}>
              <strong>Delivery Address:</strong><br />
              {selectedOrder.addressSnapshot.fullName} ({selectedOrder.addressSnapshot.mobile})<br />
              {selectedOrder.addressSnapshot.houseDetails}, {selectedOrder.addressSnapshot.street},{' '}
              {selectedOrder.addressSnapshot.locality}, {selectedOrder.addressSnapshot.city},{' '}
              {selectedOrder.addressSnapshot.state} - {selectedOrder.addressSnapshot.postalCode}
            </div>

            <div style={{ marginBottom: '14px' }}>
              <strong style={{ fontSize: '0.88rem' }}>Items:</strong>
              {selectedOrder.itemsSnapshot.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.86rem' }}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <strong>{formatCurrency(item.lineTotal)}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem', marginBottom: '16px' }}>
              <span>Total Paid ({selectedOrder.paymentMethod})</span>
              <span>{formatCurrency(selectedOrder.total)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-navy btn-sm" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel Customer Order?"
        message={`Cancelling order #${pendingCancel?.orderRef} will restore item stock and cannot be undone.`}
        confirmLabel="Yes, Cancel Order"
        onConfirm={() => {
          if (pendingCancel) {
            applyStatusChange(pendingCancel.orderId, 'Cancelled');
            setPendingCancel(null);
          }
        }}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
};

export default AdminOrders;
