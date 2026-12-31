(function () {
  function badge() {
    var s = document.querySelector('header h1 span');
    if (s) { s.textContent = 'v16 🖼️'; s.style.background = '#38ef7d'; s.style.color = '#000'; }
  }
  badge(); setTimeout(badge, 800); setTimeout(badge, 2000);

  var css = document.createElement('style');
  css.textContent = [
    '.btn-photo-pick{background:#00838f;color:#fff}',
    '#ppModal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:850;align-items:center;justify-content:center;padding:12px}',
    '#ppModal.show{display:flex}',
    '#ppBox{background:#fff;border-radius:12px;width:100%;max-width:560px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden}',
    '#ppHead{padding:10px 12px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center}',
    '#ppHead h3{margin:0;font-size:1rem;color:#1e3c72}',
    '#ppHead button{background:#eb3349;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold}',
    '#ppFilters{padding:8px 12px;background:#f5f8ff;display:flex;gap:6px;flex-direction:column}',
    '#ppGridWrap{overflow-y:auto;padding:10px;flex:1}',
    '#ppGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}',
    '.pp-card{border:1px solid #ddd;border-radius:8px;overflow:hidden;cursor:pointer;background:#fff}',
    '.pp-img{height:90px;background:#f0f2f5;display:flex;align-items:center;justify-content:center;font-size:1.8rem;color:#aaa;overflow:hidden}',
    '.pp-img img{width:100%;height:100%;object-fit:cover}',
    '.pp-info{padding:6px;font-size:11px}',
    '.pp-name{font-weight:bold;font-size:12px}',
    '.pp-price{color:#11998e;font-weight:bold;margin-top:2px}'
  ].join('\n');
  document.head.appendChild(css);

  function loadBarcode(cb) {
    if (window.JsBarcode) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js';
    s.onload = cb;
    s.onerror = function () { alert('Internet on karke page reload karein'); };
    document.head.appendChild(s);
  }

  // ===== BARCODE MODAL =====
  window.bcOpen = function (preId) {
    if (!document.getElementById('bcModal')) {
      var d = document.createElement('div');
      d.id = 'bcModal';
      d.className = 'modal';
      d.innerHTML =
        "<div class='modal-content' style='max-width:500px'>" +
          "<h3>🏷️ Print Barcode Labels</h3>" +
          "<label style='font-size:.78rem'>Product select karein</label>" +
          "<select id='bcSel' multiple size='4' style='height:auto'></select>" +
          "<div class='row'>" +
            "<input id='bcCopies' type='number' value='1' min='1' placeholder='Copies'>" +
            "<select id='bcCols'><option value='2'>2/Row</option><option value='3' selected>3/Row</option><option value='4'>4/Row</option></select>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button class='btn green' onclick='bcGen()'>👁️ Preview</button>" +
            "<button class='btn red' onclick=\"document.getElementById('bcModal').classList.remove('show')\">Cancel</button>" +
          "</div>" +
        "</div>";
      document.body.appendChild(d);

      var ps = document.createElement('div');
      ps.id = 'bcScreen';
      ps.style.cssText = 'display:none;position:fixed;inset:0;background:#e0e0e0;z-index:560;overflow-y:auto;padding:10px';
      ps.innerHTML =
        "<div style='max-width:780px;margin:0 auto 8px;display:flex;gap:8px;justify-content:flex-end'>" +
          "<button style='padding:8px 14px;border:none;border-radius:6px;background:#2a5298;color:#fff;font-weight:bold' onclick='window.print()'>🖨️ Print</button>" +
          "<button style='padding:8px 14px;border:none;border-radius:6px;background:#eb3349;color:#fff;font-weight:bold' onclick=\"document.getElementById('bcScreen').style.display='none'\">✕ Close</button>" +
        "</div>" +
        "<div id='bcSheet' style='background:#fff;max-width:780px;margin:0 auto;padding:10px'></div>";
      document.body.appendChild(ps);
    }
    var sel = document.getElementById('bcSel');
    sel.innerHTML = '';
    DB.products.forEach(function (p) {
      var o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name + ' (' + p.code + ')';
      if (preId && p.id === preId) o.selected = true;
      sel.appendChild(o);
    });
    document.getElementById('bcModal').classList.add('show');
  };

  window.bcGen = function () {
    var sel = document.getElementById('bcSel');
    var ids = [];
    for (var i = 0; i < sel.options.length; i++) if (sel.options[i].selected) ids.push(sel.options[i].value);
    if (!ids.length) { alert('Ek product select karein'); return; }
    var copies = parseInt(document.getElementById('bcCopies').value) || 1;
    var cols = parseInt(document.getElementById('bcCols').value) || 3;
    document.getElementById('bcScreen').style.display = 'block';
    var sheet = document.getElementById('bcSheet');
    sheet.innerHTML = 'Generating...';
    loadBarcode(function () {
      var html = "<div style='display:grid;grid-template-columns:repeat(" + cols + ",1fr);gap:6px'>";
      ids.forEach(function (id) {
        var p = DB.products.find(function (x) { return x.id === id; });
        if (!p) return;
        for (var k = 0; k < copies; k++) {
          html += "<div style='border:1px dashed #bbb;padding:4px;text-align:center;border-radius:4px'>" +
            "<div style='font-size:9px;font-weight:bold'>" + p.name + "</div>" +
            "<svg class='bcs' data-c='" + p.code + "'></svg>" +
            "<div style='font-size:9px;font-family:monospace'>" + p.code + "</div>" +
            "<div style='font-size:10px;font-weight:bold;color:#1e3c72'>" + fmt(p.salePrice) + "</div>" +
            "</div>";
        }
      });
      html += "</div>";
      sheet.innerHTML = html;
      sheet.querySelectorAll('svg.bcs').forEach(function (svg) {
        try { JsBarcode(svg, svg.dataset.c, { format: 'CODE128', width: 1.5, height: 40, displayValue: false, margin: 0 }); } catch (e) {}
      });
      document.getElementById('bcModal').classList.remove('show');
    });
  };

  // ===== PHOTO PICKER MODAL =====
  var ppMode = 'sale';
  window.ppOpen = function (mode) {
    ppMode = mode;
    if (!document.getElementById('ppModal')) {
      var d = document.createElement('div');
      d.id = 'ppModal';
      d.innerHTML =
        "<div id='ppBox'>" +
          "<div id='ppHead'><h3 id='ppTitle'>🖼️ Select Product</h3><button onclick='ppClose()'>✕</button></div>" +
          "<div id='ppFilters'>" +
            "<input id='ppSearch' placeholder='🔍 Search...' oninput='ppRender()'>" +
            "<select id='ppCat' onchange='ppRender()'><option value=''>All Categories</option></select>" +
          "</div>" +
          "<div id='ppGridWrap'><div id='ppGrid'></div></div>" +
        "</div>";
      d.onclick = function (e) { if (e.target === d) ppClose(); };
      document.body.appendChild(d);
    }
    document.getElementById('ppTitle').textContent =
      mode === 'pur' ? '🖼️ Select Product — Purchase' : (mode === 'products' ? '🖼️ Products Photo View' : '🖼️ Select Product — Sale');
    document.getElementById('ppSearch').value = '';
    var cats = [];
    DB.products.forEach(function (p) { if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category); });
    var cs = document.getElementById('ppCat');
    cs.innerHTML = "<option value=''>All Categories</option>";
    cats.forEach(function (c) {
      var o = document.createElement('option'); o.value = c; o.textContent = c; cs.appendChild(o);
    });
    ppRender();
    document.getElementById('ppModal').classList.add('show');
  };

  window.ppClose = function () {
    var m = document.getElementById('ppModal');
    if (m) m.classList.remove('show');
  };

  window.ppRender = function () {
    var q = (document.getElementById('ppSearch').value || '').toLowerCase();
    var cat = document.getElementById('ppCat').value;
    var grid = document.getElementById('ppGrid');
    var list = DB.products.filter(function (p) {
      if (cat && p.category !== cat) return false;
      if (!q) return true;
      return p.name.toLowerCase().indexOf(q) > -1 || (p.code || '').toLowerCase().indexOf(q) > -1;
    });
    list.sort(function (a, b) { return (b.photo ? 1 : 0) - (a.photo ? 1 : 0); });
    grid.innerHTML = '';
    if (!list.length) { grid.innerHTML = "<div style='grid-column:1/-1;text-align:center;padding:20px;color:#999'>No products</div>"; return; }
    list.forEach(function (p) {
      var c = document.createElement('div');
      c.className = 'pp-card';
      c.onclick = function () { ppTap(p.id); };
      var im = p.photo ? "<img src='" + p.photo + "'>" : '📦';
      c.innerHTML =
        "<div class='pp-img'>" + im + "</div>" +
        "<div class='pp-info'>" +
          "<div class='pp-name'>" + p.name + "</div>" +
          "<div>Stock: " + p.stock + " · " + p.code + "</div>" +
          "<div class='pp-price'>" + fmt(p.salePrice) + "</div>" +
        "</div>";
      grid.appendChild(c);
    });
  };

  window.ppTap = function (id) {
    var p = DB.products.find(function (x) { return x.id === id; });
    if (!p) return;
    if (ppMode === 'pur') { selectPicker('pur', id); ppClose(); toast('Selected: ' + p.name); }
    else if (ppMode === 'sale') { selectPicker('sale', id); ppClose(); toast('Selected: ' + p.name); }
    else { ppClose(); if (typeof openProductEdit === 'function') openProductEdit(id); }
  };

  // ===== INJECT BUTTONS =====
  function inject() {
    var pc = document.querySelector('#products .card:last-child h2');
    if (pc && !document.getElementById('btnBC')) {
      var b = document.createElement('button');
      b.id = 'btnBC'; b.className = 'btn invoice small'; b.style.background = '#d81b60';
      b.textContent = '🏷️ Print Barcode'; b.onclick = function () { window.bcOpen(); };
      pc.insertBefore(b, pc.firstChild);
    }
    if (!document.getElementById('btnPPView')) {
      var rb = document.querySelector('button[onclick="showRateList()"]');
      if (rb) {
        var b2 = document.createElement('button');
        b2.id = 'btnPPView'; b2.className = 'btn invoice small'; b2.style.background = '#00838f'; b2.style.color = '#fff';
        b2.textContent = '🖼️ Photo View'; b2.onclick = function () { window.ppOpen('products'); };
        rb.parentNode.insertBefore(b2, rb);
      }
    }
    document.querySelectorAll('#productsList .item-line').forEach(function (row) {
      if (row.querySelector('.btn-row-bc')) return;
      var btns = row.querySelector('.btns'); if (!btns) return;
      var eb = btns.querySelector('button'); if (!eb) return;
      var m = (eb.getAttribute('onclick') || '').match(/'([^']+)'/); if (!m) return;
      var pid = m[1];
      var bb = document.createElement('button');
      bb.className = 'btn small btn-row-bc'; bb.style.background = '#d81b60'; bb.textContent = '🏷️';
      bb.onclick = function () { window.bcOpen(pid); };
      btns.insertBefore(bb, btns.firstChild);
    });
    if (!document.getElementById('btnPPPur')) {
      var bp = document.querySelector('button.scan[onclick*="purProduct"]');
      if (bp) {
        var x = document.createElement('button'); x.id = 'btnPPPur'; x.className = 'btn btn-photo-pick'; x.textContent = '🖼️';
        x.onclick = function () { window.ppOpen('pur'); };
        bp.parentNode.insertBefore(x, bp.nextSibling);
      }
    }
    if (!document.getElementById('btnPPSale')) {
      var bs = document.querySelector('button.scan[onclick*="saleProduct"]');
      if (bs) {
        var y = document.createElement('button'); y.id = 'btnPPSale'; y.className = 'btn btn-photo-pick'; y.textContent = '🖼️';
        y.onclick = function () { window.ppOpen('sale'); };
        bs.parentNode.insertBefore(y, bs.nextSibling);
      }
    }
    badge();
  }

  new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll('nav button').forEach(function (b) {
    b.addEventListener('click', function () { setTimeout(inject, 100); setTimeout(badge, 200); });
  });
  setTimeout(inject, 500); setTimeout(inject, 1500); setTimeout(inject, 3000);
})();
