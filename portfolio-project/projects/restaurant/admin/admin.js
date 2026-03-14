(() => {
  "use strict";

  const STORAGE_KEYS = {
    session: "rap_session_v1",
    credentials: "rap_credentials_v1",
    profile: "rap_profile_v1",
    menu: "rap_menu_v1",
    customers: "rap_customers_v1",
    orders: "rap_orders_v1",
  };

  const PAGES_REQUIRING_AUTH = new Set([
    "dashboard",
    "orders",
    "menu",
    "customers",
    "reports",
    "settings",
  ]);

  const DEFAULT_CREDENTIALS = { username: "admin", password: "1234" };
  const DEFAULT_PROFILE = {
    name: "Admin User",
    email: "admin@restaurant.local",
    phone: "+1 (555) 010-2026",
  };

  const DEFAULT_MENU = [
    { id: "m1", name: "Margherita Pizza", category: "Pizza", price: 12.99, image: "" },
    { id: "m2", name: "Spicy Chicken Burger", category: "Burgers", price: 10.5, image: "" },
    { id: "m3", name: "Caesar Salad", category: "Salads", price: 8.25, image: "" },
    { id: "m4", name: "Pasta Alfredo", category: "Pasta", price: 13.75, image: "" },
    { id: "m5", name: "Lemonade", category: "Drinks", price: 3.5, image: "" },
  ];

  const DEFAULT_CUSTOMERS = [
    { id: "c1", name: "Ava Johnson", email: "ava@example.com", phone: "+1 (555) 201-1001" },
    { id: "c2", name: "Noah Smith", email: "noah@example.com", phone: "+1 (555) 201-1002" },
    { id: "c3", name: "Sophia Lee", email: "sophia@example.com", phone: "+1 (555) 201-1003" },
    { id: "c4", name: "Liam Brown", email: "liam@example.com", phone: "+1 (555) 201-1004" },
  ];

  const DEFAULT_ORDERS = [
    {
      id: "o1001",
      createdAt: daysAgoISO(0),
      customerId: "c1",
      items: [{ menuId: "m1", qty: 1 }, { menuId: "m5", qty: 2 }],
      status: "Pending",
    },
    {
      id: "o1002",
      createdAt: daysAgoISO(1),
      customerId: "c2",
      items: [{ menuId: "m2", qty: 2 }],
      status: "Preparing",
    },
    {
      id: "o1003",
      createdAt: daysAgoISO(3),
      customerId: "c3",
      items: [{ menuId: "m4", qty: 1 }, { menuId: "m3", qty: 1 }],
      status: "Delivered",
    },
    {
      id: "o1004",
      createdAt: daysAgoISO(5),
      customerId: "c4",
      items: [{ menuId: "m1", qty: 1 }, { menuId: "m2", qty: 1 }],
      status: "Cancelled",
    },
  ];

  function $(sel, root = document) {
    return root.querySelector(sel);
  }
  function $all(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function safeParse(json, fallback) {
    try {
      const v = JSON.parse(json);
      return v ?? fallback;
    } catch {
      return fallback;
    }
  }

  function getLS(key, fallback) {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return safeParse(raw, fallback);
  }

  function setLS(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function uid(prefix) {
    return `${prefix}${Math.random().toString(16).slice(2, 8)}${Date.now().toString(16).slice(-4)}`;
  }

  function money(n) {
    const v = Number(n || 0);
    return v.toLocaleString(undefined, { style: "currency", currency: "USD" });
  }

  function daysAgoISO(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  function seed() {
    const creds = getLS(STORAGE_KEYS.credentials, null);
    if (!creds) setLS(STORAGE_KEYS.credentials, DEFAULT_CREDENTIALS);

    const profile = getLS(STORAGE_KEYS.profile, null);
    if (!profile) setLS(STORAGE_KEYS.profile, DEFAULT_PROFILE);

    const menu = getLS(STORAGE_KEYS.menu, null);
    if (!Array.isArray(menu)) setLS(STORAGE_KEYS.menu, DEFAULT_MENU);

    const customers = getLS(STORAGE_KEYS.customers, null);
    if (!Array.isArray(customers)) setLS(STORAGE_KEYS.customers, DEFAULT_CUSTOMERS);

    const orders = getLS(STORAGE_KEYS.orders, null);
    if (!Array.isArray(orders)) setLS(STORAGE_KEYS.orders, DEFAULT_ORDERS);
  }

  function getSession() {
    return getLS(STORAGE_KEYS.session, { loggedIn: false, username: "" });
  }

  function setSession(session) {
    setLS(STORAGE_KEYS.session, session);
  }

  function requireAuth(page) {
    if (!PAGES_REQUIRING_AUTH.has(page)) return;
    const session = getSession();
    if (!session?.loggedIn) {
      window.location.href = "index.html";
    }
  }

  function setActiveNav(page) {
    $all("[data-nav]").forEach((a) => {
      const p = a.getAttribute("data-nav");
      if (p === page) a.classList.add("active");
      else a.classList.remove("active");
    });
  }

  function attachSidebarUX() {
    const sidebar = $("#sidebar");
    const openBtn = $("#sidebarOpen");
    const closeBtn = $("#sidebarClose");
    const overlay = $("#sidebarOverlay");

    if (!sidebar) return;

    const open = () => {
      sidebar.classList.add("open");
      if (overlay) overlay.classList.add("open");
    };
    const close = () => {
      sidebar.classList.remove("open");
      if (overlay) overlay.classList.remove("open");
    };

    if (openBtn) openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (overlay) overlay.addEventListener("click", close);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  function bindLogout() {
    const btn = $("#logoutBtn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      setSession({ loggedIn: false, username: "" });
      window.location.href = "index.html";
    });
  }

  function getData() {
    const menu = getLS(STORAGE_KEYS.menu, []);
    const customers = getLS(STORAGE_KEYS.customers, []);
    const orders = getLS(STORAGE_KEYS.orders, []);
    return { menu, customers, orders };
  }

  function setMenu(menu) {
    setLS(STORAGE_KEYS.menu, menu);
  }
  function setCustomers(customers) {
    setLS(STORAGE_KEYS.customers, customers);
  }
  function setOrders(orders) {
    setLS(STORAGE_KEYS.orders, orders);
  }

  function findCustomer(customers, id) {
    return customers.find((c) => c.id === id) || null;
  }
  function findMenuItem(menu, id) {
    return menu.find((m) => m.id === id) || null;
  }

  function orderTotal(order, menu) {
    return order.items.reduce((sum, it) => {
      const m = findMenuItem(menu, it.menuId);
      const price = m ? Number(m.price) : 0;
      return sum + price * Number(it.qty || 0);
    }, 0);
  }

  function badgeForStatus(status) {
    const s = String(status || "").toLowerCase();
    if (s === "pending") return "pending";
    if (s === "preparing") return "preparing";
    if (s === "delivered") return "delivered";
    if (s === "cancelled") return "cancelled";
    return "pending";
  }

  function openModal(modalId) {
    const b = $(`#${modalId}`);
    if (!b) return;
    b.classList.add("open");
    const first = b.querySelector("input, select, textarea, button");
    if (first) setTimeout(() => first.focus(), 0);
  }

  function closeModal(modalId) {
    const b = $(`#${modalId}`);
    if (!b) return;
    b.classList.remove("open");
  }

  function bindModalDismiss(modalId) {
    const b = $(`#${modalId}`);
    if (!b) return;
    b.addEventListener("click", (e) => {
      if (e.target === b) closeModal(modalId);
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && b.classList.contains("open")) closeModal(modalId);
    });
  }

  function renderDashboard() {
    const { menu, customers, orders } = getData();
    const revenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + orderTotal(o, menu), 0);

    const setText = (id, text) => {
      const el = $(`#${id}`);
      if (el) el.textContent = text;
    };

    setText("kpiOrders", String(orders.length));
    setText("kpiCustomers", String(customers.length));
    setText("kpiMenu", String(menu.length));
    setText("kpiRevenue", money(revenue));

    const addOrderBtn = $("#quickAddOrder");
    const addMenuBtn = $("#quickAddMenu");
    if (addOrderBtn) addOrderBtn.addEventListener("click", () => (window.location.href = "orders.html#new"));
    if (addMenuBtn) addMenuBtn.addEventListener("click", () => (window.location.href = "menu.html#new"));
  }

  function renderOrders() {
    const tbody = $("#ordersTbody");
    if (!tbody) return;

    const statusFilter = $("#orderStatusFilter");
    const search = $("#orderSearch");
    const modalId = "orderModal";
    bindModalDismiss(modalId);

    const { menu, customers } = getData();

    function getOrdersView() {
      const { orders } = getData();
      const q = String(search?.value || "").trim().toLowerCase();
      const sf = String(statusFilter?.value || "All");
      return orders
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .filter((o) => (sf === "All" ? true : o.status === sf))
        .filter((o) => {
          if (!q) return true;
          const cust = findCustomer(customers, o.customerId);
          const itemsText = o.items
            .map((it) => findMenuItem(menu, it.menuId)?.name || "Unknown")
            .join(", ")
            .toLowerCase();
          return (
            o.id.toLowerCase().includes(q) ||
            (cust?.name || "").toLowerCase().includes(q) ||
            itemsText.includes(q)
          );
        });
    }

    function render() {
      const orders = getOrdersView();
      tbody.innerHTML = orders
        .map((o) => {
          const cust = findCustomer(customers, o.customerId);
          const total = orderTotal(o, menu);
          const statusClass = badgeForStatus(o.status);
          const items = o.items
            .map((it) => {
              const m = findMenuItem(menu, it.menuId);
              return `${m ? m.name : "Unknown"} ×${it.qty}`;
            })
            .join(", ");

          const statusOptions = ["Pending", "Preparing", "Delivered", "Cancelled"]
            .map((s) => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`)
            .join("");

          return `
            <tr>
              <td><strong>${o.id}</strong><div style="color:rgba(255,255,255,.62);font-size:12px;margin-top:4px">${o.createdAt}</div></td>
              <td>${cust ? cust.name : "Unknown"}</td>
              <td style="max-width:420px">${items || "-"}</td>
              <td><strong>${money(total)}</strong></td>
              <td>
                <span class="badge ${statusClass}"><span class="dot"></span>${o.status}</span>
              </td>
              <td>
                <select class="select" data-action="status" data-id="${o.id}" aria-label="Update order status">
                  ${statusOptions}
                </select>
              </td>
              <td>
                <div class="row-actions">
                  <button class="btn small" data-action="view" data-id="${o.id}">View</button>
                  <button class="btn small danger" data-action="delete" data-id="${o.id}">Delete</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");

      if (!tbody.innerHTML) {
        tbody.innerHTML = `<tr><td colspan="7" style="color:rgba(255,255,255,.7)">No orders found.</td></tr>`;
      }
    }

    function openView(orderId) {
      const { orders } = getData();
      const o = orders.find((x) => x.id === orderId);
      if (!o) return;
      const cust = findCustomer(customers, o.customerId);
      const lines = o.items.map((it) => {
        const m = findMenuItem(menu, it.menuId);
        const name = m ? m.name : "Unknown";
        const price = m ? Number(m.price) : 0;
        return { name, qty: it.qty, line: price * Number(it.qty || 0) };
      });
      const total = lines.reduce((s, l) => s + l.line, 0);

      $("#orderModalTitle").textContent = `Order ${o.id}`;
      $("#orderModalBody").innerHTML = `
        <div class="grid" style="gap:10px">
          <div class="card" style="box-shadow:none">
            <div class="label">Customer</div>
            <div class="value" style="font-size:16px">${cust ? cust.name : "Unknown"}</div>
            <div class="hint">${cust ? `${cust.email} • ${cust.phone}` : ""}</div>
          </div>
          <div class="card" style="box-shadow:none">
            <div class="label">Status</div>
            <div class="value" style="font-size:16px">${o.status}</div>
            <div class="hint">Created: ${o.createdAt}</div>
          </div>
          <div class="section" style="margin-top:0;background:rgba(255,255,255,.04);box-shadow:none">
            <div class="section-title"><h2>Items</h2><div class="pill">${lines.length} line(s)</div></div>
            <div class="table-wrap">
              <table style="min-width:0">
                <thead><tr><th>Item</th><th>Qty</th><th>Line Total</th></tr></thead>
                <tbody>
                  ${lines
                    .map((l) => `<tr><td>${l.name}</td><td>${l.qty}</td><td><strong>${money(l.line)}</strong></td></tr>`)
                    .join("")}
                </tbody>
              </table>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:10px">
              <div class="pill"><strong>Total:</strong> ${money(total)}</div>
            </div>
          </div>
        </div>
      `;
      openModal(modalId);
    }

    tbody.addEventListener("change", (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.getAttribute("data-action") !== "status") return;
      const id = t.getAttribute("data-id");
      const value = t instanceof HTMLSelectElement ? t.value : "";
      if (!id) return;
      const { orders } = getData();
      const next = orders.map((o) => (o.id === id ? { ...o, status: value } : o));
      setOrders(next);
      render();
    });

    tbody.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      const action = t.getAttribute("data-action");
      const id = t.getAttribute("data-id");
      if (!action || !id) return;

      if (action === "view") openView(id);
      if (action === "delete") {
        const ok = confirm(`Delete order ${id}?`);
        if (!ok) return;
        const { orders } = getData();
        setOrders(orders.filter((o) => o.id !== id));
        render();
      }
    });

    const newBtn = $("#newOrderBtn");
    if (newBtn) newBtn.addEventListener("click", () => openNewOrder());

    function openNewOrder() {
      const { menu: menuNow, customers: custNow } = getData();

      $("#orderModalTitle").textContent = "Add Order";
      $("#orderModalBody").innerHTML = `
        <form id="orderForm" class="grid" style="gap:12px">
          <div class="form-grid">
            <div class="field">
              <label for="orderCustomer">Customer</label>
              <select class="select" id="orderCustomer" required>
                ${custNow.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="orderStatus">Status</label>
              <select class="select" id="orderStatus" required>
                <option>Pending</option>
                <option>Preparing</option>
                <option>Delivered</option>
                <option>Cancelled</option>
              </select>
            </div>
            <div class="field full">
              <label>Items</label>
              <div class="table-wrap">
                <table style="min-width:0">
                  <thead><tr><th>Menu Item</th><th style="width:140px">Qty</th></tr></thead>
                  <tbody>
                    ${menuNow
                      .map(
                        (m) => `
                          <tr>
                            <td>${m.name} <span style="color:rgba(255,255,255,.62);font-size:12px">(${m.category} • ${money(m.price)})</span></td>
                            <td>
                              <input class="input" type="number" min="0" step="1" value="0" data-menu="${m.id}" aria-label="Quantity for ${m.name}">
                            </td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
              <div style="color:rgba(255,255,255,.70);font-size:12px;margin-top:8px">Tip: set quantity \(> 0\) to include an item.</div>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px">
            <button class="btn" type="button" id="orderCancel">Cancel</button>
            <button class="btn primary" type="submit">Save Order</button>
          </div>
        </form>
      `;

      openModal(modalId);

      $("#orderCancel").addEventListener("click", () => closeModal(modalId));
      $("#orderForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const customerId = $("#orderCustomer").value;
        const status = $("#orderStatus").value;
        const qtyInputs = $all("input[data-menu]", $("#orderForm"));
        const items = qtyInputs
          .map((inp) => ({
            menuId: inp.getAttribute("data-menu"),
            qty: Number(inp.value || 0),
          }))
          .filter((x) => x.menuId && x.qty > 0);

        if (!items.length) {
          alert("Please add at least one item (qty > 0).");
          return;
        }

        const { orders } = getData();
        const next = [
          { id: uid("o"), createdAt: daysAgoISO(0), customerId, items, status },
          ...orders,
        ];
        setOrders(next);
        closeModal(modalId);
        render();
      });
    }

    if (window.location.hash === "#new") {
      setTimeout(openNewOrder, 50);
    }

    if (search) search.addEventListener("input", render);
    if (statusFilter) statusFilter.addEventListener("change", render);

    const closeBtn = $("#orderModalClose");
    if (closeBtn) closeBtn.addEventListener("click", () => closeModal(modalId));

    render();
  }

  function renderMenu() {
    const tbody = $("#menuTbody");
    if (!tbody) return;

    const search = $("#menuSearch");
    const category = $("#menuCategoryFilter");
    const modalId = "menuModal";
    bindModalDismiss(modalId);

    function categoriesFrom(menu) {
      const set = new Set(menu.map((m) => String(m.category || "Uncategorized").trim()).filter(Boolean));
      return Array.from(set).sort((a, b) => a.localeCompare(b));
    }

    function ensureCategoryOptions(menu) {
      if (!category) return;
      const current = category.value || "All";
      const cats = categoriesFrom(menu);
      category.innerHTML = `<option value="All">All categories</option>` + cats.map((c) => `<option value="${c}">${c}</option>`).join("");
      category.value = cats.includes(current) ? current : "All";
    }

    function view() {
      const { menu } = getData();
      const q = String(search?.value || "").trim().toLowerCase();
      const cf = String(category?.value || "All");
      return menu
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .filter((m) => (cf === "All" ? true : String(m.category) === cf))
        .filter((m) => {
          if (!q) return true;
          return (
            String(m.name).toLowerCase().includes(q) ||
            String(m.category).toLowerCase().includes(q)
          );
        });
    }

    function render() {
      const { menu } = getData();
      ensureCategoryOptions(menu);
      const rows = view();

      tbody.innerHTML = rows
        .map((m) => {
          const img = m.image
            ? `<img src="${m.image}" alt="${m.name}" style="width:42px;height:42px;border-radius:12px;object-fit:cover;border:1px solid rgba(255,255,255,.14)">`
            : `<div style="width:42px;height:42px;border-radius:12px;border:1px dashed rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.55);font-size:12px">IMG</div>`;
          return `
            <tr>
              <td>${img}</td>
              <td><strong>${m.name}</strong></td>
              <td><span class="pill">${m.category || "Uncategorized"}</span></td>
              <td><strong>${money(m.price)}</strong></td>
              <td>
                <div class="row-actions">
                  <button class="btn small" data-action="edit" data-id="${m.id}">Edit</button>
                  <button class="btn small danger" data-action="delete" data-id="${m.id}">Delete</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");

      if (!tbody.innerHTML) {
        tbody.innerHTML = `<tr><td colspan="5" style="color:rgba(255,255,255,.7)">No menu items found.</td></tr>`;
      }
    }

    function openEditor(item) {
      const isEdit = Boolean(item);
      $("#menuModalTitle").textContent = isEdit ? "Edit Menu Item" : "Add Menu Item";

      $("#menuModalBody").innerHTML = `
        <form id="menuForm" class="grid" style="gap:12px">
          <div class="form-grid">
            <div class="field">
              <label for="menuName">Name</label>
              <input class="input" id="menuName" value="${isEdit ? escapeAttr(item.name) : ""}" required>
            </div>
            <div class="field">
              <label for="menuCategory">Category</label>
              <input class="input" id="menuCategory" value="${isEdit ? escapeAttr(item.category || "") : ""}" placeholder="Pizza, Drinks, ...">
            </div>
            <div class="field">
              <label for="menuPrice">Price (USD)</label>
              <input class="input" id="menuPrice" type="number" min="0" step="0.01" value="${isEdit ? Number(item.price) : ""}" required>
            </div>
            <div class="field">
              <label for="menuImage">Image (URL or Upload)</label>
              <input class="input" id="menuImage" value="${isEdit ? escapeAttr(item.image || "") : ""}" placeholder="https://...">
              <input class="input" id="menuUpload" type="file" accept="image/*">
              <div style="color:rgba(255,255,255,.70);font-size:12px">Upload saves as a local data URL (frontend-only).</div>
            </div>
            <div class="field full">
              <label>Preview</label>
              <div id="menuPreview" class="card" style="box-shadow:none;display:flex;align-items:center;gap:12px">
                <div id="menuPreviewImg" style="width:54px;height:54px;border-radius:14px;border:1px dashed rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.55);font-size:12px">IMG</div>
                <div>
                  <div id="menuPreviewName" style="font-weight:800">New item</div>
                  <div id="menuPreviewMeta" style="color:rgba(255,255,255,.70);font-size:12px;margin-top:4px">—</div>
                </div>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px">
            <button class="btn" type="button" id="menuCancel">Cancel</button>
            <button class="btn primary" type="submit">${isEdit ? "Save Changes" : "Add Item"}</button>
          </div>
        </form>
      `;

      const preview = () => {
        const name = $("#menuName").value.trim() || "New item";
        const cat = $("#menuCategory").value.trim() || "Uncategorized";
        const price = $("#menuPrice").value ? money(Number($("#menuPrice").value)) : money(0);
        $("#menuPreviewName").textContent = name;
        $("#menuPreviewMeta").textContent = `${cat} • ${price}`;
        const url = $("#menuImage").value.trim();
        const imgWrap = $("#menuPreviewImg");
        if (url) {
          imgWrap.innerHTML = `<img src="${url}" alt="${escapeAttr(name)}" style="width:54px;height:54px;border-radius:14px;object-fit:cover;border:1px solid rgba(255,255,255,.14)">`;
        }
      };

      const upload = $("#menuUpload");
      if (upload) {
        upload.addEventListener("change", async () => {
          const f = upload.files && upload.files[0];
          if (!f) return;
          const dataUrl = await fileToDataURL(f);
          $("#menuImage").value = dataUrl;
          preview();
        });
      }

      ["menuName", "menuCategory", "menuPrice", "menuImage"].forEach((id) => {
        const el = $(`#${id}`);
        if (el) el.addEventListener("input", preview);
      });

      preview();

      $("#menuCancel").addEventListener("click", () => closeModal(modalId));

      $("#menuForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = $("#menuName").value.trim();
        const category = $("#menuCategory").value.trim() || "Uncategorized";
        const price = Number($("#menuPrice").value || 0);
        const image = $("#menuImage").value.trim();

        if (!name) return alert("Name is required.");
        if (!Number.isFinite(price) || price < 0) return alert("Price must be a valid number.");

        const { menu } = getData();
        const next = isEdit
          ? menu.map((m) => (m.id === item.id ? { ...m, name, category, price, image } : m))
          : [{ id: uid("m"), name, category, price, image }, ...menu];
        setMenu(next);
        closeModal(modalId);
        render();
      });

      openModal(modalId);
    }

    tbody.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement)) return;
      const action = t.getAttribute("data-action");
      const id = t.getAttribute("data-id");
      if (!action || !id) return;

      if (action === "edit") {
        const { menu } = getData();
        const item = menu.find((m) => m.id === id);
        if (item) openEditor(item);
      }

      if (action === "delete") {
        const ok = confirm("Delete this menu item?");
        if (!ok) return;
        const { menu, orders } = getData();
        setMenu(menu.filter((m) => m.id !== id));
        setOrders(
          orders.map((o) => ({
            ...o,
            items: o.items.filter((it) => it.menuId !== id),
          }))
        );
        render();
      }
    });

    const newBtn = $("#newMenuBtn");
    if (newBtn) newBtn.addEventListener("click", () => openEditor(null));
    const closeBtn = $("#menuModalClose");
    if (closeBtn) closeBtn.addEventListener("click", () => closeModal(modalId));

    if (search) search.addEventListener("input", render);
    if (category) category.addEventListener("change", render);

    if (window.location.hash === "#new") setTimeout(() => openEditor(null), 50);

    render();
  }

  function renderCustomers() {
    const tbody = $("#customersTbody");
    if (!tbody) return;

    const search = $("#customerSearch");
    const filter = $("#customerFilter");

    function view() {
      const { customers } = getData();
      const q = String(search?.value || "").trim().toLowerCase();
      const f = String(filter?.value || "all");
      return customers
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .filter((c) => {
          if (f === "hasEmail") return Boolean(String(c.email || "").trim());
          if (f === "hasPhone") return Boolean(String(c.phone || "").trim());
          return true;
        })
        .filter((c) => {
          if (!q) return true;
          return (
            String(c.name).toLowerCase().includes(q) ||
            String(c.email).toLowerCase().includes(q) ||
            String(c.phone).toLowerCase().includes(q)
          );
        });
    }

    function render() {
      const rows = view();
      tbody.innerHTML = rows
        .map(
          (c) => `
          <tr>
            <td><strong>${c.name}</strong></td>
            <td>${c.email}</td>
            <td>${c.phone}</td>
          </tr>
        `
        )
        .join("");

      if (!tbody.innerHTML) {
        tbody.innerHTML = `<tr><td colspan="3" style="color:rgba(255,255,255,.7)">No customers found.</td></tr>`;
      }
    }

    if (search) search.addEventListener("input", render);
    if (filter) filter.addEventListener("change", render);
    render();
  }

  function renderReports() {
    const period = $("#reportPeriod");
    const totalSales = $("#reportTotalSales");
    const totalOrders = $("#reportTotalOrders");
    const totalRevenue = $("#reportTotalRevenue");
    const canvas = $("#revenueChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    function compute(periodValue) {
      const { menu, orders } = getData();
      const days = periodValue === "weekly" ? 7 : periodValue === "monthly" ? 30 : 1;
      const today = new Date();
      const isoToday = daysAgoISO(0);

      const daysList = Array.from({ length: days }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - (days - 1 - i));
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().slice(0, 10);
      });

      const map = new Map(daysList.map((d) => [d, 0]));
      let countOrders = 0;
      let revenue = 0;

      orders.forEach((o) => {
        if (!map.has(o.createdAt)) return;
        if (o.status === "Cancelled") return;
        const tot = orderTotal(o, menu);
        map.set(o.createdAt, map.get(o.createdAt) + tot);
        countOrders += 1;
        revenue += tot;
      });

      const values = daysList.map((d) => map.get(d) || 0);
      const salesDays = values.filter((v) => v > 0).length;
      return { daysList, values, salesDays, countOrders, revenue, isoToday };
    }

    function drawChart(labels, values) {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const pad = 16;
      const gw = w - pad * 2;
      const gh = h - pad * 2;

      const maxV = Math.max(10, ...values);
      const xStep = values.length > 1 ? gw / (values.length - 1) : gw;

      // grid
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(255,255,255,.10)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = pad + (gh * i) / 4;
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(pad + gw, y);
        ctx.stroke();
      }

      // line
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(124,92,255,.95)";
      ctx.beginPath();
      values.forEach((v, i) => {
        const x = pad + xStep * i;
        const y = pad + gh - (v / maxV) * gh;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // fill
      const grad = ctx.createLinearGradient(0, pad, 0, pad + gh);
      grad.addColorStop(0, "rgba(124,92,255,.28)");
      grad.addColorStop(1, "rgba(124,92,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      values.forEach((v, i) => {
        const x = pad + xStep * i;
        const y = pad + gh - (v / maxV) * gh;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(pad + xStep * (values.length - 1), pad + gh);
      ctx.lineTo(pad, pad + gh);
      ctx.closePath();
      ctx.fill();

      // points
      values.forEach((v, i) => {
        const x = pad + xStep * i;
        const y = pad + gh - (v / maxV) * gh;
        ctx.fillStyle = "rgba(56,189,248,.95)";
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // labels (sparse)
      ctx.fillStyle = "rgba(255,255,255,.65)";
      ctx.font = "12px " + getComputedStyle(document.body).fontFamily;
      const showEvery = values.length <= 7 ? 1 : values.length <= 14 ? 2 : 5;
      labels.forEach((lab, i) => {
        if (i % showEvery !== 0 && i !== labels.length - 1) return;
        const x = pad + xStep * i;
        const y = pad + gh + 14;
        ctx.fillText(lab.slice(5), Math.max(4, Math.min(w - 44, x - 12)), y);
      });
    }

    function render() {
      const pv = String(period?.value || "daily");
      const { daysList, values, salesDays, countOrders, revenue } = compute(pv);
      if (totalSales) totalSales.textContent = String(salesDays);
      if (totalOrders) totalOrders.textContent = String(countOrders);
      if (totalRevenue) totalRevenue.textContent = money(revenue);
      drawChart(daysList, values);
    }

    if (period) period.addEventListener("change", render);
    window.addEventListener("resize", () => render());
    render();
  }

  function renderSettings() {
    const profileForm = $("#profileForm");
    const passwordForm = $("#passwordForm");
    if (!profileForm && !passwordForm) return;

    const profile = getLS(STORAGE_KEYS.profile, DEFAULT_PROFILE);
    const creds = getLS(STORAGE_KEYS.credentials, DEFAULT_CREDENTIALS);

    const name = $("#adminName");
    const email = $("#adminEmail");
    const phone = $("#adminPhone");
    if (name) name.value = profile.name || "";
    if (email) email.value = profile.email || "";
    if (phone) phone.value = profile.phone || "";

    if (profileForm) {
      profileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const next = {
          name: String(name?.value || "").trim(),
          email: String(email?.value || "").trim(),
          phone: String(phone?.value || "").trim(),
        };
        if (!next.name || !next.email) return alert("Name and email are required.");
        setLS(STORAGE_KEYS.profile, next);
        alert("Profile updated.");
      });
    }

    if (passwordForm) {
      passwordForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const current = String($("#currentPassword")?.value || "");
        const next = String($("#newPassword")?.value || "");
        const confirmPw = String($("#confirmPassword")?.value || "");

        if (current !== creds.password) return alert("Current password is incorrect.");
        if (next.length < 4) return alert("New password must be at least 4 characters.");
        if (next !== confirmPw) return alert("New passwords do not match.");

        setLS(STORAGE_KEYS.credentials, { ...creds, password: next });
        $("#currentPassword").value = "";
        $("#newPassword").value = "";
        $("#confirmPassword").value = "";
        alert("Password changed. Use it next time you log in.");
      });
    }
  }

  function renderLogin() {
    const form = $("#loginForm");
    if (!form) return;

    const forgot = $("#forgotPassword");
    if (forgot) {
      forgot.addEventListener("click", (e) => {
        e.preventDefault();
        alert("Password reset is frontend-only in this demo. Use admin / 1234 (or your updated password in Settings).");
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = String($("#username")?.value || "").trim();
      const password = String($("#password")?.value || "");
      const creds = getLS(STORAGE_KEYS.credentials, DEFAULT_CREDENTIALS);

      if (username === creds.username && password === creds.password) {
        setSession({ loggedIn: true, username });
        window.location.href = "dashboard.html";
      } else {
        alert("Invalid credentials!");
      }
    });
  }

  function escapeAttr(s) {
    return String(s || "")
      .replaceAll("&", "&amp;")
      .replaceAll("\"", "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onerror = () => reject(new Error("File read failed"));
      r.onload = () => resolve(String(r.result || ""));
      r.readAsDataURL(file);
    });
  }

  function init() {
    seed();
    const page = document.body?.getAttribute("data-page") || "login";
    requireAuth(page);
    setActiveNav(page);

    attachSidebarUX();
    bindLogout();

    if (page === "login") renderLogin();
    if (page === "dashboard") renderDashboard();
    if (page === "orders") renderOrders();
    if (page === "menu") renderMenu();
    if (page === "customers") renderCustomers();
    if (page === "reports") renderReports();
    if (page === "settings") renderSettings();

    // display username in UI
    const session = getSession();
    const who = $("#sessionUser");
    if (who && session?.loggedIn) who.textContent = session.username;
  }

  document.addEventListener("DOMContentLoaded", init);
})();