
/* NABL PARFUM - Website Interaction */
(() => {
  const products = window.NABL_PRODUCTS || [];
  const grid = document.getElementById("productGrid");
  const cart = [];
  const waNumber = "6285600848838";

  const rupiah = (number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(number);

  // MENAMPILKAN PRODUK
  function renderProducts() {
    if (!grid) return;

    if (!products.length) {
      grid.innerHTML = "<p>Koleksi belum tersedia. Periksa file products.js.</p>";
      return;
    }

    grid.innerHTML = products.map((p, i) => `
      <article class="product-card">
        <div class="product-photo">
          <img
            src="${p.image}"
            alt="${p.name}"
            loading="lazy"
            onerror="this.style.display='none';this.parentElement.classList.add('photo-placeholder')"
          >
          <span class="product-number">${String(i + 1).padStart(2, "0")}</span>
        </div>

        <div class="product-info">
          <p class="product-category">${p.category}</p>
          <h3>${p.name}</h3>

          <div class="product-prices">
            <del>${rupiah(p.oldPrice)}</del>
            <strong>${rupiah(p.price)}</strong>
          </div>

          <details class="product-details">
            <summary>DISCOVER SCENT</summary>
            <div class="notes">
              <p><b>TOP NOTES</b><br>${p.top.join(" · ")}</p>
              <p><b>MIDDLE NOTES</b><br>${p.middle.join(" · ")}</p>
              <p><b>BASE NOTES</b><br>${p.base.join(" · ")}</p>
              <p><b>KESAN AROMA</b><br>${p.aroma}</p>
              <p><b>VIBES</b><br>${p.vibes}</p>
              <p><b>IMPRESSION</b><br>${p.impression}</p>
            </div>
          </details>

          <button class="add-button" type="button" data-add="${i}">
            ADD TO BAG +
          </button>
        </div>
      </article>
    `).join("");
  }

  // MEMPERBARUI KERANJANG
  function updateCart() {
    const count = document.getElementById("cartCount");
    const itemsEl = document.getElementById("cartItems");
    const totalEl = document.getElementById("cartTotal");

    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cart.reduce(
      (sum, item) => sum + item.product.price * item.qty,
      0
    );

    if (count) count.textContent = totalCount;
    if (totalEl) totalEl.textContent = rupiah(total);

    if (itemsEl) {
      itemsEl.innerHTML = cart.length
        ? cart.map((item, i) => `
          <div class="cart-line">
            <div>
              <strong>${item.product.name}</strong>
              <small>${rupiah(item.product.price)}</small>
            </div>

            <div class="quantity-control">
              <button type="button" data-minus="${i}" aria-label="Kurangi">−</button>
              <span>${item.qty}</span>
              <button type="button" data-plus="${i}" aria-label="Tambah">+</button>
              <button type="button" data-remove="${i}" aria-label="Hapus item">×</button>
            </div>
          </div>
        `).join("")
        : "<p>Keranjang masih kosong.</p>";
    }
  }

  // BUKA DAN TUTUP KERANJANG
  function openCart() {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("cartOverlay");

    if (drawer) {
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
    }

    if (overlay) overlay.hidden = false;
  }

  function closeCart() {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("cartOverlay");

    if (drawer) {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
    }

    if (overlay) overlay.hidden = true;
  }

  // AKSI TOMBOL PRODUK DAN KERANJANG
  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    const plus = event.target.closest("[data-plus]");
    const minus = event.target.closest("[data-minus]");
    const remove = event.target.closest("[data-remove]");

    if (add) {
      const product = products[Number(add.dataset.add)];
      if (!product) return;

      const found = cart.find(
        item => item.product.name === product.name
      );

      if (found) {
        found.qty += 1;
      } else {
        cart.push({ product, qty: 1 });
      }

      updateCart();
      openCart();
      return;
    }

    if (plus) {
      const item = cart[Number(plus.dataset.plus)];
      if (item) item.qty += 1;
    }

    if (minus) {
      const index = Number(minus.dataset.minus);
      const item = cart[index];

      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart.splice(index, 1);
      }
    }

    if (remove) {
      cart.splice(Number(remove.dataset.remove), 1);
    }

    if (plus || minus || remove) updateCart();
  });

  // TOMBOL KERANJANG
  document.getElementById("cartTrigger")
    ?.addEventListener("click", openCart);

  document.getElementById("closeCart")
    ?.addEventListener("click", closeCart);

  document.getElementById("cartOverlay")
    ?.addEventListener("click", closeCart);

  // CHECKOUT MELALUI WHATSAPP
  document.getElementById("checkoutBtn")
    ?.addEventListener("click", () => {
      if (!cart.length) {
        alert("Keranjang masih kosong. Silakan pilih parfum terlebih dahulu.");
        return;
      }

      const lines = cart.map(item =>
        `• ${item.product.name} x${item.qty} — ${rupiah(item.product.price * item.qty)}`
      );

      const total = cart.reduce(
        (sum, item) => sum + item.product.price * item.qty,
        0
      );

      const message =
        `Halo NABL Parfum, saya ingin memesan:\n\n` +
        `${lines.join("\n")}\n\n` +
        `Total: ${rupiah(total)}\n\n` +
        `Mohon informasi proses pemesanannya.`;

      const url =
        `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

      window.open(url, "_blank", "noopener");
    });

  // MENU NAVIGASI MOBILE
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  menuToggle?.addEventListener("click", () => {
    mainNav?.classList.toggle("nav-open");
  });

  mainNav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("nav-open");
    });
  });

  // JALANKAN WEBSITE
  renderProducts();
  updateCart();
})();
