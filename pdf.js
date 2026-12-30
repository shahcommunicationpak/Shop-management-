(function(){
  function loadHtml2Pdf(cb){
    if(window.html2pdf){cb();return;}
    const s=document.createElement('script');
    s.src='https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    s.onload=cb;
    s.onerror=function(){alert('PDF library load nahi hui. Internet on karke page ek baar reload karein.');};
    document.head.appendChild(s);
  }
  function addBtn(){
    const tb=document.querySelector('#printScreen .toolbar');
    if(!tb||document.getElementById('directPdfBtn'))return;
    const btn=document.createElement('button');
    btn.id='directPdfBtn';
    btn.className='print';
    btn.textContent='⬇️ Save PDF Direct';
    btn.onclick=function(){
      const paper=document.getElementById('printPaper');
      if(!paper)return;
      const isRate=(paper.innerText||'').includes('RATE LIST');
      const date=new Date().toISOString().slice(0,10);
      const fname=(isRate?'RateList-':'Invoice-')+date+'.pdf';
      btn.disabled=true;btn.textContent='Generating...';
      loadHtml2Pdf(function(){
        window.html2pdf().set({
          margin:5,
          filename:fname,
          image:{type:'jpeg',quality:0.98},
          html2canvas:{scale:2,useCORS:true},
          jsPDF:{unit:'mm',format:'a4',orientation:'portrait'}
        }).from(paper).save().then(function(){
          btn.disabled=false;btn.textContent='⬇️ Save PDF Direct';
        }).catch(function(){
          btn.disabled=false;btn.textContent='⬇️ Save PDF Direct';
          alert('PDF save nahi hua. Internet on karke try karein.');
        });
      });
    };
    tb.insertBefore(btn,tb.firstChild);
  }
  const obs=new MutationObserver(addBtn);
  obs.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',addBtn);
  setTimeout(addBtn,800);
})();
