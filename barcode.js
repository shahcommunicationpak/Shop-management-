(function () {
  function setBadge() {
    var s = document.querySelector("header h1 span");
    if (s) { s.textContent = "v27"; s.style.background = "#38ef7d"; s.style.color = "#000"; }
  }
  setBadge();
  setTimeout(setBadge, 800);
  setTimeout(setBadge, 2000);

  function loadLib(cb) {
    if (window.JsBarcode) { cb(); return; }
    var x = document.createElement("script");
    x.src = "https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js";
    x.onload = cb;
    x.onerror = function () { alert("Internet on karke reload karein"); };
    document.head.appendChild(x);
  }

  window.openBC = function (preId) {
    var m = document.getElementById("bcModal");
    if (!m) {
      m = document.createElement("div");
      m.id = "bcModal";
      m.className = "modal";
      var box = document.createElement("div");
      box.className = "modal-content";
      var h3 = document.createElement("h3");
      h3.textContent = "🏷️ Print Barcode";
      var sel = document.createElement("select");
      sel.id = "bcSel";
      sel.multiple = true;
      sel.size = 4;
      sel.style.height = "auto";
      var cop = document.createElement("input");
      cop.id = "bcCop";
      cop.type = "number";
      cop.value = "1";
      cop.placeholder = "Copies";
      var row = document.createElement("div");
      row.className = "btn-row";
      var b1 = document.createElement("button");
      b1.className = "btn green";
      b1.textContent = "Preview";
      b1.onclick = function () { window.genBC(); };
      var b2 = document.createElement("button");
      b2.className = "btn red";
      b2.textContent = "Cancel";
      b2.onclick = function () { m.classList.remove("show"); };
      row.appendChild(b1);
      row.appendChild(b2);
      box.appendChild(h3);
      box.appendChild(sel);
      box.appendChild(cop);
      box.appendChild(row);
      m.appendChild(box);
      document.body.appendChild(m);

      var scr = document.createElement("div");
      scr.id = "bcPrint";
      scr.style.cssText = "display:none;position:fixed;inset:0;background:#fff;z-index:600;overflow:auto;padding:10px";
      var top = document.createElement("div");
      top.style.cssText = "text-align:right;margin-bottom:8px";
      var pBtn = document.createElement("button");
      pBtn.textContent = "🖨️ Print";
      pBtn.style.cssText = "padding:8px 14px;background:#2a5298;color:#fff;border:none;border-radius:6px;margin-right:6px";
      pBtn.onclick = function () { window.print(); };
      var cBtn = document.createElement("button");
      cBtn.textContent = "✕ Close";
      cBtn.style.cssText = "padding:8px 14px;background:#eb3349;color:#fff;border:none;border-radius:6px";
      cBtn.onclick = function () { scr.style.display = "none"; };
      top.appendChild(pBtn);
      top.appendChild(cBtn);
      var area = document.createElement("div");
      area.id = "bcArea";
      area.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
      scr.appendChild(top);
      scr.appendChild(area);
      document.body.appendChild(scr);
    }
    var sel2 = document.getElementById("bcSel");
    sel2.innerHTML = "";
    DB.products.forEach(function (p) {
      var o = document.createElement("option");
      o.value = p.id;
      o.textContent = p.name + " (" + p.code + ")";
      if (preId && p.id === preId) o.selected = true;
      sel2.appendChild(o);
    });
    m.classList.add("show");
  };

  window.genBC = function () {
    var sel = document.getElementById("bcSel");
    var ids = [];
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].selected) ids.push(sel.options[i].value);
    }
    if (!ids.length) { alert("Kam az kam ek product select karein"); return; }
    var n = parseInt(document.getElementById("bcCop").value) || 1;
    loadLib(function () {
      var area = document.getElementById("bcArea");
      area.innerHTML = "";
      ids.forEach(function (id) {
        var p = DB.products.find(function (x) { return x.id === id; });
        if (!p) return;
        for (var k = 0; k < n; k++) {
          var box = document.createElement("div");
          box.style.cssText = "width:30%;border:1px dashed #999;padding:4px;text-align:center;box-sizing:border-box";
          var nm = document.createElement("div");
          nm.style.fontSize = "9px";
          nm.textContent = p.name;
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          var cd = document.createElement("div");
          cd.style.fontSize = "9px";
          cd.textContent = p.code;
          var pr = document.createElement("div");
          pr.style.cssText = "font-size:10px;font-weight:bold";
          pr.textContent = fmt(p.salePrice);
          box.appendChild(nm);
          box.appendChild(svg);
          box.appendChild(cd);
          box.appendChild(pr);
          area.appendChild(box);
          try {
            JsBarcode(svg, p.code, { format: "CODE128", width: 1.4, height: 38, displayValue: false, margin: 0 });
          } catch (e) {}
        }
      });
      document.getElementById("bcModal").classList.remove("show");
      document.getElementById("bcPrint").style.display = "block";
    });
  };

  function addBtns() {
    var h = document.querySelector("#products .card:last-child h2");
    if (h && !document.getElementById("btnBC")) {
      var b = document.createElement("button");
      b.id = "btnBC";
      b.className = "btn invoice small";
      b.style.background = "#d81b60";
      b.textContent = "🏷️ Print Barcode";
      b.onclick = function () { window.openBC(); };
      h.insertBefore(b, h.firstChild);
    }
    document.querySelectorAll("#productsList .item-line").forEach(function (r) {
      if (r.querySelector(".bcbtn")) return;
      var bt = r.querySelector(".btns");
      if (!bt) return;
      var e = bt.querySelector("button");
      if (!e) return;
      var m = (e.getAttribute("onclick") || "").match(/'([^']+)'/);
      if (!m) return;
      var pid = m[1];
      var bb = document.createElement("button");
      bb.className = "btn small bcbtn";
      bb.style.background = "#d81b60";
      bb.textContent = "🏷️";
      bb.onclick = function () { window.openBC(pid); };
      bt.insertBefore(bb, bt.firstChild);
    });
    setBadge();
  }

  new MutationObserver(addBtns).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll("nav button").forEach(function (b) {
    b.addEventListener("click", function () { setTimeout(addBtns, 100); setTimeout(setBadge, 200); });
  });
  setTimeout(addBtns, 500);
  setTimeout(addBtns, 1500);
})();
