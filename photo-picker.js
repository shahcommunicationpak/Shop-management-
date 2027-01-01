(function(){
  var st=document.createElement('style');
  st.textContent='.btn-pp{background:#00838f!important;color:#fff!important}#ppM{display:none;position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:999;align-items:center;justify-content:center;padding:10px}#ppM.on{display:flex}#ppB{background:#fff;border-radius:10px;width:100%;max-width:550px;max-height:90vh;display:flex;flex-direction:column}#ppH{padding:10px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center}#ppH h3{margin:0;font-size:1rem;color:#1e3c72}#ppG{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px;overflow-y:auto}.ppC{border:1px solid #ddd;border-radius:8px;overflow:hidden;cursor:pointer;background:#fff}.ppI{height:90px;background:#f0f2f5;display:flex;align-items:center;justify-content:center;font-size:1.5rem}.ppI img{width:100%;height:100%;object-fit:cover}.ppT{padding:6px;font-size:11px;font-weight:bold}.ppP{padding:0 6px 6px;font-size:12px;color:#11998e;font-weight:bold}';
  document.head.appendChild(st);

  window.ppMode='sale';
  window.ppOpen=function(m){
    window.ppMode=m;
    var mod=document.getElementById('ppM');
    if(!mod){
      mod=document.createElement('div'); mod.id='ppM';
      var box=document.createElement('div'); box.id='ppB';
      var hd=document.createElement('div'); hd.id='ppH';
      var t=document.createElement('h3'); t.id='ppT'; t.textContent='Select Product';
      var x=document.createElement('button'); x.textContent='X'; x.style.cssText='background:#eb3349;color:#fff;border:none;padding:5px 10px;border-radius:6px'; x.onclick=function(){mod.classList.remove('on')};
      hd.appendChild(t); hd.appendChild(x);
      var fl=document.createElement('div'); fl.style.padding='8px';
      var sr=document.createElement('input'); sr.id='ppS'; sr.placeholder='Search...'; sr.style.marginBottom='6px'; sr.oninput=window.ppRender;
      var ct=document.createElement('select'); ct.id='ppC'; ct.style.width='100%'; ct.onchange=window.ppRender;
      fl.appendChild(sr); fl.appendChild(ct);
      var gr=document.createElement('div'); gr.id='ppG';
      box.appendChild(hd); box.appendChild(fl); box.appendChild(gr);
      mod.appendChild(box);
      mod.onclick=function(e){if(e.target===mod)mod.classList.remove('on')};
      document.body.appendChild(mod);
    }
    document.getElementById('ppT').textContent= m==='pur'?'Photo Select - Purchase':(m==='products'?'Products Photo View':'Photo Select - Sale');
    document.getElementById('ppS').value='';
    var ct=document.getElementById('ppC'); ct.innerHTML='<option value="">All Categories</option>';
    var cats=[];
    DB.products.forEach(function(p){if(p.category&&cats.indexOf(p.category)<0)cats.push(p.category)});
    cats.forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=c;ct.appendChild(o)});
    window.ppRender();
    mod.classList.add('on');
  };

  window.ppRender=function(){
    var q=(document.getElementById('ppS').value||'').toLowerCase();
    var cat=document.getElementById('ppC').value;
    var gr=document.getElementById('ppG'); gr.innerHTML='';
    var list=DB.products.filter(function(p){
      if(cat&&p.category!==cat)return false;
      if(!q)return true;
      return (p.name||'').toLowerCase().indexOf(q)>-1||(p.code||'').toLowerCase().indexOf(q)>-1;
    });
    if(!list.length){gr.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:20px;color:#999">No products</div>';return;}
    list.forEach(function(p){
      var c=document.createElement('div'); c.className='ppC';
      var im=document.createElement('div'); im.className='ppI';
      if(p.photo){var i=document.createElement('img');i.src=p.photo;im.appendChild(i);}else{im.textContent='📦';}
      var nm=document.createElement('div'); nm.className='ppT'; nm.textContent=p.name+' ('+p.code+')';
      var pr=document.createElement('div'); pr.className='ppP'; pr.textContent='Rs '+p.salePrice+' | Stock:'+p.stock;
      c.appendChild(im); c.appendChild(nm); c.appendChild(pr);
      c.onclick=function(){
        if(window.ppMode==='pur')selectPicker('pur',p.id);
        else if(window.ppMode==='sale')selectPicker('sale',p.id);
        else if(typeof openProductEdit==='function')openProductEdit(p.id);
        document.getElementById('ppM').classList.remove('on');
        if(typeof toast==='function')toast('Selected: '+p.name);
      };
      gr.appendChild(c);
    });
  };

  function add(){
    var bp=document.querySelector('button.scan[onclick*="purProduct"]');
    if(bp&&!document.getElementById('bP1')){
      var x=document.createElement('button'); x.id='bP1'; x.className='btn btn-pp'; x.textContent='🖼️';
      x.onclick=function(){window.ppOpen('pur')};
      bp.parentNode.insertBefore(x,bp.nextSibling);
    }
    var bs=document.querySelector('button.scan[onclick*="saleProduct"]');
    if(bs&&!document.getElementById('bP2')){
      var y=document.createElement('button'); y.id='bP2'; y.className='btn btn-pp'; y.textContent='🖼️';
      y.onclick=function(){window.ppOpen('sale')};
      bs.parentNode.insertBefore(y,bs.nextSibling);
    }
    var rb=document.querySelector('button[onclick="showRateList()"]');
    if(rb&&!document.getElementById('bP3')){
      var z=document.createElement('button'); z.id='bP3'; z.className='btn invoice small btn-pp'; z.style.marginRight='4px'; z.textContent='🖼️ Photo View';
      z.onclick=function(){window.ppOpen('products')};
      rb.parentNode.insertBefore(z,rb);
    }
  }
  setInterval(add,800);
  setTimeout(add,300);
})();
