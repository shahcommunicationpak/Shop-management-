(function(){
  // ===== Auto-update Version Badge (v14) =====
  function updateBadge(){
    const b=document.querySelector('header h1 span');
    if(b){b.textContent='v14 🖼️';b.style.background='#38ef7d';b.style.color='#000';}
  }
  updateBadge();
  setTimeout(updateBadge,500);
  setTimeout(updateBadge,1500);

  // ===== CSS =====
  const css = `
    .picker-item{display:flex;align-items:center;gap:10px}
    .picker-text{flex:1;min-width:0}
    .picker-thumb{width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #ddd;flex:0 0 auto;background:#f0f2f5}
    .picker-thumb-ph{display:flex;align-items:center;justify-content:center;font-size:1.3rem;color:#aaa}
    .row-with-scan .btn-photo-pick{background:#00838f;color:#fff}
    #photoPickerModal .pp-content{background:#fff;border-radius:12px;width:100%;max-width:600px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.3)}
    #photoPickerModal .pp-head{padding:12px 14px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center}
    #photoPickerModal .pp-head h3{color:#1e3c72;font-size:1rem;margin:0}
    #photoPickerModal .pp-close{background:#eb3349;color:#fff;border:none;padding:6px 12px;border-radius:8px;font-weight:bold;cursor:pointer;font-size:.8rem}
    #photoPickerModal .pp-filters{padding:10px 14px;background:#f5f8ff;display:flex;gap:8px;flex-direction:column}
    #photoPickerModal .pp-filters input,#photoPickerModal .pp-filters select{margin:0;padding:8px;font-size:.85rem}
    #photoPickerModal .pp-grid-wrap{overflow-y:auto;padding:12px;flex:1;-webkit-overflow-scrolling:touch}
    #photoPickerModal .pp-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
    @media(min-width:500px){#photoPickerModal .pp-grid{grid-template-columns:repeat(3,1fr)}}
    #photoPickerModal .pp-card{border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;cursor:pointer;background:#fff;display:flex;flex-direction:column;transition:transform .1s}
    #photoPickerModal .pp-card:active{transform:scale(.98);border-color:#2a5298}
    #photoPickerModal .pp-img-wrap{position:relative;width:100%;height:110px;background:#f0f2f5;display:flex;align-items:center;justify-content:center;overflow:hidden}
    #photoPickerModal .pp-img-wrap img{width:100%;height:100%;object-fit:cover;display:block}
    #photoPickerModal .pp-img-ph{font-size:2.2rem;color:#aaa}
    #photoPickerModal .pp-stock{position:absolute;top:4px;right:4px;padding:2px 6px;border-radius:8px;font-size:.65rem;font-weight:bold}
    #photoPickerModal .pp-stock.ok{background:#d4f5e4;color:#11998e}
    #photoPickerModal .pp-stock.low{background:#ffd6d6;color:#eb3349}
    #photoPickerModal .pp-eye{position:absolute;bottom:4px;right:4px;background:rgba(0,0,0,.65);color:#fff;border:none;border-radius:50%;width:26px;height:26px;font-size:.8rem;cursor:pointer;display:flex;align-items:center;justify-content:center}
    #photoPickerModal .pp-info{padding:8px}
    #photoPickerModal .pp-name{font-weight:bold;font-size:.8rem;line-height:1.2;margin-bottom:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    #photoPickerModal .pp-code{font-size:.68rem;color:#666;margin-bottom:3px}
    #photoPickerModal .pp-price{font-weight:bold;color:#11998e;font-size:.82rem}
    #photoPickerModal .pp-meta{font-size:.66rem;color:#666;margin-top:2px}
    #photoPickerModal .pp-empty{grid-column:1/-1;text-align:center;padding:30px;color:#999;font-size:.85rem}
  `;
  const styleEl=document.createElement('style');
  styleEl.textContent=css;
  document.head.appendChild(styleEl);

  // ===== Enhance search picker with thumbnails =====
  const origFilterPicker = window.filterPicker;
  if(typeof origFilterPicker === 'function'){
    window.filterPicker = function(mode){
      origFilterPicker(mode);
      try{
        const listEl=document.getElementById(mode+'PickerList');
        if(!listEl)return;
        listEl.querySelectorAll('.picker-item').forEach(item=>{
          if(item.dataset.enh)return;
          const oc=item.getAttribute('onclick')||'';
          const m=oc.match(/'([^']+)'\s*\)\s*$/);
          if(!m)return;
          const pid=m[1];
          const p=DB.products.find(x=>x.id===pid);
          if(!p)return;
          const old=item.innerHTML;
          const thumb=p.photo?`<img class="picker-thumb" src="${p.photo}">`:`<div class="picker-thumb picker-thumb-ph">📦</div>`;
          item.innerHTML=thumb+`<div class="picker-text">${old}</div>`;
          item.dataset.enh='1';
        });
      }catch(e){}
    };
  }

  // ===== Buttons injection =====
  function injectButtons(){
    if(!document.getElementById('btnPhotoPur')){
      const btnPur=document.querySelector('button.scan[onclick*="purProduct"]');
      if(btnPur){
        const b=document.createElement('button');
        b.id='btnPhotoPur';
        b.className='btn photo-pick';
        b.title='Select by Photo';
        b.textContent='🖼️';
        b.onclick=()=>openPhotoPicker('pur');
        btnPur.parentNode.insertBefore(b, btnPur.nextSibling);
      }
    }
    if(!document.getElementById('btnPhotoSale')){
      const btnSale=document.querySelector('button.scan[onclick*="saleProduct"]');
      if(btnSale){
        const b=document.createElement('button');
        b.id='btnPhotoSale';
        b.className='btn photo-pick';
        b.title='Select by Photo';
        b.textContent='🖼️';
        b.onclick=()=>openPhotoPicker('sale');
        btnSale.parentNode.insertBefore(b, btnSale.nextSibling);
      }
    }
    if(!document.getElementById('btnPhotoProducts')){
      const rateBtn=document.querySelector('button[onclick="showRateList()"]');
      if(rateBtn){
        const b=document.createElement('button');
        b.id='btnPhotoProducts';
        b.className='btn invoice small';
        b.style.background='#00838f';
        b.style.color='#fff';
        b.style.marginRight='4px';
        b.textContent='🖼️ Photo View';
        b.onclick=()=>openPhotoPicker('products');
        rateBtn.parentNode.insertBefore(b, rateBtn);
      }
    }
  }

  // ===== Modal =====
  let currentMode='sale';
  function ensureModal(){
    if(document.getElementById('photoPickerModal'))return;
    const div=document.createElement('div');
    div.id='photoPickerModal';
    div.className='modal';
    div.innerHTML=`
      <div class="pp-content">
        <div class="pp-head">
          <h3 id="ppTitle">🖼️ Select Product by Photo</h3>
          <button class="pp-close" onclick="closePhotoPicker()">✕</button>
        </div>
        <div class="pp-filters">
          <input id="ppSearch" placeholder="🔍 Search name / code..." autocomplete="off" oninput="renderPhotoGrid()">
          <select id="ppCategory" onchange="renderPhotoGrid()"><option value="">All Categories</option></select>
        </div>
        <div class="pp-grid-wrap">
          <div class="pp-grid" id="ppGrid"></div>
        </div>
      </div>`;
    div.addEventListener('click',e=>{ if(e.target===div) closePhotoPicker(); });
    document.body.appendChild(div);
  }

  window.openPhotoPicker=function(mode){
    currentMode=mode;
    ensureModal();
    const titles={pur:'🖼️ Select Product — Purchase',sale:'🖼️ Select Product — Sale',products:'🖼️ Products Photo View'};
    document.getElementById('ppTitle').textContent=titles[mode]||titles.sale;
    document.getElementById('ppSearch').value='';
    const cats=[...new Set(DB.products.map(p=>p.category).filter(c=>c))];
    const catSel=document.getElementById('ppCategory');
    catSel.innerHTML='<option value="">All Categories</option>'+cats.map(c=>`<option value="${c}">${c}</option>`).join('');
    renderPhotoGrid();
    document.getElementById('photoPickerModal').classList.add('show');
  };

  window.closePhotoPicker=function(){
    const m=document.getElementById('photoPickerModal');
    if(m)m.classList.remove('show');
  };

  window.renderPhotoGrid=function(){
    const q=(document.getElementById('ppSearch').value||'').toLowerCase().trim();
    const cat=document.getElementById('ppCategory').value;
    const grid=document.getElementById('ppGrid');
    let list=DB.products.filter(p=>{
      if(cat && p.category!==cat)return false;
      if(!q)return true;
      return p.name.toLowerCase().includes(q)||(p.code||'').toLowerCase().includes(q)||(p.category||'').toLowerCase().includes(q);
    });
    list=[...list].sort((a,b)=>(b.photo?1:0)-(a.photo?1:0));
    if(!list.length){
      grid.innerHTML='<div class="pp-empty">No products found</div>';
      return;
    }
    grid.innerHTML=list.map(p=>{
      const low=p.stock<=p.threshold;
      const imgHtml=p.photo?`<img src="${p.photo}" alt="">`:`<div class="pp-img-ph">📦</div>`;
      const eyeHtml=p.photo?`<button class="pp-eye" onclick="event.stopPropagation();openLightbox('${p.id}')">👁️</button>`:'';
      return `<div class="pp-card" onclick="ppCardTap('${p.id}')">
        <div class="pp-img-wrap">
          ${imgHtml}
          <span class="pp-stock ${low?'low':'ok'}">${low?'LOW':'OK'} · ${p.stock}</span>
          ${eyeHtml}
        </div>
        <div class="pp-info">
          <div class="pp-name">${p.name}</div>
          <div class="pp-code">${p.code}${p.category?' · '+p.category:''}</div>
          <div class="pp-price">${fmt(p.salePrice)}</div>
          <div class="pp-meta">Buy: ${fmt(p.purchasePrice)}</div>
        </div>
      </div>`;
    }).join('');
  };

  window.ppCardTap=function(id){
    const p=DB.products.find(x=>x.id===id);
    if(!p)return;
    if(currentMode==='pur'){
      selectPicker('pur',id);
      closePhotoPicker();
      toast('Selected: '+p.name);
    } else if(currentMode==='sale'){
      selectPicker('sale',id);
      closePhotoPicker();
      toast('Selected: '+p.name);
    } else {
      closePhotoPicker();
      if(typeof openProductEdit==='function')openProductEdit(id);
    }
  };

  // ===== Observer & triggers =====
  const obs=new MutationObserver(()=>injectButtons());
  obs.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',injectButtons);
  document.querySelectorAll('nav button').forEach(btn=>btn.addEventListener('click',()=>setTimeout(injectButtons,100)));
  setTimeout(injectButtons,500);
  setTimeout(injectButtons,1500);
  setTimeout(injectButtons,3000);
})();
