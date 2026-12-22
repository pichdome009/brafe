function getUser() {
  var savedUser = localStorage.getItem("brafe_user");
  return savedUser ? JSON.parse(savedUser) : null;
}

function getCart() {
  // Guest (not logged in) always has an empty cart
  if (!getUser()) {
    return [];
  }
  var saved = localStorage.getItem("brafe_cart");
  return saved ? JSON.parse(saved) : [];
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

function updateNavbarAuth() {
  var user = getUser();
  var navActions = document.querySelector(".nav-actions");
  if (!navActions) return;

  var profileDropdown = navActions.querySelector(".dropdown");
  var joinBtn = navActions.querySelector("a.profile-btn");

  if (!user) {
    // Not logged in: show Sign In / Join button instead of Profile dropdown
    if (profileDropdown) {
      var btn = document.createElement("a");
      btn.href = "register.html";
      btn.className = "profile-btn text-decoration-none";
      btn.innerHTML =
        '<span class="profile-avatar"><i class="bi bi-person-plus-fill"></i></span>' +
        '<span>Sign In</span>';
      profileDropdown.replaceWith(btn);
    }
  } else {
    // Logged in: attach Sign Out handler
    var signOutLink = navActions.querySelector(".profile-menu .text-danger");
    if (signOutLink) {
      signOutLink.addEventListener("click", function (e) {
        e.preventDefault();
        localStorage.removeItem("brafe_user");
        localStorage.removeItem("brafe_cart");
        window.location.href = "index.html";
      });
    }

    // If on register.html while already logged in, update Join Free button to Profile link
    if (joinBtn) {
      joinBtn.href = "profile.html";
      joinBtn.innerHTML =
        '<span class="profile-avatar"><i class="bi bi-person-fill"></i></span>' +
        '<span>' + user.name + '</span>';
    }
  }
}

document.addEventListener("DOMContentLoaded", function () {
  var cart = getCart();
  updateBadgeCount(cart);
  updateNavbarAuth();

  // Add to cart buttons (used on menu.html)
  var addButtons = document.querySelectorAll(".add-cart-btn");
  addButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!getUser()) {
        if (typeof Swal !== "undefined") {
          Swal.fire({
            icon: "info",
            title: "Please Sign In First",
            text: "Create a free account or sign in to add items to your cart.",
            confirmButtonText: "Go to Sign In",
            confirmButtonColor: "#352820",
            showCancelButton: true
          }).then(function (result) {
            if (result.isConfirmed) {
              window.location.href = "register.html";
            }
          });
        } else {
          window.location.href = "register.html";
        }
        return;
      }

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

  // Profile page (profile.html)
  var profileForm = document.getElementById("profile-form");
  if (profileForm) {
    var currentUser = getUser();
    if (!currentUser) {
      window.location.href = "register.html";
      return;
    }

    // Show registered user info on profile page
    var nameHeading = document.querySelector(".profile-name");
    var nameInput = profileForm.querySelector('input[type="text"]');
    var emailInput = profileForm.querySelector('input[type="email"]');
    if (nameHeading && currentUser.name) nameHeading.textContent = currentUser.name;
    if (nameInput && currentUser.name) nameInput.value = currentUser.name;
    if (emailInput && currentUser.email) emailInput.value = currentUser.email;

    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (nameInput) currentUser.name = nameInput.value;
      if (emailInput) currentUser.email = emailInput.value;
      localStorage.setItem("brafe_user", JSON.stringify(currentUser));
      if (nameHeading) nameHeading.textContent = currentUser.name;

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

  // Register and Sign In tabs & forms (register.html)
  var tabRegister = document.getElementById("tab-register");
  var tabLogin = document.getElementById("tab-login");
  var registerPanel = document.getElementById("register-panel");
  var loginPanel = document.getElementById("login-panel");
  var goToLogin = document.getElementById("go-to-login");
  var goToRegister = document.getElementById("go-to-register");
  var registerForm = document.getElementById("register-form");
  var loginForm = document.getElementById("login-form");

  function showRegisterTab() {
    if (!tabRegister || !tabLogin) return;
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerPanel.style.display = "block";
    loginPanel.style.display = "none";
  }

  function showLoginTab() {
    if (!tabRegister || !tabLogin) return;
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginPanel.style.display = "block";
    registerPanel.style.display = "none";
  }

  if (tabRegister) tabRegister.addEventListener("click", showRegisterTab);
  if (tabLogin) tabLogin.addEventListener("click", showLoginTab);

  if (goToLogin) {
    goToLogin.addEventListener("click", function (e) {
      e.preventDefault();
      showLoginTab();
    });
  }

  if (goToRegister) {
    goToRegister.addEventListener("click", function (e) {
      e.preventDefault();
      showRegisterTab();
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var pass = document.getElementById("reg-pass").value;
      var confirm = document.getElementById("reg-confirm").value;
      var name = document.getElementById("reg-name").value;
      var email = document.getElementById("reg-email").value;

      if (pass !== confirm) {
        Swal.fire({
          icon: "warning",
          title: "Password Mismatch",
          text: "Please make sure both passwords match.",
          confirmButtonColor: "#788B70"
        });
        return;
      }

      localStorage.setItem("brafe_user", JSON.stringify({
        name: name,
        email: email
      }));
      localStorage.setItem("brafe_cart", JSON.stringify([]));

      Swal.fire({
        icon: "success",
        title: "Welcome to Brafé, " + name + "!",
        text: "Your student account has been created successfully.",
        confirmButtonColor: "#352820"
      }).then(function () {
        window.location.href = "profile.html";
      });
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var loginInput = loginForm.querySelector('input[type="text"]').value;

      localStorage.setItem("brafe_user", JSON.stringify({
        name: "Mey Yong",
        email: loginInput
      }));

      Swal.fire({
        icon: "success",
        title: "Welcome Back!",
        text: "You have signed in to your Brafé student account.",
        confirmButtonColor: "#352820"
      }).then(function () {
        window.location.href = "profile.html";
      });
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

      var subtotal = 0;
      for (var i = 0; i < cart.length; i++) {
        subtotal += cart[i].price * cart[i].qty;
      }
      var discount = subtotal * 0.1;
      var finalTotal = subtotal - discount;

      var tableNoteInput = document.getElementById("tableNote");
      var promoInput = document.getElementById("promoCode");
      var user = getUser();

      var pendingOrder = {
        orderNo: "BRF-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000),
        createdAt: new Date().toISOString(),
        customerName: user && user.name ? user.name : "Mey Yong",
        customerEmail: user && user.email ? user.email : "mey.yong@rupp.edu.kh",
        tableNote: tableNoteInput && tableNoteInput.value.trim() ? tableNoteInput.value.trim() : "Counter Pickup / Study Desk",
        promoCode: promoInput && promoInput.value.trim() ? promoInput.value.trim() : "STUDENT10",
        items: cart,
        subtotal: subtotal,
        discount: discount,
        total: finalTotal
      };

      localStorage.setItem("brafe_pending_order", JSON.stringify(pendingOrder));
      window.location.href = "show-qr-pay.html";
    });
  }
});

// ===============================

// page: contact
// BRAFE CONTACT MESSAGE FORM
const contactMessageForm = document.getElementById("profile-form-message");
if (contactMessageForm) {
  function escapeContactHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  const statusAlertEl = document.getElementById("contact-status-alert");
  contactMessageForm.addEventListener("input", function () {
    if (statusAlertEl && statusAlertEl.style.display !== "none") {
      statusAlertEl.style.display = "none";
    }
  });

  contactMessageForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const nameEl = document.getElementById("contact-name");
    const emailEl = document.getElementById("contact-email");
    const phoneEl = document.getElementById("contact-phone");
    const subjectEl = document.getElementById("contact-subject");
    const messageEl = document.getElementById("message");

    const fullName = nameEl ? nameEl.value.trim() : "";
    const email = emailEl ? emailEl.value.trim() : "";
    const phone = phoneEl ? phoneEl.value.trim() : "";
    const subject = subjectEl ? subjectEl.value : "General Inquiry";
    const message = messageEl ? messageEl.value.trim() : "";

    if (!fullName || !email || !phone || !message) {
      if (typeof Swal !== "undefined") {
        Swal.fire({
          icon: "warning",
          title: "Missing Information",
          text: "Please complete your Full Name, Email, Phone Number, and Message before sending.",
          confirmButtonColor: "#352820"
        });
      }
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      if (typeof Swal !== "undefined") {
        Swal.fire({
          icon: "warning",
          title: "Invalid Email",
          text: "Please enter a valid email address.",
          confirmButtonColor: "#352820"
        });
      }
      return;
    }

    const refId = "MSG-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000);
    const savedMsg = {
      refId: refId,
      fullName: fullName,
      email: email,
      phone: phone,
      subject: subject,
      message: message,
      sentAt: new Date().toLocaleString()
    };

    try {
      const history = JSON.parse(localStorage.getItem("brafe_contact_messages") || "[]");
      history.unshift(savedMsg);
      localStorage.setItem("brafe_contact_messages", JSON.stringify(history));
    } catch (err) {}

    if (typeof Swal !== "undefined") {
      Swal.fire({
        icon: "success",
        iconColor: "#788B70",
        title: "Message Sent Successfully!",
        html:
          '<div style="text-align:left; background:#F8F6F1; border:1px solid #E5DED2; border-radius:12px; padding:14px 16px; font-size:0.9rem; line-height:1.65; color:#352820;">' +
          '<div><strong>Ref ID:</strong> <code>' + escapeContactHtml(refId) + '</code></div>' +
          '<div><strong>Name:</strong> ' + escapeContactHtml(fullName) + '</div>' +
          '<div><strong>Email:</strong> ' + escapeContactHtml(email) + '</div>' +
          '<div><strong>Phone:</strong> ' + escapeContactHtml(phone) + '</div>' +
          '<div><strong>Subject:</strong> ' + escapeContactHtml(subject) + '</div>' +
          '<div style="margin-top:6px; padding-top:6px; border-top:1px dashed #D8CFC2;"><strong>Message:</strong><br>' +
          escapeContactHtml(message).replace(/\n/g, "<br>") + '</div>' +
          '</div>' +
          '<p style="margin-top:12px; margin-bottom:0; font-size:0.86rem; color:#766B60;">Thank you for contacting Brafé Café &amp; Library. Our team will get back to you soon!</p>',
        confirmButtonText: "OK, Got it",
        confirmButtonColor: "#352820"
      });
    }

    if (statusAlertEl) {
      statusAlertEl.innerHTML =
        '<div class="alert alert-success d-flex align-items-start gap-2 rounded-3 mb-0" role="alert" style="background-color:rgba(120,139,112,0.14); border-color:#788B70; color:#352820;">' +
        '<i class="bi bi-check-circle-fill mt-1" style="color:#566B50;"></i>' +
        '<div><strong>Thank you, ' + escapeContactHtml(fullName) + '!</strong> Your message (<code>' + escapeContactHtml(refId) + '</code>) about <strong>' + escapeContactHtml(subject) + '</strong> has been sent. We will reply to <strong>' + escapeContactHtml(email) + '</strong> soon.</div>' +
        '</div>';
      statusAlertEl.style.display = "block";
    }

    contactMessageForm.reset();
  });
}

// BRAFE FAQ ACCORDION

const faqItems = document.querySelectorAll(".faq-item");
faqItems.forEach((item) => {
  const question = item.querySelector(".faq-question");
  question.addEventListener("click", () => {
    // Close other FAQ items
    faqItems.forEach((otherItem) => {
      if (otherItem !== item) {
        otherItem.classList.remove("active");
      }
    });
    // Toggle current FAQ
    item.classList.toggle("active");
  });
});
