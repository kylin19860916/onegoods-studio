const params = new URLSearchParams(location.search);
const status = document.getElementById('payment-result');
const refresh = document.getElementById('payment-refresh');

async function loadPayment() {
  refresh.disabled = true;
  try {
    const response = await fetch('/api/store-payment/status?' + new URLSearchParams({
      id: params.get('id') || '', token: params.get('token') || '',
    }), { cache: 'no-store', referrerPolicy: 'no-referrer' });
    if (!response.ok) {
      status.textContent = response.status === 404 ? status.dataset.notFound : status.dataset.unavailable;
      return;
    }
    const order = await response.json();
    status.textContent = order.paid ? status.dataset.paid : status.dataset.pending;
    document.getElementById('payment-order').textContent = order.id + ' · NT$' + order.amount.toLocaleString('en-TW');
  } catch {
    status.textContent = status.dataset.unavailable;
  } finally {
    refresh.disabled = false;
  }
}
refresh.addEventListener('click', loadPayment);
loadPayment();
