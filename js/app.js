// Shared app script for Neon Models demo
const sampleData = [
  {id:1,title:'Turbo Coupe',price:24,category:'Vehicles',pop:'high',img:'../as""https://www.google.com/imgres?q=turbo%20coupe&imgurl=https%3A%2F%2Fmedia.hagerty.com%2Fmedia%2Fwp-content%2Fuploads%2Fuscamediasite%2Fimages%2Fstory-images%2F2019%2F04%2F08%2Ftbird_1987_turbo_coupe_10220190405153616&imgrefurl=https%3A%2F%2Fwww.hagerty.com%2Fmedia%2Fcar-profiles%2Fthunderbird-turbo-coupe-is-a-treasure%2F&docid=-JuOi5PqHXb5jM&tbnid=Km4p9VD8Zzw1WM&vet=12ahUKEwjrhoy3roORAxU4yDgGHXKkJaUQM3oECCYQAA..i&w=1200&h=800&hcb=2&ved=2ahUKEwjrhoy3roORAxU4yDgGHXKkJaUQM3oECCYQAA""sets/images/model1.svg',desc:'A high-speed coupe model with glossy paint, perfect for city scenes.'},
  {id:2,title:'Cyber Jacket',price:8,category:'Clothing',pop:'medium',img:'../assets/images/model2.svg',desc:'Futuristic jacket with neon trims and customizable textures.'},
  {id:3,title:'Retro Palm Tree',price:5,category:'Environment',pop:'low',img:'../assets/images/model3.svg',desc:'Stylized palm tree, great for Miami-style scenes.'},
  {id:4,title:'Armored SUV',price:49,category:'Vehicles',pop:'high',img:'../assets/images/model4.svg',desc:'Heavy-duty SUV with mount points and LODs.'},
  {id:5,title:'Neon Billboard',price:12,category:'Props',pop:'medium',img:'../assets/images/model5.svg',desc:'Animated billboard with neon emissive textures.'},
  {id:6,title:'Hover Bike',price:34,category:'Vehicles',pop:'high',img:'../assets/images/model6.svg',desc:'Sleek hover bike with dynamic glow and rigging.'},
  {id:7,title:'Stereo Speaker',price:6,category:'Props',pop:'low',img:'../assets/images/model2.svg',desc:'Portable speaker with retro-future design.'},
  {id:8,title:'Luxury Sunglasses',price:4,category:'Clothing',pop:'medium',img:'../assets/images/model3.svg',desc:'Stylish sunglasses with reflective shaders.'}
];

/* Utility */
function qs(sel,root=document){return root.querySelector(sel)}
function qsa(sel,root=document){return Array.from(root.querySelectorAll(sel))}

/* Home */
function initHome(){
  const track = qs('#carouselTrack');
  const featured = sampleData.slice(0,6);
  // If a carousel exists on the page, populate it. If not, skip carousel logic.
  if(track){
    featured.forEach(m=>{
      const el = document.createElement('div'); el.className='carousel-card';
      el.innerHTML = `<img class="model-thumb" src="${m.img}" alt="${m.title}"><div style="padding:6px"><div class="card-title">${m.title}</div><div class="price">$${m.price}</div></div>`;
      el.addEventListener('click',()=>location.href = `model.html?id=${m.id}`)
      track.appendChild(el);
    })

    // simple auto-slide
    let idx=0; setInterval(()=>{
      idx=(idx+1)%featured.length; track.style.transform = `translateX(${ - (idx*202)}px)`
    },3600)
  }

  // featured row
  const featuredRow = qs('#featuredRow');
  featured.forEach(m=>{
    const c=document.createElement('div'); c.className='card'; c.style.minWidth='220px';
    c.innerHTML = `<img src="${m.img}"><div class="card-title">${m.title}</div><div class="card-meta"><div class="pill">${m.category}</div><div class="price">$${m.price}</div></div>`;
    c.addEventListener('click',()=>location.href=`model.html?id=${m.id}`)
    featuredRow.appendChild(c);
  })

  const s = qs('#searchMain'); if(s){s.addEventListener('input',(e)=>{
    const q=e.target.value.toLowerCase();
    featuredRow.childNodes.forEach(n=>{n.style.display = n.textContent.toLowerCase().includes(q)?'block':'none'})
  })}
}

