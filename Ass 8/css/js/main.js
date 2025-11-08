// main.js — cart + UI interactions (English version)
document.addEventListener('DOMContentLoaded', function() {
  // helper: get/set cart in localStorage
  function getCart(){ return JSON.parse(localStorage.getItem('ministore_cart') || '[]'); }
  function setCart(cart){ localStorage.setItem('ministore_cart', JSON.stringify(cart)); updateCartCount(); }

  // update cart count badges
  function updateCartCount(){
    const count = getCart().reduce((s,i)=>s + i.qty, 0);
    document.querySelectorAll('#cart-count, #cart-count-2').forEach(el => { if(el) el.textContent = count; });
  }
  updateCartCount();

  // Add to cart from product card
  document.querySelectorAll('.add-to-cart').forEach(btn=>{
    btn.addEventListener('click', function(e){
      const card = e.target.closest('.product-item');
      addProductFromCard(card);
      // visual feedback (jQuery fade effect if available)
      if(window.jQuery){
        $(e.target).fadeOut(100).fadeIn(100);
      }
    });
  });

  // Add product helper
  function addProductFromCard(card){
    if(!card) return;
    const id = card.dataset.id;
    const title = card.dataset.title;
    const price = parseFloat(card.dataset.price);
    const img = card.querySelector('img') ? card.querySelector('img').getAttribute('src') : '';
    const cart = getCart();
    const found = cart.find(i => i.id === id);
    if(found){ found.qty += 1; } else { cart.push({id, title, price, img, qty:1}); }
    setCart(cart);
  }

  // Modal population (view details)
  const productModalEl = document.getElementById('productModal');
  if(productModalEl){
    productModalEl.addEventListener('show.bs.modal', function(e){
      const button = (e.relatedTarget && e.relatedTarget.closest('.product-item')) || e.relatedTarget;
      let item = button && button.closest ? button.closest('.product-item') : null;
      if(!item && e.relatedTarget && e.relatedTarget.dataset) {
        item = e.relatedTarget;
      }
      const title = item ? item.dataset.title : 'Product';
      const price = item ? item.dataset.price : '0';
      const desc = item ? item.dataset.desc : '';
      const id = item ? item.dataset.id : '';
      const img = item && item.querySelector('img') ? item.querySelector('img').getAttribute('src') : 'img/feat1.jpg';
      productModalEl.querySelector('#modalTitle').textContent = title;
      productModalEl.querySelector('#modalPrice').textContent = price + ' $';
      productModalEl.querySelector('#modalDesc').textContent = desc;
      productModalEl.querySelector('#modalImage').setAttribute('src', img);
      // attach add handler
      const addBtn = productModalEl.querySelector('#modalAdd');
      addBtn.onclick = function(){ addToCartByData({id, title, price: parseFloat(price), img}); bootstrap.Modal.getInstance(productModalEl).hide(); };
    });
  }

  function addToCartByData({id,title,price,img}){
    if(!id) return;
    const cart = getCart();
    const found = cart.find(i=>i.id===id);
    if(found) found.qty += 1; else cart.push({id,title,price,qty:1,img});
    setCart(cart);
  }

  // Filters with jQuery animation fallback
  document.querySelectorAll('.filter-btn').forEach(btn=>{
    btn.addEventListener('click', function(){
      const cat = this.dataset.category;
      const items = document.querySelectorAll('.product-item');
      if(cat === 'all'){ items.forEach(it=>it.style.display = ''); }
      else { items.forEach(it=> it.dataset.category === cat ? it.style.display = '' : it.style.display = 'none'); }
      if(window.jQuery){
        $('.product-item:visible').hide().fadeIn(250);
      }
    });
  });

  // CART PAGE: render cart
  function renderCartPage(){
    const cartArea = document.getElementById('cartArea');
    if(!cartArea) return;
    const cart = getCart();
    if(cart.length === 0){
      cartArea.innerHTML = '<div class="alert alert-info">Your cart is empty. <a href="products.html">Go to catalog</a></div>';
      return;
    }
    let html = `<div class="table-responsive"><table class="table align-middle"><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead><tbody>`;
    cart.forEach(item => {
      html += `<tr data-id="${item.id}">
        <td class="d-flex align-items-center gap-3"><img src="${item.img}" style="width:72px;height:56px;object-fit:cover;border-radius:6px"> <div><strong>${item.title}</strong></div></td>
        <td>${item.price.toFixed(2)} $</td>
        <td><input type="number" min="1" value="${item.qty}" class="form-control qty-input" style="width:84px"></td>
        <td class="item-total">${(item.price * item.qty).toFixed(2)} $</td>
        <td><button class="btn btn-sm btn-outline-danger remove-item">Remove</button></td>
      </tr>`;
    });
    const total = cart.reduce((s,i)=>s + i.price * i.qty, 0);
    html += `</tbody></table></div>
      <div class="d-flex justify-content-between align-items-center mt-3">
        <div><a href="products.html" class="btn btn-outline-secondary">Continue shopping</a></div>
        <div><strong>Total: ${total.toFixed(2)} $</strong> <button class="btn btn-success ms-3" id="checkoutBtn">Checkout</button></div>
      </div>`;
    cartArea.innerHTML = html;

    // attach events
    cartArea.querySelectorAll('.qty-input').forEach(input=>{
      input.addEventListener('change', function(){
        const tr = this.closest('tr');
        const id = tr.dataset.id;
        let val = parseInt(this.value) || 1;
        if(val < 1) val = 1;
        const cart = getCart();
        const it = cart.find(x=>x.id===id);
        if(it){ it.qty = val; setCart(cart); renderCartPage(); }
      });
    });
    cartArea.querySelectorAll('.remove-item').forEach(btn=>{
      btn.addEventListener('click', function(){
        const tr = this.closest('tr'), id = tr.dataset.id;
        const cart = getCart().filter(x=>x.id !== id);
        setCart(cart);
        renderCartPage();
      });
    });
    const checkout = document.getElementById('checkoutBtn');
    if(checkout) checkout.addEventListener('click', function(){
      // simulate checkout
      localStorage.removeItem('ministore_cart');
      updateCartCount();
      cartArea.innerHTML = '<div class="alert alert-success">Order completed (simulation). Thank you!</div>';
    });
  }

  renderCartPage();

  // CONTACT FORM validation + feedback
  const contactForm = document.getElementById('contactForm') || document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      const name = document.getElementById('cf-name') || document.getElementById('name');
      const email = document.getElementById('cf-email') || document.getElementById('email');
      const msg = document.getElementById('cf-msg') || document.getElementById('message');
      let ok = true;
      [name,email,msg].forEach(el=>{
        if(!el || !el.value.trim()){ if(el) el.classList.add('is-invalid'); ok = false; } else el.classList.remove('is-invalid');
      });
      if(!ok) return;
      // success
      const res = document.getElementById('contactResult') || document.getElementById('formResult');
      if(res){ res.style.display = 'block'; res.className = 'alert alert-success'; res.textContent = 'Message sent (simulation).'; }
      contactForm.reset();
    });
  }

  // set years in footers
  const y = new Date().getFullYear();
  ['year','yearProducts','yearCart','yearAbout','yearContact'].forEach(id=>{
    const el = document.getElementById(id); if(el) el.textContent = y;
  });

});