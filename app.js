// app.js - handles product storage, rendering, admin actions, and starfield background

/* ######## STARFIELD BACKGROUND ######## */
(function initSpace(){
  const canvas = document.getElementById('space');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, stars = [];

  function resize(){
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    initStars();
  }
  function rand(min,max){ return Math.random()*(max-min)+min }

  function initStars(){
    stars = [];
    const count = Math.round((w*h)/5000);
    for(let i=0;i<count;i++){
      stars.push({
        x: Math.random()*w,
        y: Math.random()*h,
        z: Math.random()*1,
        size: Math.random()*1.2+0.2,
        speed: Math.random()*0.05+0.02
      });
    }
  }

  function draw(){
    ctx.clearRect(0,0,w,h);
    // subtle nebula gradient
    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'rgba(25,7,48,0.35)');
    g.addColorStop(0.5,'rgba(10,6,20,0.35)');
    g.addColorStop(1,'rgba(1,3,10,0.6)');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);

    // stars
    for(const s of stars){
      s.x += (s.z*2 - 1) * s.speed * 60;
      s.y += (s.z*2 - 1) * s.speed * 20;
      s.z += 0.0005;
      if(s.x<0||s.x>w||s.y<0||s.y>h) {
        s.x = Math.random()*w; s.y = Math.random()*h; s.z = Math.random()*1;
      }
      const alpha = 0.6 + s.z*0.9;
      ctx.fillStyle = 'rgba(255,255,255,'+alpha+')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size + s.z*1.8, 0, Math.PI*2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  addEventListener('resize', resize);
  resize();
  draw();
})();

/* ######## PRODUCTS: localStorage CRUD ######## */
const STORAGE_KEY = "privateplug_products_v1";

function getProducts(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return [];
    return JSON.parse(raw);
  }catch(e){ console.error(e); return []; }
}
function saveProducts(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

function renderProducts(){
  const container = document.getElementById('products');
  if(!container) return;
  const products = getProducts();
  if(products.length === 0){
    container.innerHTML = `<div class="card">No products yet. Open <a href="admin.html" class="btn subtle">Admin</a> to add your first item.</div>`;
    return;
  }
  container.innerHTML = products.map((p,idx)=>`
    <article class="card product-item" data-index="${idx}">
      <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='https://via.placeholder.com/500x400?text=No+Image'">
      <h3>${escapeHtml(p.name)}</h3>
      <div class="small">${escapeHtml(p.description||'')}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">
        <div class="price">$${Number(p.price).toFixed(2)}</div>
        <div>
          <a class="btn" href="${p.link || '#'}" target="_blank" rel="noopener">Buy</a>
        </div>
      </div>
    </article>
  `).join('');
}

/* Admin behaviors */
(function adminActions(){
  const form = document.getElementById('productForm');
  if(!form) return;

  const nameIn = document.getElementById('pName');
  const priceIn = document.getElementById('pPrice');
  const imageIn = document.getElementById('pImage');
  const descIn = document.getElementById('pDesc');
  const linkIn = document.getElementById('pLink');
  const listEl = document.getElementById('prodList');

  function refreshList(){
    const products = getProducts();
    if(products.length === 0){
      listEl.innerHTML = `<div class="card small">No products saved.</div>`;
      return;
    }
    listEl.innerHTML = products.map((p,idx)=>`
      <div class="card product-row" data-idx="${idx}">
        <img src="${p.image}" onerror="this.src='https://via.placeholder.com/120x120?text=No+Image'">
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:start">
            <div>
              <div><strong>${escapeHtml(p.name)}</strong></div>
              <div class="small">$${Number(p.price).toFixed(2)}</div>
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn edit" data-idx="${idx}">Edit</button>
              <button class="btn subtle del" data-idx="${idx}">Delete</button>
            </div>
          </div>
          <div class="small" style="margin-top:6px">${escapeHtml(p.description||'')}</div>
        </div>
      </div>
    `).join('');
    // attach listeners
    Array.from(listEl.querySelectorAll('.edit')).forEach(btn=>{
      btn.addEventListener('click', e=>{
        const idx = Number(e.currentTarget.dataset.idx);
        const p = getProducts()[idx];
        nameIn.value = p.name;
        priceIn.value = p.price;
        imageIn.value = p.image;
        descIn.value = p.description || '';
        linkIn.value = p.link || '';
        // remove the item we're editing (we'll re-add on submit)
        const arr = getProducts();
        arr.splice(idx,1);
        saveProducts(arr);
        refreshList();
        renderProducts();
      });
    });
    Array.from(listEl.querySelectorAll('.del')).forEach(btn=>{
      btn.addEventListener('click', e=>{
        if(!confirm('Delete this product?')) return;
        const idx = Number(e.currentTarget.dataset.idx);
        const arr = getProducts();
        arr.splice(idx,1);
        saveProducts(arr);
        refreshList();
        renderProducts();
      });
    });
  }

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const name = nameIn.value.trim();
    const price = parseFloat(priceIn.value) || 0;
    const image = imageIn.value.trim();
    const desc = descIn.value.trim();
    const link = linkIn.value.trim();

    if(!name || !image){ alert('Please provide a name and image URL.'); return; }

    const arr = getProducts();
    arr.unshift({name,price,image,description:desc,link});
    saveProducts(arr);
    form.reset();
    refreshList();
    renderProducts();
  });

  document.getElementById('clearAll').addEventListener('click', ()=>{
    if(!confirm('Remove ALL products from this store? This will clear them from your browser.')) return;
    localStorage.removeItem(STORAGE_KEY);
    refreshList();
    renderProducts();
  });

  refreshList();
})();

/* Export / Import from index */
(function importExport(){
  const imp = document.getElementById('importBtn');
  const exp = document.getElementById('exportBtn');
  if(exp){
    exp.addEventListener('click', ()=>{
      const data = getProducts();
      const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'privateplug_products.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }
  if(imp){
    imp.addEventListener('click', ()=>{
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json';
      input.onchange = ()=>{
        const f = input.files[0];
        if(!f) return;
        const reader = new FileReader();
        reader.onload = ()=>{
          try{
            const parsed = JSON.parse(reader.result);
            if(!Array.isArray(parsed)) throw new Error('JSON must be an array of products');
            saveProducts(parsed);
            alert('Imported '+parsed.length+' products. Refreshing store view.');
            renderProducts();
            location.reload();
          }catch(err){
            alert('Import failed: '+err.message);
          }
        };
        reader.readAsText(f);
      };
      input.click();
    });
  }
})();

/* Utility */
function escapeHtml(s){
  if(!s) return '';
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

/* Render on page load */
document.addEventListener('DOMContentLoaded', ()=>renderProducts());
