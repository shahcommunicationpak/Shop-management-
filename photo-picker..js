(function () {
  var css = document.createElement("style");
  css.textContent = [
    ".btn-pp{background:#00838f!important;color:#fff!important}",
    "#ppModal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:880;align-items:center;justify-content:center;padding:12px}",
    "#ppModal.show{display:flex}",
    "#ppBox{background:#fff;border-radius:12px;width:100%;max-width:560px;max-height:90vh;display:flex;flex-direction:column;overflow:hidden}",
    "#ppHead{padding:10px 12px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center}",
    "#ppHead h3{margin:0;font-size:1rem;color:#1e3c72}",
    "#ppFilters{padding:8px 12px;background:#f5f8ff;display:flex;gap:6px;flex-direction:column}",
    "#ppFilters input,#ppFilters select{margin:0;padding:8px;font-size:.85rem}",
    "#ppWrap{overflow-y:auto;padding:10px;flex:1}",
    "#ppGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}",
    ".pp-card{border:1px solid #ddd;border-radius:8px;overflow:hidden;cursor:pointer;background:#fff}",
    ".pp-img{height:95px;background:#f0f2f5;display:flex;align-items:center;justify-content:center;font-size:1.8rem;color:#aaa;overflow:hidden;position:relative}",
    ".pp-img img{width:100%;height:100%;object-fit:cover}",
    ".pp-info{padding:6px;font-size:11px}",
    ".pp-name{font-weight:bold;font-size:12px}",
    ".pp-price{color:#11998e;font-weight:bold;margin-top:2px}",
    ".pp-badge{position:absolute;top:3px;right:3px;padding:2px 5px;border-radius:6px;font-size:10px;font-weight:bold;background:#d4f5e4;color:#11998e}",
    ".pp-badge.low{background:#ffd6d6;color:#eb3349}"
  ].join("\n");
  document.head.appendChild(css);

  window.ppMode = "sale";

  function getDB() {
    return (typeof DB !== "undefined") ? DB : null;
  }

  window.ppOpen = function (mode) {
    window.ppMode = mode;
    if (!document.getElementById("ppModal")) {
      var d = document.createElement("div");
      d.id = "ppModal";
      d.innerHTML =
        '<div id="ppBox">' +
          '<div id="ppHead"><h3 id="ppTitle">🖼️ Photo Picker</h3><button id="ppClose" class="btn red" style="width:auto;padding:4px 10px;margin:0">✕</button></div>' +
          '<div id="ppFilters">' +
            '<input id="ppSearch" placeholder="🔍 Search name / code..." oninput="ppRender()">' +
            '<select id="ppCat" onchange="ppRender()"><option value="">All Categories</option></select>' +
          '</div>' +
          '<div id="ppWrap"><div id="ppGrid"></div></div>' +
        '</div>';
      d.onclick = function (e) { if (e.target === d) d.classList.remove("show"); };
      document.body.appendChild(d);
      document.getElementById("ppClose").onclick = function () {
        document.getElementById("ppModal").classList.remove("show");
      };
    }
    document.getElementById("ppTitle").textContent =
      mode === "pur" ? "🖼️ Select — Purchase" : (mode === "products" ? "🖼️ Products Photo View" : "🖼️ Select — Sale");
    document.getElementById("ppSearch").value = "";
    var db = getDB();
    var cats = [];
    if (db && db.products) {
      db.products.forEach(function (p) {
        if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
      });
    }
    var cs = document.getElementById("ppCat");
    cs.innerHTML = '<option value="">All Categories</option>';
    cats.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      cs.appendChild(o);
    });
    window.ppRender();
    document.getElementById("ppModal").classList.add("show");
  };

  window.ppRender = function () {
    var db = getDB();
    if (!db || !db.products) return;
    var q = (document.getElementById("ppSearch").value || "").toLowerCase().trim();
    var cat = document.getElementById("ppCat").value;
    var list = db.products.filter(function (p) {
      if (cat && p.category !== cat) return false;
      if (!q) return true;
      return (p.name || "").toLowerCase().indexOf(q) > -1 ||
             (p.code || "").toLowerCase().indexOf(q) > -1 ||
             (p.category || "").toLowerCase().indexOf(q) > -1;
    });
    list.sort(function (a, b) { return (b.photo ? 1 : 0) - (a.photo ? 1 : 0); });
    var grid = document.getElementById("ppGrid");
    if (!list.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:20px;color:#999">No products found</div>';
      return;
    }
    var html = "";
    list.forEach(function (p) {
      var low = p.stock <= (p.threshold || 5);
      var img = p.photo ? '<img src="' + p.photo + '">' : "📦";
      var price = typeof fmt === "function" ? fmt(p.salePrice) : ("Rs " + p.salePrice);
      html += '<div class="pp-card" onclick="ppPick(\'' + p.id + '\')">' +
        '<div class="pp-img">' + img + '<span class="pp-badge ' + (low ? "low" : "") + '">' + (low ? "LOW" : "OK") + ' · ' + p.stock + '</span></div>' +
        '<div class="pp-info">' +
          '<div class="pp-name">' + p.name + '</div>' +
          '<div>' + p.code + (p.category ? " · " + p.category : "") + '</div>' +
          '<div class="pp-price">' + price + '</div>' +
        '</div>' +
      '</div>';
    });
    grid.innerHTML = html;
  };

  window.ppPick = function (id) {
    var db = getDB();
    if (!db) return;
    var p = db.products.find(function (x) { return x.id === id; });
    if (!p) return;
    if (window.ppMode === "pur") {
      if (typeof selectPicker === "function") selectPicker("pur", id);
      if (typeof toast === "function") toast("Selected: " + p.name);
    } else if (window.ppMode === "sale") {
      if (typeof selectPicker === "function") selectPicker("sale", id);
      if (typeof toast === "function") toast("Selected: " + p.name);
    } else {
      if (typeof openProductEdit === "function") openProductEdit(id);
    }
    document.getElementById("ppModal").classList.remove("show");
  };

  function injectPP() {
    var sp = document.querySelector("header h1 span");
    if (sp && sp.textContent.indexOf("🖼️") === -1) {
      sp.textContent = "v29 🖼️";
    }
    var bp = document.querySelector('button.scan[onclick*="purProduct"]');
    if (bp && !document.getElementById("btnPPPur")) {
      var x = document.createElement("button");
      x.id = "btnPPPur";
      x.className = "btn btn-pp";
      x.textContent = "🖼️";
      x.onclick = function () { window.ppOpen("pur"); };
      bp.parentNode.insertBefore(x, bp.nextSibling);
    }
    var bs = document.querySelector('button.scan[onclick*="saleProduct"]');
    if (bs && !document.getElementById("btnPPSale")) {
      var y = document.createElement("button");
      y.id = "btnPPSale";
      y.className = "btn btn-pp";
      y.textContent = "🖼️";
      y.onclick = function () { window.ppOpen("sale"); };
      bs.parentNode.insertBefore(y, bs.nextSibling);
    }
    var rb = document.querySelector('button[onclick="showRateList()"]');
    if (rb && !document.getElementById("btnPPView")) {
      var z = document.createElement("button");
      z.id = "btnPPView";
      z.className = "btn invoice small btn-pp";
      z.style.marginRight = "4px";
      z.textContent = "🖼️ Photo View";
      z.onclick = function () { window.ppOpen("products"); };
      rb.parentNode.insertBefore(z, rb);
    }
  }

  setInterval(injectPP, 900);
  setTimeout(injectPP, 400);
})();
