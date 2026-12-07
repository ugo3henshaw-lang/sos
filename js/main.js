const WHATSAPP_NUMBER = '2349069294868';
const products = [
  { id: 'sos-shirt', name: 'SOS Shirt', label: 'Save our Styles', category: 'Signature', price: 13000, image: 'css/1000018110.png' },
  { id: 'sos-wear', name: 'SOS Wear', label: 'Wear your story, leave your mark', category: 'Everyday', price: 13000, image: 'css/1000018109.png' },
  { id: 'sos-file002', name: 'SOS FILE-002', label: 'Recovered Transmission', category: 'Archives', price: 13000, image: 'css/1000018108.png' }
];
const productColors = ['Black', 'White', 'Cream'];
const productSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const formatPrice = (amount) => `₦${amount.toLocaleString('en-NG')}`;
let cart = [];
try {
  const savedCart = JSON.parse(localStorage.getItem('sos-cart') || '[]');
  if (Array.isArray(savedCart)) {
    cart = savedCart.filter((item) => products.some((product) => product.id === item.id) && productColors.includes(item.color) && productSizes.includes(item.size) && Number.isInteger(item.quantity) && item.quantity > 0);
  }
} catch {
  localStorage.removeItem('sos-cart');
}
let activeFilter = 'all';
let sortMode = 'featured';

