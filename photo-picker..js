(function () {
  function setBadge() {
    var s = document.querySelector("header h1 span");
    if (s && s.textContent !== "v29 🖼️") {
      s.textContent = "v29 🖼️";
      s.style.background = "#38ef7d";
      s.style.color = "#000";
    }
  }

  var style = document.createElement("style");
  style.textContent = [
    ".picker-item{display:flex;align-items:center;gap:10px}",
    ".picker-text{flex:1;min-width:0}",
    ".picker-thumb{width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #ddd;flex:0 0 auto;background:#f0f2f5}",
    ".picker-thumb-ph{display:flex;align-items:center;justify-content:center;font-size:1.3rem;color:#aaa}",
    ".btn-photo-pick{background:#00838f;color:#fff}",
    "#photoPickerModal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:850;align-items:center;justify-content:center;padding:14px}",
    "#photoPickerModal.show{display:flex}",
    "#photoPickerModal .pp-content{background:#fff;border-radius:12px;width:100%;max-width:600px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden}",
    "#photoPickerModal .pp-head{padding:12px 14px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center}",
    "#photoPickerModal .pp-head h3{color:#1e3c72;font-size:1rem;margin:0}",
    "#photoPickerModal .pp-close{background:#eb3349;color:#fff;border:none;padding:6px 12px;border-radius:8px;font-weight:bold;cursor:pointer}",
    "#photoPickerModal .pp-filters{padding:10px 14px;background:#f5f8ff;display:flex;gap:8px;flex-direction:column}",
    "#photoPickerModal .pp-grid-wrap{overflow-y:auto;padding:12px;flex:1}",
    "#photoPickerModal .pp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}",
    "#photoPickerModal .pp-card{border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;cursor:pointer;background:#fff}",
    "#photoPickerModal .pp-img-wrap{position:relative;width:100%;height:110px;background:#f0f2f5;display:flex;align-items:center;justify-content:center;overflow:hidden}",
    "#photoPickerModal .pp-img-wrap img{width:100%;height:100%;object-fit:cover}",
    "#photoPickerModal .pp-img-ph{font-size:2.2rem;color:#aaa}",
    "#photoPickerModal .pp-stock{position:absolute;top:4px;right:4px;padding:2px 6px;border-radius:8px;font-size:11px;font-weight:bold}",
    "#photoPickerModal .pp-stock.ok{background:#d4f5e4;color:#11998e}",
    "#photoPickerModal .pp-stock.low{background:#ffd6d6;color:#eb3349}",
    "#photoPickerModal .pp-eye{position:absolute;bottom:4px;right:4px;background:rgba(0,0,0,.65);color:#fff;border:none;border-radius:50%;width:26px;height:26px}",
    "#photoPickerModal .pp-info{padding:8px}",
    "#photoPickerModal .pp-name{font-weight:bold;font-size:13px;margin-bottom:2px}",
    "#photoPickerModal .pp-code{font-size:11px;color:#666}",
    "#photoPickerModal .pp-price{font-weight:bold;color:#11998e;font-size:13px;margin-top:3px}",
    "#photoPickerModal .pp-meta{font-size:11px;color:#666}",
    "#photoPickerModal .pp-empty{grid-column:1/-1;text-align:center;padding:30px;color:#999}",
    "#products .card:last-child h2{flex-wrap:wrap;gap:4px}"
  ].join("\n");
  document.head.appendChild(style);

  var currentMode = "sale";

  function ensureModal() {
    if (document.getElementById("photoPickerModal")) return;
    var div = document.createElement("div");
    div.id = "photoPickerModal";
    var content = document.createElement("div");
    content.className = "pp-content";
    var head = document.createElement("div");
    head.className = "pp-head";
    var h3 = document.createElement("h3");
    h3.id = "ppTitle";
    h3.textContent = "🖼️ Select Product by Photo";
    var closeBtn = document.createElement("button");
    closeBtn.className = "pp-close";
    closeBtn.textContent = "✕";
    closeBtn.onclick = closePhotoPicker;
    head.appendChild(h3);
    head.appendChild(closeBtn);

    var filters = document.createElement("div");
    filters.className = "pp-filters";
    var inp = document.createElement("input");
    inp.id = "ppSearch";
    inp.placeholder = "🔍 Search name / code...";
    inp.oninput = renderPhotoGrid;
    var sel = document.createElement("select");
    sel.id = "ppCategory";
    sel.onchange = renderPhotoGrid;
    filters.appendChild(inp);
    filters.appendChild(sel);

    var wrap = document.createElement("div");
    wrap.className = "pp-grid-wrap";
    var grid = document.createElement("div");
    grid.className = "pp-grid";
    grid.id = "ppGrid";
    wrap.appendChild(grid);

    content.appendChild(head);
    content.appendChild(filters);
    content.appendChild(wrap);
    div.appendChild(content);
    div.onclick = function (e) {
      if (e.target === div) closePhotoPicker();
    };
    document.body.appendChild(div);
  }

  function openPhotoPicker(mode) {
    currentMode = mode;
    ensureModal();
    var titles = {
      pur: "🖼️ Select Product — Purchase",
      sale: "🖼️ Select Product — Sale",
      products: "🖼️ Products Photo View"
    };
    document.getElementById("ppTitle").textContent = titles[mode] || titles.sale;
    document.getElementById("ppSearch").value = "";
    var cats = [];
    if (typeof DB !== "undefined" && DB.products) {
      DB.products.forEach(function (p) {
        if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
      });
    }
    var catSel = document.getElementById("ppCategory");
    catSel.innerHTML = '<option value="">All Categories</option>';
    cats.forEach(function (c) {
      var opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      catSel.appendChild(opt);
    });
    renderPhotoGrid();
    document.getElementById("photoPickerModal").classList.add("show");
  }

  function closePhotoPicker() {
    var m = document.getElementById("photoPickerModal");
    if (m) m.classList.remove("show");
  }

  function renderPhotoGrid() {
    if (typeof DB === "undefined" || !DB.products) return;
    var q = (document.getElementById("ppSearch").value || "").toLowerCase().trim();
    var cat = document.getElementById("ppCategory").value;
    var grid = document.getElementById("ppGrid");
    var list = DB.products.filter(function (p) {
      if (cat && p.category !== cat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().indexOf(q) !== -1 ||
        (p.code || "").toLowerCase().indexOf(q) !== -1 ||
        (p.category || "").toLowerCase().indexOf(q) !== -1
      );
    });
    list.sort(function (a, b) {
      return (b.photo ? 1 : 0) - (a.photo ? 1 : 0);
    });
    grid.innerHTML = "";
    if (!list.length) {
      var empty = document.createElement("div");
      empty.className = "pp-empty";
      empty.textContent = "No products found";
      grid.appendChild(empty);
      return;
    }
    list.forEach(function (p) {
      var low = p.stock <= p.threshold;
      var card = document.createElement("div");
      card.className = "pp-card";
      card.onclick = function () { ppCardTap(p.id); };

      var imgWrap = document.createElement("div");
      imgWrap.className = "pp-img-wrap";
      if (p.photo) {
        var img = document.createElement("img");
        img.src = p.photo;
        imgWrap.appendChild(img);
      } else {
        var ph = document.createElement("div");
        ph.className = "pp-img-ph";
        ph.textContent = "📦";
        imgWrap.appendChild(ph);
      }
      var st = document.createElement("span");
      st.className = "pp-stock " + (low ? "low" : "ok");
      st.textContent = (low ? "LOW" : "OK") + " · " + p.stock;
      imgWrap.appendChild(st);

      if (p.photo) {
        var eye = document.createElement("button");
        eye.className = "pp-eye";
        eye.textContent = "👁️";
        eye.onclick = function (e) {
          e.stopPropagation();
          if (typeof openLightbox === "function") openLightbox(p.id);
        };
        imgWrap.appendChild(eye);
      }

      var info = document.createElement("div");
      info.className = "pp-info";
      var nm = document.createElement("div");
      nm.className = "pp-name";
      nm.textContent = p.name;
      var cd = document.createElement("div");
      cd.className = "pp-code";
      cd.textContent = p.code + (p.category ? " · " + p.category : "");
      var pr = document.createElement("div");
      pr.className = "pp-price";
      pr.textContent = typeof fmt === "function" ? fmt(p.salePrice) : "Rs " + p.salePrice;
      var mt = document.createElement("div");
      mt.className = "pp-meta";
      mt.textContent = "Buy: " + (typeof fmt === "function" ? fmt(p.purchasePrice) : "Rs " + p.purchasePrice);

      info.appendChild(nm);
      info.appendChild(cd);
      info.appendChild(pr);
      info.appendChild(mt);
      card.appendChild(imgWrap);
      card.appendChild(info);
      grid.appendChild(card);
    });
  }

  function ppCardTap(id) {
    if (typeof DB === "undefined") return;
    var p = DB.products.find(function (x) { return x.id === id; });
    if (!p) return;
    if (currentMode === "pur") {
      if (typeof selectPicker === "function") selectPicker("pur", id);
      closePhotoPicker();
      if (typeof toast === "function") toast("Selected: " + p.name);
    } else if (currentMode === "sale") {
      if (typeof selectPicker === "function") selectPicker("sale", id);
      closePhotoPicker();
      if (typeof toast === "function") toast("Selected: " + p.name);
    } else {
      closePhotoPicker();
      if (typeof openProductEdit === "function") openProductEdit(id);
    }
  }

  window.openPhotoPicker = openPhotoPicker;
  window.closePhotoPicker = closePhotoPicker;
  window.renderPhotoGrid = renderPhotoGrid;
  window.ppCardTap = ppCardTap;

  function injectButtons() {
    if (!document.getElementById("btnPhotoPur")) {
      var btnPur = document.querySelector('button.scan[onclick*="purProduct"]');
      if (btnPur) {
        var b = document.createElement("button");
        b.id = "btnPhotoPur";
        b.className = "btn photo-pick";
        b.textContent = "🖼️";
        b.onclick = function () { openPhotoPicker("pur"); };
        btnPur.parentNode.insertBefore(b, btnPur.nextSibling);
      }
    }
    if (!document.getElementById("btnPhotoSale")) {
      var btnSale = document.querySelector('button.scan[onclick*="saleProduct"]');
      if (btnSale) {
        var b2 = document.createElement("button");
        b2.id = "btnPhotoSale";
        b2.className = "btn photo-pick";
        b2.textContent = "🖼️";
        b2.onclick = function () { openPhotoPicker("sale"); };
        btnSale.parentNode.insertBefore(b2, btnSale.nextSibling);
      }
    }
    if (!document.getElementById("btnPhotoProducts")) {
      var rateBtn = document.querySelector('button[onclick="showRateList()"]');
      if (rateBtn) {
        var b3 = document.createElement("button");
        b3.id = "btnPhotoProducts";
        b3.className = "btn invoice small";
        b3.style.background = "#00838f";
        b3.style.color = "#fff";
        b3.style.marginRight = "4px";
        b3.textContent = "🖼️ Photo View";
        b3.onclick = function () { openPhotoPicker("products"); };
        rateBtn.parentNode.insertBefore(b3, rateBtn);
      }
    }
    setBadge();
  }

  if (typeof window.filterPicker === "function") {
    var origFilterPicker = window.filterPicker;
    window.filterPicker = function (mode) {
      origFilterPicker(mode);
      try {
        var listEl = document.getElementById(mode + "PickerList");
        if (!listEl) return;
        var items = listEl.querySelectorAll(".picker-item");
        for (var i = 0; i < items.length; i++) {
          var item = items[i];
          if (item.dataset.enh) continue;
          var oc = item.getAttribute("onclick") || "";
          var parts = oc.split("'");
          if (parts.length < 4) continue;
          var pid = parts[3];
          var p = DB.products.find(function (x) { return x.id === pid; });
          if (!p) continue;
          var old = item.innerHTML;
          var thumb = p.photo
            ? '<img class="picker-thumb" src="' + p.photo + '">'
            : '<div class="picker-thumb picker-thumb-ph">📦</div>';
          item.innerHTML = thumb + '<div class="picker-text">' + old + "</div>";
          item.dataset.enh = "1";
        }
      } catch (e) {}
    };
  }

  document.querySelectorAll("nav button").forEach(function (b) {
    b.addEventListener("click", function () {
      setTimeout(injectButtons, 150);
    });
  });

  setInterval(injectButtons, 1000);
  setTimeout(injectButtons, 500);
})();
