// Simple client-side cart (no backend). Prices are strings in product dataset converted to numbers.
// Currency symbol is '₹' in UI strings but calculations use numbers.

(() => {
  // Helpers
  const qs = sel => document.querySelector(sel);
  const qsa = sel => Array.from(document.querySelectorAll(sel));
  const formatCurrency = n => '₹' + Number(n).toFixed(2);

  // State
  const cart = {}; // { productId: { id, name, price, qty, img } }

  // Elements
  const cartCount = qs('#cartCount');
  const cartItemsEl = qs('#cartItems');
  const cartTotalEl = qs('#cartTotal');
  const miniSummary = qs('#miniSummary');

  // Update UI functions
  function updateCartUI() {
    const items = Object.values(cart);
    const totalQty = items.reduce((s, it) => s + it.qty, 0);
    const totalPrice = items.reduce((s, it) => s + it.qty * it.price, 0);

    // Cart count badge
    cartCount.textContent = totalQty;
    cartCount.style.display = totalQty ? 'inline-block' : 'none';

    // Cart items list
    if (!items.length) {
      cartItemsEl.innerHTML = '<p class="text-muted">Cart is empty.</p>';
      miniSummary.innerHTML = '<p>No items in cart.</p>';
    } else {
      cartItemsEl.innerHTML = items.map(it => `
        <div class="cart-item border-bottom pb-2">
          <img src="${it.img}" alt="${it.name}">
          <div class="flex-grow-1">
            <div class="d-flex justify-content-between align-items-start">
              <strong>${it.name}</strong>
              <button class="btn btn-sm btn-link text-danger remove-item" data-id="${it.id}"><i class="fa fa-trash"></i></button>
            </div>
            <div class="d-flex gap-2 align-items-center mt-1">
              <input class="form-control form-control-sm cart-qty" data-id="${it.id}" value="${it.qty}" style="width:70px" type="number" min="1">
              <small class="text-muted">${formatCurrency(it.price)} each</small>
            </div>
          </div>
        </div>
      `).join('');
      // mini summary
      miniSummary.innerHTML = items.map(it => `<div class="d-flex justify-content-between"><small>${it.name} × ${it.qty}</small><small>${formatCurrency(it.qty * it.price)}</small></div>`).join('') + `<hr><div class="d-flex justify-content-between"><strong>Total</strong><strong>${formatCurrency(totalPrice)}</strong></div>`;
    }

    cartTotalEl.textContent = formatCurrency(totalPrice);

    // Attach listeners for qty and remove
    qsa('.cart-qty').forEach(input => {
      input.addEventListener('change', e => {
        const id = e.target.dataset.id;
        let q = parseInt(e.target.value) || 1;
        if (q < 1) q = 1;
        cart[id].qty = q;
        updateCartUI();
      });
    });

    qsa('.remove-item').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = e.currentTarget.dataset.id;
        delete cart[id];
        updateCartUI();
      });
    });
  }

  // Add product to cart
  function addToCart({ id, name, price, img }, qty = 1) {
    if (cart[id]) cart[id].qty += qty;
    else cart[id] = { id, name, price: Number(price), qty, img };
    updateCartUI();
  }

  // Wire up add-to-cart buttons
  qsa('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', e => {
      const card = e.currentTarget.closest('.product-card');
      const id = card.dataset.id;
      const name = card.dataset.name;
      const price = Number(card.dataset.price);
      const img = card.dataset.img || card.querySelector('img').src;
      addToCart({ id, name, price, img }, 1);
      // show offcanvas
      const off = new bootstrap.Offcanvas('#cartCanvas');
      off.show();
    });
  });

  // Quick view modal
  let currentModalId = null;
  const modalEl = qs('#productModal');
  const bsModal = new bootstrap.Modal(modalEl);
  const modalTitle = qs('#modalTitle');
  const modalImage = qs('#modalImage');
  const modalPrice = qs('#modalPrice');
  const modalDesc = qs('#modalDesc');
  const modalQty = qs('#modalQty');
  const modalAddBtn = qs('#modalAddBtn');

  qsa('.quickview').forEach(btn => {
    btn.addEventListener('click', e => {
      const card = e.currentTarget.closest('.product-card');
      const id = card.dataset.id;
      const name = card.dataset.name;
      const price = card.dataset.price;
      const img = card.dataset.img || card.querySelector('img').src;
      currentModalId = id;
      modalTitle.textContent = name;
      modalImage.src = img;
      modalPrice.textContent = formatCurrency(Number(price));
      modalDesc.textContent = 'this  is your prodect choose and buy it.';
      modalQty.value = 1;
      modalAddBtn.dataset.id = id;
      modalAddBtn.dataset.name = name;
      modalAddBtn.dataset.price = price;
      modalAddBtn.dataset.img = img;
      bsModal.show();
    });
  });

  modalAddBtn.addEventListener('click', e => {
    const id = e.currentTarget.dataset.id;
    const name = e.currentTarget.dataset.name;
    const price = Number(e.currentTarget.dataset.price);
    const img = e.currentTarget.dataset.img;
    const qty = parseInt(modalQty.value) || 1;
    addToCart({ id, name, price, img }, qty);
    bsModal.hide();
  });

  // Clear cart
  qs('#clearCart').addEventListener('click', () => {
    if (!confirm('Clear the cart?')) return;
    Object.keys(cart).forEach(k => delete cart[k]);
    updateCartUI();
  });

  // Checkout form (demo)
  qs('#checkoutForm').addEventListener('submit', e => {
    e.preventDefault();
    const items = Object.values(cart);
    if (!items.length) {
      alert('Your cart is empty. Add some items before checkout.');
      return;
    }
    // Gather form fields
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const address = formData.get('address');

    // This is demo-only: show a simple confirmation
    let total = items.reduce((s, it) => s + it.qty * it.price, 0);
    alert(`Thanks ${name}! Your order total is ${formatCurrency(total)}.\n(Checkout flow to be integrated with backend/payment gateway.)`);
    // clear cart after "order"
    Object.keys(cart).forEach(k => delete cart[k]);
    updateCartUI();
    e.target.reset();
    // scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Initial UI update
  updateCartUI();

})();
