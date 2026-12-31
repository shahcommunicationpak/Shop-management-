(function () {
  function setBadge() {
    var b = document.querySelector('header h1 span');
    if (b) {
      b.textContent = 'v16 🖼️';
      b.style.background = '#38ef7d';
      b.style.color = '#000';
    }
  }
  setBadge();
  setTimeout(setBadge, 500);
  setTimeout(setBadge, 1500);
  setTimeout(setBadge, 3000);

  function loadJsBarcode(cb) {
    if (window.JsBarcode) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js';
    s.onload = cb;
    s.onerror = function () {
      alert('Barcode library load nahi hui. Internet ON karke page reload karein.');
    };
    document.head.appendChild(s);
  }

  // ===== Photo Picker CSS & Modal =====
  var ppStyle = document.createElement('style');
  ppStyle.textContent = [
    '.picker-item{display:flex;align-items:center;gap:10px}',
    '.picker-text{flex:1;min-width:0}',
    '.picker-thumb{width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #ddd;flex:0 0 auto;background:#f0f2f5}',
    '.picker-thumb-ph{display:flex;align-items:center;justify-content:center;font-size:1.3rem;color:#aaa}',
    '.btn-photo-pick{background:#00838f;color:#fff}',
    '#photoPickerModal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:850;align-items:center;justify-content:center;padding:14px}',
    '#photoPickerModal.show{display:flex}',
    '#photoPickerModal .pp-content{background:#fff;border-radius:12px;width:100%;max-width:600px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden}',
    '#photoPickerModal .pp-head{padding:12px 14px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center}',
    '#photoPickerModal .pp-head h3{color:#1e3c72;font-size:1rem;margin:0}',
    '#photoPickerModal .pp-close{background:#eb3349;color:#fff;border:none;padding:6px 12px;border-radius:8px;font-weight:bold;cursor:pointer}',
    '#photoPickerModal .pp-filters{padding:10px 14px;background:#f5f8ff;display:flex;gap:8px;flex-direction:column}',
    '#photoPickerModal .pp-grid-wrap{overflow-y:auto;padding:12px;flex:1}',
    '#photoPickerModal .pp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}',
    '#photoPickerModal .pp-card{border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;cursor:pointer;background:#fff}',
    '#photoPickerModal .pp-img-wrap{position:relative;width:100%;height:110px;background:#f0f2f5;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '#photoPickerModal .pp-img-wrap img{width:100%;height:100%;object-fit:cover}',
    '#photoPickerModal .pp-img-ph{font-size:2.2rem;color:#aaa}',
    '#photoPickerModal .pp-stock{position:absolute;top:4px;right:4px;padding:2px 6px;border-radius:8px;font-size:11px;font-weight:bold}',
    '#photoPickerModal .pp-stock.ok{background:#d4f5e4;color:#11998e}',
    '#photoPickerModal .pp-stock.low{background:#ffd6d6;color:#eb3349}',
    '#photoPickerModal .pp-eye{position:absolute;bottom:4px;right:4px;background:rgba(0,0,0,.65);color:#fff;border:none;border-radius:50%;width:26px;height:26px}',
    '#photoPickerModal .pp-info{padding:8px}',
    '#photoPickerModal .pp-name{font-weight:bold;font-size:13px;margin-bottom:2px}',
    '#photoPickerModal .pp-code{font-size:11px;color:#666}',
    '#photoPickerModal .pp-price{font-weight:bold;color:#11998e;font-size:13px;margin-top:3px}',
    '#photoPickerModal .pp-meta{font-size:11px;color:#666}',
    '#photoPickerModal .pp-empty{grid-column:1/-1;text-align:center;padding:30px;color:#999}'
  ].join('\n');
  document.head.appendChild(ppStyle);

  var currentMode = 'sale';

  function ensurePhotoModal() {
    if (document.getElementById('photoPickerModal')) return;
    var div = document.createElement('div');
    div.id = 'photoPickerModal';
    div.innerHTML = [
      '<div class="pp-content">',
        '<div class="pp-head">',
          '<h3 id="ppTitle">🖼️ Select Product by Photo</h3>',
          '<button class="pp-close" onclick="closePhotoPicker()">✕</button>',
        '</div>',
        '<div class="pp-filters">',
          '<input id="ppSearch" placeholder="🔍 Search name / code..." autocomplete="off" oninput="renderPhotoGrid()">',
          '<select id="ppCategory" onchange="renderPhotoGrid()"><option value="">All Categories</option></select>',
        '</div>',
        '<div class="pp-grid-wrap">',
          '<div class="pp-grid" id="ppGrid"></div>',
        '</div>',
      '</div>'
    ].join('');
    div.onclick = function (e) {
      if (e.target === div) closePhotoPicker();
    };
    document.body.appendChild(div);
  }

  function openPhotoPicker(mode) {
    currentMode = mode;
    ensurePhotoModal();
    var titles = {
      pur: '🖼️ Select Product — Purchase',
      sale: '🖼️ Select Product — Sale',
      products: '🖼️ Products Photo View'
    };
    document.getElementById('ppTitle').textContent = titles[mode] || titles.sale;
    document.getElementById('ppSearch').value = '';
    var cats = [];
    if (typeof DB !== 'undefined' && DB.products) {
      DB.products.forEach(function (p) {
        if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
      });
    }
    var catSel = document.getElementById('ppCategory');
    catSel.innerHTML = '<option value="">All Categories</option>';
    cats.forEach(function (c) {
      var opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      catSel.appendChild(opt);
    });
    renderPhotoGrid();
    document.getElementById('photoPickerModal').classList.add('show');
  }

  function closePhotoPicker() {
    var m = document.getElementById('photoPickerModal');
    if (m) m.classList.remove('show');
  }

  function renderPhotoGrid() {
    if (typeof DB === 'undefined' || !DB.products) return;
    var q = (document.getElementById('ppSearch').value || '').toLowerCase().trim();
    var cat = document.getElementById('ppCategory').value;
    var grid = document.getElementById('ppGrid');
    var list = DB.products.filter(function (p) {
      if (cat && p.category !== cat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().indexOf(q) !== -1 ||
        (p.code || '').toLowerCase().indexOf(q) !== -1 ||
        (p.category || '').toLowerCase().indexOf(q) !== -1
      );
    });
    list.sort(function (a, b) {
      return (b.photo ? 1 : 0) - (a.photo ? 1 : 0);
    });
    grid.innerHTML = '';
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'pp-empty';
      empty.textContent = 'No products found';
      grid.appendChild(empty);
      return;
    }
    list.forEach(function (p) {
      var low = p.stock <= p.threshold;
      var card = document.createElement('div');
      card.className = 'pp-card';
      card.onclick = function () { ppCardTap(p.id); };

      var imgWrap = document.createElement('div');
      imgWrap.className = 'pp-img-wrap';
      if (p.photo) {
        var img = document.createElement('img');
        img.src = p.photo;
        imgWrap.appendChild(img);
      } else {
        var ph = document.createElement('div');
        ph.className = 'pp-img-ph';
        ph.textContent = '📦';
        imgWrap.appendChild(ph);
      }
      var st = document.createElement('span');
      st.className = 'pp-stock ' + (low ? 'low' : 'ok');
      st.textContent = (low ? 'LOW' : 'OK') + ' · ' + p.stock;
      imgWrap.appendChild(st);

      if (p.photo) {
        var eye = document.createElement('button');
        eye.className = 'pp-eye';
        eye.textContent = '👁️';
        eye.onclick = function (e) {
          e.stopPropagation();
          if (typeof openLightbox === 'function') openLightbox(p.id);
        };
        imgWrap.appendChild(eye);
      }

      var info = document.createElement('div');
      info.className = 'pp-info';
      var nm = document.createElement('div'); nm.className = 'pp-name'; nm.textContent = p.name;
      var cd = document.createElement('div'); cd.className = 'pp-code'; cd.textContent = p.code + (p.category ? ' · ' + p.category : '');
      var pr = document.createElement('div'); pr.className = 'pp-price'; pr.textContent = typeof fmt === 'function' ? fmt(p.salePrice) : 'Rs ' + p.salePrice;
      var mt = document.createElement('div'); mt.className = 'pp-meta'; mt.textContent = 'Buy: ' + (typeof fmt === 'function' ? fmt(p.purchasePrice) : 'Rs ' + p.purchasePrice);

      info.appendChild(nm); info.appendChild(cd); info.appendChild(pr); info.appendChild(mt);
      card.appendChild(imgWrap); card.appendChild(info);
      grid.appendChild(card);
    });
  }

  function ppCardTap(id) {
    if (typeof DB === 'undefined') return;
    var p = DB.products.find(function (x) { return x.id === id; });
    if (!p) return;
    if (currentMode === 'pur') {
      if (typeof selectPicker === 'function') selectPicker('pur', id);
      closePhotoPicker();
      if (typeof toast === 'function') toast('Selected: ' + p.name);
    } else if (currentMode === 'sale') {
      if (typeof selectPicker === 'function') selectPicker('sale', id);
      closePhotoPicker();
      if (typeof toast === 'function') toast('Selected: ' + p.name);
    } else {
      closePhotoPicker();
      if (typeof openProductEdit === 'function') openProductEdit(id);
    }
  }

  window.openPhotoPicker = openPhotoPicker;
  window.closePhotoPicker = closePhotoPicker;
  window.renderPhotoGrid = renderPhotoGrid;
  window.ppCardTap = ppCardTap;

  // ===== Barcode Modal & Generation =====
  function ensureBarcodeModal() {
    if (document.getElementById('barcodeModal')) return;
    var div = document.createElement('div');
    div.id = 'barcodeModal';
    div.className = 'modal';
    div.innerHTML = [
      '<div class="modal-content" style="max-width:520px">',
        '<h3>🏷️ Print Barcode Labels</h3>',
        '<label style="font-size:.78rem">Product select karein (ek ya zyada)</label>',
        '<select id="bcProductSelect" multiple size="4" style="height:auto"></select>',
        '<div class="row">',
          '<input id="bcCopies" type="number" value="1" min="1" placeholder="Copies per product">',
          '<select id="bcCols">',
            '<option value="2">2 Labels / Row</option>',
            '<option value="3" selected>3 Labels / Row</option>',
            '<option value="4">4 Labels / Row</option>',
          '</select>',
        '</div>',
        '<label style="font-size:.75rem;margin-top:4px;display:block">Ya Category se sab select karein:</label>',
        '<select id="bcCat"><option value="">-- All / By Category --</option></select>',
        '<div class="btn-row">',
          '<button class="btn green" onclick="generateBarcodeSheet()">👁️ Preview Sheet</button>',
          '<button class="btn red" onclick="document.getElementById(\'barcodeModal\').classList.remove(\'show\')">Cancel</button>',
        '</div>',
      '</div>'
    ].join('');
    document.body.appendChild(div);

    var ps = document.createElement('div');
    ps.id = 'barcodePrintScreen';
    ps.style.cssText = 'display:none;position:fixed;inset:0;background:#e0e0e0;z-index:550;overflow-y:auto;padding:12px';
    ps.innerHTML = [
      '<div class="toolbar" style="max-width:780px;margin:0 auto 10px;display:flex;gap:8px;justify-content:flex-end">',
        '<button class="print" style="padding:10px 16px;border:none;border-radius:8px;background:#2a5298;color:#fff;font-weight:bold" onclick="window.print()">🖨️ Print</button>',
        '<button style="padding:10px 16px;border:none;border-radius:8px;background:#eb3349;color:#fff;font-weight:bold" onclick="document.getElementById(\'barcodePrintScreen\').style.display=\'none\'">✕ Close</button>',
      '</div>',
      '<div id="barcodeSheet" style="background:#fff;max-width:780px;margin:0 auto;padding:12px;box-shadow:0 4px 20px rgba(0,0,0,.15)"></div>'
    ].join('');
    document.body.appendChild(ps);

    var st = document.createElement('style');
    st.textContent = [
      '@media print{',
        'body *{visibility:hidden!important}',
        '#barcodeSheet,#barcodeSheet *{visibility:visible!important}',
        '#barcodeSheet{position:absolute;left:0;top:0;box-shadow:none;margin:0;padding:0;max-width:100%!important}',
        '#barcodePrintScreen{display:block!important;padding:0!important;background:#fff!important}',
        '#barcodePrintScreen .toolbar{display:none!important}',
      '}',
      '.bc-label{border:1px dashed #bbb;padding:6px 4px;text-align:center;page-break-inside:avoid;border-radius:4px}',
      '.bc-label .bc-name{font-size:9px;font-weight:bold;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.bc-label svg{max-width:100%;height:42px}',
      '.bc-label .bc-code{font-size:9px;margin-top:2px;font-family:monospace}',
      '.bc-label .bc-price{font-size:10px;font-weight:bold;color:#1e3c72;margin-top:2px}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function openBarcodeModal() {
    ensureBarcodeModal();
    var sel = document.getElementById('bcProductSelect');
    sel.innerHTML = DB.products.map(function (p) {
      return '<option value="' + p.id + '">' + p.name + ' (' + p.code + ')</option>';
    }).join('');
    var cats = [];
    DB.products.forEach(function (p) {
      if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
    });
    var catSel = document.getElementById('bcCat');
    catSel.innerHTML = '<option value="">-- All / By Category --</option>' + cats.map(function (c) {
      return '<option value="' + c + '">' + c + '</option>';
    }).join('');
    catSel.onchange = function () {
      if (!catSel.value) { sel.selectedIndex = -1; return; }
      for (var i = 0; i < sel.options.length; i++) sel.options[i].selected = false;
      DB.products.filter(function (p) { return p.category === catSel.value; }).forEach(function (p) {
        for (var j = 0; j < sel.options.length; j++) {
          if (sel.options[j].value === p.id) sel.options[j].selected = true;
        }
      });
    };
    document.getElementById('barcodeModal').classList.add('show');
  }

  function preselectSingle(pid) {
    var sel = document.getElementById('bcProductSelect');
    if (!sel) return;
    for (var i = 0; i < sel.options.length; i++) {
      sel.options[i].selected = (sel.options[i].value === pid);
    }
  }

  window.generateBarcodeSheet = function () {
    var sel = document.getElementById('bcProductSelect');
    var ids = [];
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].selected) ids.push(sel.options[i].value);
    }
    if (!ids.length) { alert('Kam az kam ek product select karein'); return; }
    var copies = Math.max(1, parseInt(document.getElementById('bcCopies').value) || 1);
    var cols = parseInt(document.getElementById('bcCols').value) || 3;
    var sheet = document.getElementById('barcodeSheet');
    sheet.innerHTML = '<div style="text-align:center;padding:20px;color:#666">Generating barcodes...</div>';
    document.getElementById('barcodePrintScreen').style.display = 'block';

    loadJsBarcode(function () {
      var html = '<div style="display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:8px">';
      ids.forEach(function (pid) {
        var p = DB.products.find(function (x) { return x.id === pid; });
        if (!p) return;
        for (var k = 0; k < copies; k++) {
          html += '<div class="bc-label">' +
            '<div class="bc-name">' + p.name + '</div>' +
            '<svg class="bc-svg" data-code="' + p.code + '"></svg>' +
            '<div class="bc-code">' + p.code + '</div>' +
            '<div class="bc-price">' + fmt(p.salePrice) + '</div>' +
            '</div>';
        }
      });
      html += '</div>';
      sheet.innerHTML = html;
      var svgs = sheet.querySelectorAll('svg.bc-svg');
      svgs.forEach(function (svg) {
        try {
          JsBarcode(svg, svg.dataset.code, {
            format: 'CODE128',
            width: 1.6,
            height: 42,
            displayValue: false,
            margin: 0
          });
        } catch (e) { console.log('barcode err', e); }
      });
      document.getElementById('barcodeModal').classList.remove('show');
    });
  };

  // ===== Inject All Buttons =====
  function injectUI() {
    // 1. Products tab: Print Barcode + Photo View
    var prodCard = document.querySelector('#products .card:last-child h2');
    if (prodCard && !document.getElementById('btnOpenBarcode')) {
      var b = document.createElement('button');
      b.id = 'btnOpenBarcode';
      b.className = 'btn invoice small';
      b.style.background = '#d81b60';
      b.textContent = '🏷️ Print Barcode';
      b.onclick = openBarcodeModal;
      prodCard.insertBefore(b, prodCard.firstChild);
    }
    if (!document.getElementById('btnPhotoProducts')) {
      var rateBtn = document.querySelector('button[onclick="showRateList()"]');
      if (rateBtn) {
        var b3 = document.createElement('button');
        b3.id = 'btnPhotoProducts';
        b3.className = 'btn invoice small';
        b3.style.background = '#00838f';
        b3.style.color = '#fff';
        b3.style.marginRight = '4px';
        b3.textContent = '🖼️ Photo View';
        b3.onclick = function () { openPhotoPicker('products'); };
        rateBtn.parentNode.insertBefore(b3, rateBtn);
      }
    }
    // 2. Product rows: 🏷️ button
    var rows = document.querySelectorAll('#productsList .item-line');
    rows.forEach(function (row) {
      if (row.querySelector('.btn-barcode')) return;
      var btns = row.querySelector('.btns');
      if (!btns) return;
      var editBtn = btns.querySelector('button');
      if (!editBtn) return;
      var oc = editBtn.getAttribute('onclick') || '';
      var m = oc.match(/'([^']+)'/);
      if (!m) return;
      var pid = m[1];
      var bb = document.createElement('button');
      bb.className = 'btn small btn-barcode';
      bb.style.background = '#d81b60';
      bb.textContent = '🏷️';
      bb.onclick = function () { openBarcodeModal(); setTimeout(function () { preselectSingle(pid); }, 50); };
      btns.insertBefore(bb, btns.firstChild);
    });

    // 3. Purchase tab: 🖼️ button next to camera
    if (!document.getElementById('btnPhotoPur')) {
      var btnPur = document.querySelector('button.scan[onclick*="purProduct"]');
      if (btnPur) {
        var bp = document.createElement('button');
        bp.id = 'btnPhotoPur';
        bp.className = 'btn photo-pick';
        bp.textContent = '🖼️';
        bp.onclick = function () { openPhotoPicker('pur'); };
        btnPur.parentNode.insertBefore(bp, btnPur.nextSibling);
      }
    }
    // 4. Sale tab: 🖼️ button next to camera
    if (!document.getElementById('btnPhotoSale')) {
      var btnSale = document.querySelector('button.scan[onclick*="saleProduct"]');
      if (btnSale) {
        var bs = document.createElement('button');
        bs.id = 'btnPhotoSale';
        bs.className = 'btn photo-pick';
        bs.textContent = '🖼️';
        bs.onclick = function () { openPhotoPicker('sale'); };
        btnSale.parentNode.insertBefore(bs, btnSale.nextSibling);
      }
    }
    setBadge();
  }

  // Also enhance search picker items with thumbnails if filterPicker exists
  if (typeof window.filterPicker === 'function') {
    var origFilterPicker = window.filterPicker;
    window.filterPicker = function (mode) {
      origFilterPicker(mode);
      try {
        var listEl = document.getElementById(mode + 'PickerList');
        if (!listEl) return;
        var items = listEl.querySelectorAll('.picker-item');
        items.forEach(function (item) {
          if (item.dataset.enh) return;
          var oc = item.getAttribute('onclick') || '';
          var m = oc.match(/'([^']+)'\s*\)\s*$/);
          if (!m) return;
          var pid = m[1];
          var p = DB.products.find(function (x) { return x.id === pid; });
          if (!p) return;
          var old = item.inner