function saveCart() {
  localStorage.setItem('sos-cart', JSON.stringify(cart));
  renderCart();
}
function addToCart(id, color, size) {
  const found = cart.find((item) => item.id === id && item.color === color && item.size === size);
  if (found) found.quantity += 1;
  else cart.push({ id, color, size, quantity: 1 });
  saveCart();
  showToast('Added to your bag');
}
function changeQuantity(index, change) {
  const item = cart[index];
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart.splice(index, 1);
  saveCart();
}
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach((el) => { el.textContent = count; });
  const container = document.querySelector('.cart-items');
  if (!container) return;
  container.innerHTML = cart.map((item, index) => {
    const product = products.find((entry) => entry.id === item.id);
    if (!product) return '';
    return `<div class="cart-item"><div class="cart-thumb"><img src="${product.image}" alt="${product.name}" loading="lazy"></div><div><div class="cart-item-name">${product.name}</div><div class="cart-item-variant">${item.color} · Size ${item.size}</div><div class="cart-item-price">${formatPrice(product.price)} each</div><div class="quantity-control"><button data-quantity="-1" data-index="${index}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-quantity="1" data-index="${index}" aria-label="Increase quantity">+</button></div></div><button class="remove-item" data-remove="${index}" aria-label="Remove ${product.name}, ${item.color}, size ${item.size}">×</button></div>`;
  }).join('');
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  document.querySelectorAll('.cart-subtotal').forEach((el) => { el.textContent = formatPrice(subtotal); });
  document.querySelectorAll('.subtotal-row span').forEach((el) => { el.textContent = 'Items subtotal'; });
  document.querySelectorAll('.cart-summary > p').forEach((el) => { el.textContent = 'Delivery cost and estimated timing are confirmed with you on WhatsApp before order confirmation.'; });
  const empty = document.querySelector('.cart-empty');
  if (empty) empty.hidden = cart.length > 0;
}
function openCart() {
  const drawer = document.querySelector('.cart-drawer');
  const overlay = document.querySelector('.cart-overlay');
  drawer?.classList.add('open');
  drawer?.setAttribute('aria-hidden', 'false');
  if (overlay) overlay.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  const drawer = document.querySelector('.cart-drawer');
  const overlay = document.querySelector('.cart-overlay');
  drawer?.classList.remove('open');
  drawer?.setAttribute('aria-hidden', 'true');
  if (overlay) overlay.hidden = true;
  document.body.style.overflow = '';
}
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2100);
}
function createDeliveryAddressField() {
  const summary = document.querySelector('.cart-summary');
  if (!summary || summary.querySelector('#delivery-address')) return;
  const checkoutButton = summary.querySelector('.checkout-button');
  if (!checkoutButton) return;
  const field = document.createElement('div');
  field.className = 'delivery-address-field';
  field.innerHTML = '<label for="delivery-address">Delivery address <span>Required</span></label><textarea id="delivery-address" name="deliveryAddress" rows="3" autocomplete="street-address" placeholder="Street, area, city, and any helpful directions" required></textarea><small>Complimentary delivery on orders over ₦100,000. Any delivery fee and estimated timing will be confirmed with you before your order is finalized.</small>';
  summary.insertBefore(field, checkoutButton);
  const addressField = field.querySelector('textarea');
  addressField.addEventListener('input', () => addressField.setCustomValidity(''));
}
function productCard(product) {
  const productUrl = `product.html?id=${encodeURIComponent(product.id)}`;
  return `<article class="product-card"><div class="product-image product-photo"><a class="product-card-link" href="${productUrl}" aria-label="View ${product.name}"><img src="${product.image}" alt="${product.name} T-shirt — ${product.label}" loading="lazy"></a><span class="product-badge">${product.category}</span><button class="add-button" data-add="${product.id}" aria-label="Choose options for ${product.name}">+</button></div><div class="product-info"><div><p class="product-name"><a href="${productUrl}">${product.name}</a></p><p class="product-category">${product.label}</p></div><span class="product-price">${formatPrice(product.price)}</span></div></article>`;
}
function renderProductDetail() {
  const container = document.querySelector('[data-product-detail]');
  if (!container) return null;
  const requestedId = new URLSearchParams(window.location.search).get('id');
  const product = products.find((entry) => entry.id === requestedId) || products[0];
  document.title = `${product.name} — SOS`;
  const breadcrumb = document.querySelector('[data-breadcrumb-product]');
  if (breadcrumb) breadcrumb.textContent = product.name;
  const descriptions = {
    'sos-shirt': 'A statement piece with the SOS mark and the words “Save our Styles.” A daily reminder to wear your story and leave your mark.',
    'sos-wear': 'A clean SOS emblem on the front, made for the message: wear your story and leave your mark.',
    'sos-file002': 'A graphic from the SOS archives: FILE-002, Recovered Transmission. Made for those who know how to find the signal.'
  };
  container.innerHTML = `<div class="product-detail-image"><img src="${product.image}" alt="${product.name} — ${product.label}"><span class="product-detail-stamp">SOS<br>STUDIO<br>№ 01</span></div><div class="product-detail-copy"><p class="eyebrow">${product.category} · Strive. Overcome. Succeed.</p><h1>${product.name}</h1><p class="product-detail-label">${product.label}</p><p class="product-detail-price">${formatPrice(product.price)}</p><p class="product-detail-description">${descriptions[product.id]}</p><form class="product-detail-form"><fieldset class="variant-fieldset"><legend>Color <span>Choose one</span></legend><div class="color-options">${productColors.map((color) => `<label class="color-option"><input type="radio" name="color" value="${color}" required><span class="color-swatch swatch-${color.toLowerCase()}"></span><span>${color}</span></label>`).join('')}</div></fieldset><label class="size-label" for="detail-size">Size</label><select id="detail-size" name="size" required><option value="" disabled selected>Select a size</option>${productSizes.map((size) => `<option value="${size}">${size}</option>`).join('')}</select><a class="size-help-link" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi SOS, can you help me choose a size for ${product.name}?`)}" target="_blank" rel="noreferrer">Need size help? Chat with us ↗</a><button class="button button-dark product-detail-submit" type="submit">Add to bag <span>↗</span></button></form><div class="product-info-accordions"><details><summary>Size & fit guidance</summary><p>Sizes XS–XXL are available. Detailed garment measurements are not listed online yet. Message us with your usual size and preferred fit, and we’ll help before you order.</p></details><details><summary>Fabric & care</summary><p>Fabric composition and care instructions are not listed online yet. <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi SOS, can you share the fabric and care details for ${product.name}?`)}" target="_blank" rel="noreferrer">Ask SOS for verified details ↗</a></p></details><details><summary>Delivery information</summary><p>Complimentary delivery applies to orders over ₦100,000. Delivery cost and estimated timing are confirmed with you on WhatsApp before your order is finalized.</p></details></div><a class="text-link back-to-shop" href="shop.html">← Back to all products</a></div>`;
  return product;
}
function openVariantDialog(id) {
  const product = products.find((entry) => entry.id === id);
  const dialog = document.querySelector('#variant-dialog');
  if (!product || !dialog) return;
  dialog.querySelector('.variant-product-name').textContent = product.name;
  dialog.querySelector('.variant-product-price').textContent = formatPrice(product.price);
  dialog.querySelector('#variant-product-id').value = product.id;
  dialog.showModal();
}
function createVariantDialog() {
  const dialog = document.createElement('dialog');
  dialog.id = 'variant-dialog';
  dialog.className = 'variant-dialog';
  dialog.setAttribute('aria-labelledby', 'variant-dialog-title');
  dialog.innerHTML = `<form class="variant-form"><button class="variant-close" type="button" aria-label="Close product options">×</button><p class="eyebrow">Make it yours</p><h2 id="variant-dialog-title">Choose your options</h2><p class="variant-product-name"></p><p class="variant-product-price"></p><input id="variant-product-id" name="productId" type="hidden"><fieldset class="variant-fieldset"><legend>Color <span>Choose one</span></legend><div class="color-options">${productColors.map((color) => `<label class="color-option"><input type="radio" name="color" value="${color}" required><span class="color-swatch swatch-${color.toLowerCase()}"></span><span>${color}</span></label>`).join('')}</div></fieldset><label class="size-label" for="variant-size">Size</label><select id="variant-size" name="size" required><option value="" disabled selected>Select a size</option>${productSizes.map((size) => `<option value="${size}">${size}</option>`).join('')}</select><button class="button button-dark variant-submit" type="submit">Add to bag <span>↗</span></button></form>`;
  document.body.append(dialog);
  return dialog;
}
function renderProducts() {
  document.querySelectorAll('[data-products]').forEach((grid) => {
    const currentId = new URLSearchParams(window.location.search).get('id');
    const isRelated = grid.dataset.products === 'related';
    let visible = isRelated ? products.filter((product) => product.id !== currentId) : products.filter((product) => {
      const matchesCategory = activeFilter === 'all' || product.category.toLowerCase() === activeFilter;
      const searchTerm = document.querySelector('#product-search')?.value.trim().toLowerCase() || '';
      const matchesSearch = !searchTerm || `${product.name} ${product.label} ${product.category}`.toLowerCase().includes(searchTerm);
      return matchesCategory && matchesSearch;
    });
    if (!isRelated && sortMode === 'name-asc') visible = [...visible].sort((a, b) => a.name.localeCompare(b.name));
    if (!isRelated && sortMode === 'price-asc') visible = [...visible].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
    if (!isRelated && sortMode === 'price-desc') visible = [...visible].sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
    grid.innerHTML = visible.length ? visible.map(productCard).join('') : '<p class="no-products">No designs match your search. Try another name or category.</p>';
    const total = grid.closest('.shop-content')?.querySelector('.product-total');
    if (total) total.textContent = `Showing ${visible.length} of ${products.length} designs`;
  });
}
function initializeCampaignSlideshow() {
  const slideshow = document.querySelector('[data-campaign-slideshow]');
  if (!slideshow) return;
  const slides = [...slideshow.querySelectorAll('.campaign-slide')];
  const dots = [...slideshow.querySelectorAll('.campaign-dot')];
  const counter = slideshow.querySelector('.campaign-counter');
  if (slides.length < 2) return;
  let activeIndex = 0;
  let timer;
  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, dotIndex) => {
      const active = dotIndex === activeIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-current', String(active));
    });
    if (counter) counter.innerHTML = `${String(activeIndex + 1).padStart(2, '0')} <span>/</span> ${String(slides.length).padStart(2, '0')}`;
  };
  const restartAutoplay = () => {
    window.clearInterval(timer);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !slideshow.matches(':hover') && !slideshow.contains(document.activeElement)) {
      timer = window.setInterval(() => showSlide(activeIndex + 1), 5500);
    }
  };
  slideshow.addEventListener('click', (event) => {
    if (event.target.closest('[data-slide-previous]')) showSlide(activeIndex - 1);
    else if (event.target.closest('[data-slide-next]')) showSlide(activeIndex + 1);
    else {
      const dot = event.target.closest('[data-slide-to]');
      if (dot) showSlide(Number(dot.dataset.slideTo));
      else return;
    }
    restartAutoplay();
  });
  slideshow.addEventListener('mouseenter', () => window.clearInterval(timer));
  slideshow.addEventListener('mouseleave', restartAutoplay);
  slideshow.addEventListener('focusin', () => window.clearInterval(timer));
  slideshow.addEventListener('focusout', (event) => {
    if (!slideshow.contains(event.relatedTarget)) restartAutoplay();
  });
  restartAutoplay();
}
function orderOnWhatsApp() {
  if (!cart.length) {
    showToast('Your bag is empty');
    return;
  }
  const addressField = document.querySelector('#delivery-address');
  if (!addressField || !addressField.reportValidity()) return;
  const address = addressField.value.trim();
  if (!address) {
    addressField.setCustomValidity('Please enter your delivery address.');
    addressField.reportValidity();
    return;
  }
  addressField.setCustomValidity('');
  const lines = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `• ${product.name} — ${product.label} — ${item.color}, size ${item.size} × ${item.quantity}: ${formatPrice(product.price * item.quantity)}`;
  });
  const subtotal = cart.reduce((sum, item) => sum + products.find((product) => product.id === item.id).price * item.quantity, 0);
  const message = `Hello SOS! I'd like to request this order:\n\n${lines.join('\n')}\n\nItems subtotal: ${formatPrice(subtotal)}\nDelivery fee and estimated timing: Please confirm with me\n\nDelivery address:\n${address}\n\nPlease confirm availability and the final delivery details before finalizing my order. Thank you!`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  const variantDialog = createVariantDialog();
  const detailProduct = renderProductDetail();
  initializeCampaignSlideshow();
  renderProducts();
  createDeliveryAddressField();
  renderCart();
  document.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]');
    if (add) openVariantDialog(add.dataset.add);
    const quantity = event.target.closest('[data-quantity]');
    if (quantity) changeQuantity(Number(quantity.dataset.index), Number(quantity.dataset.quantity));
    const remove = event.target.closest('[data-remove]');
    if (remove) { cart.splice(Number(remove.dataset.remove), 1); saveCart(); }
    if (event.target.closest('.cart-trigger')) openCart();
    if (event.target.closest('.cart-close') || event.target.classList.contains('cart-overlay')) closeCart();
    if (event.target.closest('.checkout-button')) orderOnWhatsApp();
    if (event.target.closest('.menu-toggle')) {
      const button = event.target.closest('.menu-toggle');
      const nav = document.querySelector('.main-nav');
      const isOpen = nav.classList.toggle('open');
      button.setAttribute('aria-expanded', String(isOpen));
      button.textContent = isOpen ? '×' : '☰';
    }
  });
  variantDialog.querySelector('.variant-close').addEventListener('click', () => variantDialog.close());
  variantDialog.addEventListener('click', (event) => { if (event.target === variantDialog) variantDialog.close(); });
  variantDialog.querySelector('.variant-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    addToCart(formData.get('productId'), formData.get('color'), formData.get('size'));
    event.currentTarget.reset();
    variantDialog.close();
  });
  document.querySelector('.product-detail-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    addToCart(detailProduct.id, formData.get('color'), formData.get('size'));
    event.currentTarget.reset();
  });
  document.querySelector('#sort-products')?.addEventListener('change', (event) => { sortMode = event.target.value; renderProducts(); });
  document.querySelector('#product-search')?.addEventListener('input', renderProducts);
  document.querySelectorAll('.filter-button').forEach((button) => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      document.querySelectorAll('.filter-button').forEach((filterButton) => {
        const active = filterButton === button;
        filterButton.classList.toggle('active', active);
        filterButton.setAttribute('aria-pressed', String(active));
      });
      renderProducts();
    });
  });
  document.querySelector('.contact-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = `Hello SOS! My name is ${data.get('name')}. My email is ${data.get('email')}.\n\n${data.get('message')}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  });
  document.querySelector('.newsletter-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    event.currentTarget.reset();
    showToast('Thanks for joining us!');
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeCart(); });
});