/* Marketplace */
function initMarketplace(){
  const grid = qs('#marketGrid');
  const catSel = qs('#categoryFilter');
  const popSel = qs('#popFilter');
  const priceSel = qs('#priceFilter');
  const search = qs('#searchBar');
  const clearBtn = qs('#clearBtn');

  // populate categories
  const cats = ['All Categories', ...new Set(sampleData.map(s=>s.category))];
  cats.slice(1).forEach(c=>{const o=document.createElement('option'); o.value=c; o.textContent=c; catSel.appendChild(o)})

  function render(list){
    grid.innerHTML='';
    list.forEach(m=>{
      const el=document.createElement('div'); el.className='card';
      el.innerHTML = `<img src="${m.img}" alt="${m.title}"><div class="card-title">${m.title}</div><div class="card-meta"><div class="pill">${m.category}</div><div style="display:flex;gap:8px;align-items:center"><div class="price">$${m.price}</div><button class="btn" onclick="location.href='model.html?id=${m.id}'">View</button></div></div>`;
      grid.appendChild(el);
    })
  }

  function applyFilters(){
    let res = sampleData.slice();
    const cat = catSel.value; if(cat && cat!=='all' && cat!=='All Categories') res = res.filter(r=>r.category===cat);
    const pop = popSel.value; if(pop && pop!=='all') res = res.filter(r=>r.pop===pop);
    const price = priceSel.value; if(price && price!=='all'){
      const [min,max]=price.split('-').map(Number); res = res.filter(r=>r.price>=min && r.price<= (max||9999));
    }
    const q = search.value.trim().toLowerCase(); if(q) res = res.filter(r=>r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
    render(res);
  }

  // events
  [catSel,popSel,priceSel].forEach(el=>el.addEventListener('change',applyFilters));
  search.addEventListener('input',applyFilters);
  clearBtn.addEventListener('click',()=>{search.value='';catSel.value='all';popSel.value='all';priceSel.value='all';applyFilters()});

  render(sampleData);
}

/* Model page */
function initModel(){
  const params = new URLSearchParams(location.search); const id = Number(params.get('id'))||1;
  const model = sampleData.find(s=>s.id===id) || sampleData[0];
  const el = qs('#modelView');
  el.innerHTML = `
    <div class="model-preview"><img src="${model.img}" style="width:100%;border-radius:12px"></div>
    <div class="model-info">
      <h2 style="margin-top:0">${model.title}</h2>
      <div class="pill">${model.category}</div>
      <p style="margin-top:16px;color:#cfc6e6">${model.desc}</p>
      <h3 style="margin-top:18px">$${model.price}</h3>
      <div style="display:flex;gap:12px;margin-top:12px">
        <button class="btn btn-primary" onclick="alert('Mock purchase: $'+${model.price})">Purchase</button>
        <button class="btn" onclick="alert('Mock download started')">Download</button>
      </div>
    </div>
  `;

  // related
  const related = sampleData.filter(s=>s.category===model.category && s.id!==model.id).slice(0,5);
  const row = qs('#relatedRow'); row.innerHTML=''; related.forEach(r=>{
    const c=document.createElement('div'); c.className='card'; c.style.minWidth='180px'; c.innerHTML = `<img src="${r.img}"><div class="card-title">${r.title}</div><div class="price">$${r.price}</div>`; c.addEventListener('click',()=>location.href=`model.html?id=${r.id}`); row.appendChild(c);
  })
}

// Expose for inline calls
window.initHome = initHome; window.initMarketplace = initMarketplace; window.initModel = initModel;
