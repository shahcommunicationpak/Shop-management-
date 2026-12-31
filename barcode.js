(function(){
  function loadJsBarcode(cb){
    if(window.JsBarcode){cb();return;}
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js';
    s.onload=cb;
    s.onerror=function(){alert('Barcode library load nahi hui. Internet ON karke page ek baar reload karein.');};
    document.head.appendChild(s);
  }

  function injectUI(){
    const prodCard = document.querySelector('#products .card:last-child h2');
    if(prodCard && !document.getElementById('btnOpenBarcode')) {
      const b = document.createElement('button');
      b.id='btnOpenBarcode';
      b.className='btn invoice small';
      b.style.background='#d81b60';
      b.textContent='🏷️ Print Barcode';
      b.onclick = openBarcodeModal;
      prodCard.insertBefore(b, prodCard.firstChild);
    }
    // Add 🏷️ button on every product row
    document.querySelectorAll('#productsList .item-line').forEach(row=>{
      if(row.querySelector('.btn-barcode'))return;
      const btns=row.querySelector('.btns');
      if(!btns)return;
      const editBtn=btns.querySelector('button');
      if(!editBtn)return;
      const idMatch=editBtn.getAttribute('onclick').match(/'([^']+)'/);
      if(!idMatch)return;
      const pid=idMatch[1];
      const bb=document.createElement('button');
      bb.className='btn small btn-barcode';
      bb.style.background='#d81b60';
      bb.textContent='🏷️';
      bb.onclick=()=>{ openBarcodeModal(); setTimeout(()=>preselectSingle(pid),50); };
      btns.insertBefore(bb, btns.firstChild);
    });
  }

  function ensureModal(){
    if(document.getElementById('barcodeModal'))return;
    const div=document.createElement('div');
    div.id='barcodeModal';
    div.className='modal';
    div.innerHTML=`
      <div class="modal-content" style="max-width:520px">
        <h3>🏷️ Print Barcode Labels</h3>
        <label style="font-size:.78rem">Product select karein (ek ya zyada)</label>
        <select id="bcProductSelect" multiple size="4" style="height:auto"></select>
        <div class="row">
          <input id="bcCopies" type="number" value="1" min="1" placeholder="Copies per product">
          <select id="bcCols">
            <option value="2">2 Labels / Row</option>
            <option value="3" selected>3 Labels / Row</option>
            <option value="4">4 Labels / Row</option>
          </select>
        </div>
        <label style="font-size:.75rem;margin-top:4px;display:block">Ya Category se sab select karein:</label>
        <select id="bcCat"><option value="">-- All / By Category --</option></select>
        <div class="btn-row">
          <button class="btn green" onclick="generateBarcodeSheet()">👁️ Preview Sheet</button>
          <button class="btn red" onclick="document.getElementById('barcodeModal').classList.remove('show')">Cancel</button>
        </div>
      </div>`;
    document.body.appendChild(div);

    // Barcode sheet print screen
    const ps=document.createElement('div');
    ps.id='barcodePrintScreen';
    ps.style.cssText='display:none;position:fixed;inset:0;background:#e0e0e0;z-index:550;overflow-y:auto;padding:12px';
    ps.innerHTML=`
      <div class="toolbar" style="max-width:780px;margin:0 auto 10px;display:flex;gap:8px;justify-content:flex-end">
        <button class="print" style="padding:10px 16px;border:none;border-radius:8px;background:#2a5298;color:#fff;font-weight:bold" onclick="window.print()">🖨️ Print</button>
        <button id="bcDirectPdf" style="padding:10px 16px;border:none;border-radius:8px;background:#00695c;color:#fff;font-weight:bold;display:none">⬇️ Save PDF</button>
        <button style="padding:10px 16px;border:none;border-radius:8px;background:#eb3349;color:#fff;font-weight:bold" onclick="document.getElementById('barcodePrintScreen').style.display='none'">✕ Close</button>
      </div>
      <div id="barcodeSheet" style="background:#fff;max-width:780px;margin:0 auto;padding:12px;box-shadow:0 4px 20px rgba(0,0,0,.15)"></div>`;
    document.body.appendChild(ps);

    // Print CSS for barcode sheet
    const st=document.createElement('style');
    st.textContent=`
      @media print{
        body *{visibility:hidden!important}
        #barcodeSheet,#barcodeSheet *{visibility:visible!important}
        #barcodeSheet{position:absolute;left:0;top:0;box-shadow:none;margin:0;padding:0;max-width:100%!important}
        #barcodePrintScreen{display:block!important;padding:0!important;background:#fff!important}
        #barcodePrintScreen .toolbar{display:none!important}
      }
      .bc-label{border:1px dashed #bbb;padding:6px 4px;text-align:center;page-break-inside:avoid;border-radius:4px}
      .bc-label .bc-name{font-size:9px;font-weight:bold;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .bc-label svg{max-width:100%;height:42px}
      .bc-label .bc-code{font-size:9px;margin-top:2px;font-family:monospace}
      .bc-label .bc-price{font-size:10px;font-weight:bold;color:#1e3c72;margin-top:2px}
    `;
    document.head.appendChild(st);
  }

  function openBarcodeModal(){
    ensureModal();
    const sel=document.getElementById('bcProductSelect');
    sel.innerHTML=DB.products.map(p=>`<option value="${p.id}">${p.name} (${p.code})</option>`).join('');
    const cats=[...new Set(DB.products.map(p=>p.category).filter(c=>c))];
    const catSel=document.getElementById('bcCat');
    catSel.innerHTML='<option value="">-- All / By Category --</option>'+cats.map(c=>`<option value="${c}">${c}</option>`).join('');
    catSel.onchange=()=>{
      if(!catSel.value){sel.selectedIndex=-1;return}
      [...sel.options].forEach(o=>{o.selected=false});
      DB.products.filter(p=>p.category===catSel.value).forEach(p=>{
        [...sel.options].forEach(o=>{if(o.value===p.id)o.selected=true});
      });
    };
    document.getElementById('barcodeModal').classList.add('show');
  }

  function preselectSingle(pid){
    const sel=document.getElementById('bcProductSelect');
    if(!sel)return;
    [...sel.options].forEach(o=>o.selected=(o.value===pid));
  }

  window.generateBarcodeSheet=function(){
    const sel=document.getElementById('bcProductSelect');
    const ids=[...sel.selectedOptions].map(o=>o.value);
    if(!ids.length){alert('Kam az kam ek product select karein');return}
    const copies=Math.max(1,parseInt(document.getElementById('bcCopies').value)||1);
    const cols=parseInt(document.getElementById('bcCols').value)||3;
    const sheet=document.getElementById('barcodeSheet');
    sheet.innerHTML='<div style="text-align:center;padding:20px;color:#666">Generating barcodes...</div>';
    document.getElementById('barcodePrintScreen').style.display='block';

    loadJsBarcode(function(){
      let html=`<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px">`;
      ids.forEach(pid=>{
        const p=DB.products.find(x=>x.id===pid);
        if(!p)return;
        for(let i=0;i<copies;i++){
          html+=`<div class="bc-label">
            <div class="bc-name">${p.name}</div>
            <svg class="bc-svg" data-code="${p.code}"></svg>
            <div class="bc-code">${p.code}</div>
            <div class="bc-price">${fmt(p.salePrice)}</div>
          </div>`;
        }
      });
      html+='</div>';
      sheet.innerHTML=html;
      sheet.querySelectorAll('svg.bc-svg').forEach(svg=>{
        try{
          JsBarcode(svg, svg.dataset.code, {
            format: 'CODE128',
            width: 1.6,
            height: 42,
            displayValue: false,
            margin: 0
          });
        }catch(e){console.log('barcode err',e)}
      });
      document.getElementById('barcodeModal').classList.remove('show');
    });
  };

  // Re-inject buttons whenever products tab re-renders
  const obs=new MutationObserver(()=>injectUI());
  obs.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',injectUI);
  setTimeout(injectUI,800);
})();
var ppScript=document.createElement('script');ppScript.src='./photo-picker.js?v=23';document.body.appendChild(ppScript);
