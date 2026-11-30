// Default cart items
var defaultCart = [
  {
    id: 1,
    title: "Silent Reading Room (Hourly)",
    note: "Quiet Zone • Desk #12 • Today 2:00 PM",
    unitText: "$2.00 / hr",
    price: 2.00,
    qty: 2,
    img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 2,
    title: "Iced Brafé Latte",
    note: "Less ice • Fresh milk",
    unitText: "$2.75",
    price: 2.75,
    qty: 1,
    img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=300&q=80"
  },
  {
    id: 3,
    title: "Butter Croissant",
    note: "Warmed up • Served at table",
    unitText: "$2.25",
    price: 2.25,
    qty: 1,
    img: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80"
  }
];

function getCart() {
  var saved = localStorage.getItem("brafe_cart");
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem("brafe_cart", JSON.stringify(defaultCart));
  return defaultCart;
}

function saveCart(cart) {
  localStorage.setItem("brafe_cart", JSON.stringify(cart));
  updateBadgeCount(cart);
}

function updateBadgeCount(cart) {
  var cartCountEl = document.getElementById("cart-count");
  if (!cartCountEl) return;

  var totalQty = 0;
  for (var i = 0; i < cart.length; i++) {
    totalQty += cart[i].qty;
  }
  cartCountEl.textContent = totalQty;
}

document.addEventListener("DOMContentLoaded", function () {
  var cart = getCart();
  updateBadgeCount(cart);

  // Add to cart buttons (used on menu.html)
  var addButtons = document.querySelectorAll(".add-cart-btn");
  addButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var title = btn.getAttribute("data-title");
      var price = parseFloat(btn.getAttribute("data-price")) || 0;
      var note = btn.getAttribute("data-note") || "Served at study desk";
      var img = btn.getAttribute("data-img") || "";

      var found = false;
      for (var i = 0; i < cart.length; i++) {
        if (cart[i].title === title) {
          cart[i].qty += 1;
          found = true;
          break;
        }
      }

      if (!found) {
        cart.push({
          id: Date.now(),
          title: title,
          note: note,
          unitText: "$" + price.toFixed(2),
          price: price,
          qty: 1,
          img: img
        });
      }

      saveCart(cart);

      if (typeof Swal !== "undefined") {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: title + " added to cart",
          showConfirmButton: false,
          timer: 1600
        });
      }
    });
  });

  // Category filter and search on menu.html
  var catButtons = document.querySelectorAll(".cat-btn");
  var menuItems = document.querySelectorAll(".menu-col");
  var searchInput = document.getElementById("menu-search");
  var activeCategory = "all";

  function filterMenu() {
    var keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";

    menuItems.forEach(function (col) {
      var cat = col.getAttribute("data-category");
      var text = col.textContent.toLowerCase();
      var matchCat = activeCategory === "all" || cat === activeCategory;
      var matchSearch = keyword === "" || text.indexOf(keyword) !== -1;

      if (matchCat && matchSearch) {
        col.style.display = "";
      } else {
        col.style.display = "none";
      }
    });
  }

  catButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      catButtons.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      activeCategory = btn.getAttribute("data-filter");
      filterMenu();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", filterMenu);
  }

  // Profile form save (profile.html)
  var profileForm = document.getElementById("profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (typeof Swal !== "undefined") {
        Swal.fire({
          icon: "success",
          title: "Profile Saved!",
          text: "Your student account information has been updated.",
          confirmButtonColor: "#352820"
        });
      }
    });
  }

  // Cart page logic (cart.html)
  var cartItemsContainer = document.getElementById("cart-items");
  var emptyCartEl = document.getElementById("empty-cart");
  var subtotalEl = document.getElementById("summary-subtotal");
  var discountEl = document.getElementById("summary-discount");
  var totalEl = document.getElementById("summary-total");
  var checkoutBtn = document.getElementById("checkout-btn");

  function renderCartPage() {
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = "";
      cartItemsContainer.style.display = "none";
      if (emptyCartEl) emptyCartEl.style.display = "block";
      if (subtotalEl) subtotalEl.textContent = "$0.00";
      if (discountEl) discountEl.textContent = "-$0.00";
      if (totalEl) totalEl.textContent = "$0.00";
      return;
    }

    cartItemsContainer.style.display = "block";
    if (emptyCartEl) emptyCartEl.style.display = "none";

    var html = "";
    var subtotal = 0;

    for (var i = 0; i < cart.length; i++) {
      var item = cart[i];
      var lineTotal = item.price * item.qty;
      subtotal += lineTotal;

      html +=
        '<div class="cart-item" data-index="' + i + '">' +
          '<div class="cart-item-info">' +
            '<img src="' + item.img + '" alt="' + item.title + '" class="cart-item-img">' +
            '<div>' +
              '<h5 class="cart-item-title">' + item.title + '</h5>' +
              '<p class="cart-item-note">' + item.note + '</p>' +
              '<span class="cart-item-unit">' + item.unitText + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item-actions d-flex align-items-center gap-3">' +
            '<div class="qty-box">' +
              '<button type="button" class="qty-btn qty-minus"><i class="bi bi-dash"></i></button>' +
              '<span class="qty-number">' + item.qty + '</span>' +
              '<button type="button" class="qty-btn qty-plus"><i class="bi bi-plus"></i></button>' +
            '</div>' +
            '<div class="cart-item-price">$' + lineTotal.toFixed(2) + '</div>' +
            '<button type="button" class="remove-btn" title="Remove item">' +
              '<i class="bi bi-trash"></i>' +
            '</button>' +
          '</div>' +
        '</div>';
    }

    cartItemsContainer.innerHTML = html;

    var discount = subtotal * 0.1;
    var finalTotal = subtotal - discount;

    if (subtotalEl) subtotalEl.textContent = "$" + subtotal.toFixed(2);
    if (discountEl) discountEl.textContent = "-$" + discount.toFixed(2);
    if (totalEl) totalEl.textContent = "$" + finalTotal.toFixed(2);
  }

  if (cartItemsContainer) {
    renderCartPage();

    cartItemsContainer.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;

      var row = btn.closest(".cart-item");
      var index = parseInt(row.getAttribute("data-index"), 10);

      if (btn.classList.contains("qty-plus")) {
        cart[index].qty += 1;
      } else if (btn.classList.contains("qty-minus")) {
        if (cart[index].qty > 1) {
          cart[index].qty -= 1;
        }
      } else if (btn.classList.contains("remove-btn")) {
        cart.splice(index, 1);
      }

      saveCart(cart);
      renderCartPage();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
      if (cart.length === 0) {
        Swal.fire({
          icon: "info",
          title: "Your cart is empty",
          text: "Please add a study seat or drink before checking out.",
          confirmButtonColor: "#788B70"
        });
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Order Confirmed!",
        text: "Thank you for booking with Brafé. Your order is being prepared.",
        confirmButtonColor: "#352820"
      }).then(function () {
        cart = [];
        saveCart(cart);
        renderCartPage();
      });
    });
  }
});
