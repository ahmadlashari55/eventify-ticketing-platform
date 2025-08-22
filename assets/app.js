
// Eventify — Frontend-only Event & Ticketing demo
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const page=document.body.dataset.page||'';
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const load=(k,d=null)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}};
const uid=()=>Math.random().toString(36).slice(2,10);
const toastEl=$('#toast'); function toast(m){if(!toastEl)return; toastEl.textContent=m; toastEl.classList.add('show'); setTimeout(()=>toastEl.classList.remove('show'),1800);}
function setText(sel,txt){const el=$(sel); if(el) el.textContent=txt;}
setText('#year', new Date().getFullYear());

// theme + lang
(function(){ const t=load('ev_theme','light'); if(t==='dark') document.body.classList.add('dark');
  $('#themeToggle')?.addEventListener('click',()=>{ document.body.classList.toggle('dark'); save('ev_theme',document.body.classList.contains('dark')?'dark':'light'); });
  $('#langToggle')?.addEventListener('click',()=>{ const cur=load('ev_lang','en'); const n=cur==='en'?'ur':'en'; save('ev_lang',n); location.reload();});
})();

// i18n tiny (headline/subhead/search only demo)
(function(){ const lang=load('ev_lang','en'); if(lang==='ur'){ const t={'headline':'اپنے شہر کے ایونٹس دریافت کریں','subhead':'سیٹ سلیکشن کے ساتھ ای-ٹکٹس بک کریں۔ آرٹسٹ فالو کریں۔','search':'تلاش کریں'}; Object.entries(t).forEach(([k,v])=>{$(`[data-i18n="${k}"]`)?.replaceChildren(v);}); document.documentElement.dir='rtl'; document.body.style.fontFamily="'Noto Nastaliq Urdu', system-ui, Segoe UI, Roboto";}})();

// Seed events
function seed(){
  if(load('ev_events')) return;
  const today=new Date();
  const addDays=d=> new Date(today.getTime()+d*86400000).toISOString().slice(0,10);
  const events=[
    {id:uid(), title:'Coke Studio Live', artist:'Various', city:'Lahore', cat:'Music', date:addDays(10), price:2500, featured:true, seats:100, sold:15, poster:'', desc:'A night of fusion music.'},
    {id:uid(), title:'NAPA Theatre Play', artist:'NAPA', city:'Karachi', cat:'Theatre', date:addDays(5), price:1500, featured:false, seats:80, sold:30, poster:'', desc:'Classic drama performance.'},
    {id:uid(), title:'Tech Expo 2025', artist:'Tech PK', city:'Karachi', cat:'Expo', date:addDays(20), price:500, featured:true, seats:200, sold:50, poster:'', desc:'Startups, gadgets, and demos.'},
    {id:uid(), title:'Watercolor Workshop', artist:'ArtHouse', city:'Islamabad', cat:'Workshop', date:addDays(7), price:1200, featured:false, seats:40, sold:12, poster:'', desc:'Hands-on painting for beginners.'},
    {id:uid(), title:'City Marathon', artist:'Sports Org', city:'Lahore', cat:'Sports', date:addDays(30), price:800, featured:false, seats:300, sold:60, poster:'', desc:'5k and 10k runs.'},
  ];
  save('ev_events', events);
  save('ev_cart', []); save('ev_wish', []); save('ev_users', []); save('ev_bookings', []);
}
seed();

// Utility
function money(n){return 'PKR ' + (Number(n)||0).toLocaleString();}
function getEvent(id){ return (load('ev_events',[])||[]).find(e=>e.id===id); }
function pushBooking(b){ const arr=load('ev_bookings',[]); arr.push(b); save('ev_bookings',arr); }
function addToCart(item){ const cart=load('ev_cart',[]); cart.push(item); save('ev_cart',cart); updateCartCount(); toast('Added to cart'); }
function updateCartCount(){ const c=(load('ev_cart',[])||[]).length; setText('#cartCount', c); }

// Home
(function home(){ if(page!=='home') return; updateCartCount();
  const events = load('ev_events',[]);
  const featured = events.filter(e=>e.featured).slice(0,6);
  const trending = events.slice().sort((a,b)=> b.sold-a.sold).slice(0,6);
  const gridF=$('#featuredGrid'), gridT=$('#trendingGrid');
  function card(e){ const el=document.createElement('article'); el.className='card';
    el.innerHTML=`<h3>${e.title}</h3><p class="muted">${e.city} • ${e.cat} • ${e.date}</p><p>${e.desc}</p><p><strong>${money(e.price)}</strong></p>
    <div class="actions"><a class="btn primary" href="event.html?id=${e.id}">View</a><button class="btn" data-w="${e.id}">♡ Wishlist</button></div>`; return el; }
  featured.forEach(e=>gridF.appendChild(card(e))); trending.forEach(e=>gridT.appendChild(card(e)));
  document.body.addEventListener('click',e=>{ const b=e.target.closest('button[data-w]'); if(!b) return; const id=b.dataset.w; const w=load('ev_wish',[]); if(!w.includes(id)){ w.push(id); save('ev_wish',w); toast('Saved to wishlist'); }});
  // newsletter
  $('#newsForm')?.addEventListener('submit',e=>{e.preventDefault(); toast('Subscribed!'); e.target.reset();});
  // quick search
  $('#quickSearch')?.addEventListener('submit',e=>{e.preventDefault(); const city=$('#qs_city').value.trim(); const q=$('#qs_q').value.trim(); const d=$('#qs_date').value; const hash=new URLSearchParams({city,q,date:d}).toString(); location.href='events.html#'+hash; });
})();

// Explore
(function explore(){ if(page!=='events') return; updateCartCount(); setText('#year', new Date().getFullYear());
  const res=$('#results'), pager=$('#pager'); const all=load('ev_events',[]);
  function card(e){ const el=document.createElement('article'); el.className='card'; 
    el.innerHTML=`<h3>${e.title}</h3><p class="muted">${e.city} • ${e.cat} • ${e.date}</p><p>${e.desc}</p><p><strong>${money(e.price)}</strong></p>
    <div class="actions"><a class="btn primary" href="event.html?id=${e.id}">Details</a><button class="btn" data-w="${e.id}">♡</button></div>`; return el; }
  function collect(){ return { q:$('#f_q').value.trim().toLowerCase(), city:$('#f_city').value, cat:$('#f_cat').value, date:$('#f_date').value, min:+$('#f_min').value||0, max:+$('#f_max').value||Infinity, sort:$('#f_sort').value, featured:$('#f_featured').checked } }
  function match(e,f){ if(f.city && e.city!==f.city) return false; if(f.cat && e.cat!==f.cat) return false;
    if(f.date && e.date!==f.date) return false; if(e.price<f.min || e.price>f.max) return false;
    const T=(e.title+' '+(e.artist||'')).toLowerCase(); if(f.q && !T.includes(f.q)) return false; if(f.featured && !e.featured) return false; return true; }
  function sort(arr, by){ if(by==='priceAsc') return arr.sort((a,b)=>a.price-b.price); if(by==='priceDesc') return arr.sort((a,b)=>b.price-a.price);
    if(by==='date') return arr.sort((a,b)=> a.date.localeCompare(b.date)); if(by==='popular') return arr.sort((a,b)=> b.sold-a.sold); return arr; }
  function render(pageIdx=1){ const f=collect(); let arr=all.filter(e=>match(e,f)); arr=sort(arr,f.sort);
    const per=6, pages=Math.max(1, Math.ceil(arr.length/per)); pageIdx=Math.min(pageIdx,pages);
    pager.innerHTML=''; for(let i=1;i<=pages;i++){ const b=document.createElement('button'); b.className='btn'; b.textContent=i; if(i===pageIdx) b.classList.add('primary'); b.addEventListener('click',()=>render(i)); pager.appendChild(b); }
    res.innerHTML=''; arr.slice((pageIdx-1)*per, pageIdx*per).forEach(e=> res.appendChild(card(e)));
  }
  $('#runFilter').addEventListener('click',()=>render(1)); $('#resetFilter').addEventListener('click',()=>{ location.reload(); });
  // handle hash prefill
  if(location.hash){ const p=Object.fromEntries(new URLSearchParams(location.hash.slice(1))); if(p.city) $('#f_city').value=p.city; if(p.q) $('#f_q').value=p.q; if(p.date) $('#f_date').value=p.date; }
  render(1);
  document.body.addEventListener('click',e=>{ const b=e.target.closest('button[data-w]'); if(!b) return; const id=b.dataset.w; const w=load('ev_wish',[]); if(!w.includes(id)){ w.push(id); save('ev_wish',w); toast('Saved to wishlist'); }});
})();

// Event details
(function details(){ if(page!=='event') return; updateCartCount();
  const id=new URLSearchParams(location.search).get('id'); const ev=getEvent(id); const box=$('#eventCard');
  if(!ev){ box.innerHTML='<p class="muted">Event not found.</p>'; return; }
  box.innerHTML=`<h1>${ev.title}</h1><p class="muted">${ev.city} • ${ev.cat} • ${ev.date}</p><p>${ev.desc}</p><p><strong>${money(ev.price)}</strong></p>
  <div class="actions"><a class="btn primary" href="booking.html?id=${ev.id}">Book Tickets</a><button class="btn" id="wishBtn">♡ Wishlist</button></div>`;
  $('#wishBtn').addEventListener('click',()=>{const w=load('ev_wish',[]); if(!w.includes(ev.id)){ w.push(ev.id); save('ev_wish',w); toast('Saved to wishlist'); }});
  // similar
  const sim=(load('ev_events',[])||[]).filter(e=> e.cat===ev.cat && e.id!==ev.id).slice(0,3);
  const simBox=$('#similar'); sim.forEach(s=>{ const d=document.createElement('article'); d.className='card'; d.innerHTML=`<h3>${s.title}</h3><p class="muted">${s.city} • ${s.date}</p><a class="btn" href="event.html?id=${s.id}">Open</a>`; simBox.appendChild(d); });
})();

// Booking with seat grid
function genSeats(total){ const cols=10; const rows=Math.ceil(total/cols); const items=[]; for(let r=0;r<rows;r++){ for(let c=0;c<cols;c++){ const n=r*cols+c+1; if(n>total) break; items.push({n,taken:false}); } } return items; }
(function booking(){ if(page!=='booking') return; updateCartCount();
  const id=new URLSearchParams(location.search).get('id'); const ev=getEvent(id); if(!ev){ $('.container').innerHTML='<p class="muted">Event not found.</p>'; return;}
  setText('#bk_event', `${ev.title} — ${ev.city} • ${ev.date} • ${money(ev.price)}`);
  const catSel=$('#bk_cat'); const dateEl=$('#bk_date'); dateEl.value=ev.date;
  const cats=[{k:'VIP',p: ev.price*1.5 || 3000},{k:'Standard',p: ev.price || 1500},{k:'Student',p: Math.max(300, Math.round(ev.price*0.6))}];
  cats.forEach(c=>{ const o=document.createElement('option'); o.value=JSON.stringify(c); o.textContent=`${c.k} — ${money(c.p)}`; catSel.appendChild(o); });
  // seat grid
  let seats = load('ev_seats_'+id) || genSeats(ev.seats); save('ev_seats_'+id, seats);
  const grid=$('#seatGrid'); function render(){ grid.innerHTML=''; seats.forEach(s=>{ const b=document.createElement('button'); b.className='seat btn'; if(s.taken) b.classList.add('taken'); if(s.sel) b.classList.add('sel'); b.textContent=s.n; b.disabled=!!s.taken; b.addEventListener('click',()=>{ s.sel=!s.sel; render(); }); grid.appendChild(b); }); } render();
  function selectedSeats(){ return seats.filter(s=>s.sel).map(s=>s.n); }
  $('#addToCart').addEventListener('click',()=>{ const qty=+$('#bk_qty').value||1; const pick=selectedSeats().slice(0,qty); if(pick.length<qty){ toast('Select seats first'); return; } const cat=JSON.parse(catSel.value); addToCart({id:uid(), eventId:id, title:ev.title, date:dateEl.value, cat:cat.k, price:cat.p, seats:pick}); });
  $('#buyNow').addEventListener('click',()=>{ const qty=+$('#bk_qty').value||1; const pick=selectedSeats().slice(0,qty); if(pick.length<qty){ toast('Select seats first'); return; } const cat=JSON.parse(catSel.value); const orderId=uid(); const total=pick.length*cat.p; // mark seats taken
    seats=seats.map(s=> pick.includes(s.n)? {...s, taken:true, sel:false}: s); save('ev_seats_'+id, seats);
    const booking={id:orderId, eventId:id, title:ev.title, cat:cat.k, price:cat.p, seats:pick, total, date:dateEl.value, createdAt:Date.now()}; pushBooking(booking);
    location.href='ticket.html?id='+orderId;
  });
})();

// Cart & checkout
(function cart(){ if(page!=='cart') return; updateCartCount(); const box=$('#cartItems');
  function render(){ const cart=load('ev_cart',[]); if(!cart.length){ box.innerHTML='<p class="muted">Your cart is empty.</p>'; return; }
    box.innerHTML = cart.map((it,i)=> `<div class="panel"><strong>${it.title}</strong> — ${it.cat} × ${it.seats.length} • ${it.date}<br>${money(it.price)} each<br>Seats: ${it.seats.join(', ')}</div>`).join('');
  }
  render();
  $('#clearCart').addEventListener('click',()=>{ save('ev_cart',[]); render(); updateCartCount(); });
  $('#checkout').addEventListener('click',()=>{
    const cart=load('ev_cart',[]); if(!cart.length) return;
    const orders=[]; cart.forEach(it=>{ const orderId=uid(); const total=it.seats.length*it.price; orders.push({id:orderId, eventId:it.eventId, title:it.title, cat:it.cat, price:it.price, seats:it.seats, total, date:it.date, createdAt:Date.now()});
      // mark seats taken
      let seats=load('ev_seats_'+it.eventId); seats=seats.map(s=> it.seats.includes(s.n)? {...s, taken:true, sel:false}: s); save('ev_seats_'+it.eventId, seats);
    });
    const all=load('ev_bookings',[]); save('ev_bookings', all.concat(orders)); save('ev_cart',[]); updateCartCount();
    location.href='ticket.html?id='+orders[0].id;
  });
})();

// Simple QR SVG generator from string hash (placeholder)
function qrSVG(text){
  // create 21x21 grid and fill based on hash
  const size=21; let h=0; for(let i=0;i<text.length;i++){ h=(h*31 + text.charCodeAt(i))>>>0; }
  const cells=[]; for(let y=0;y<size;y++){ for(let x=0;x<size;x++){ h=(h*1103515245+12345)>>>0; if((h>>>28)&1) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`); } }
  return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">${cells.join('')}</svg>`;
}

// Ticket page
(function ticket(){ if(page!=='ticket') return; const id=new URLSearchParams(location.search).get('id'); const b=(load('ev_bookings',[])||[]).find(x=>x.id===id); const box=$('#ticket');
  if(!b){ box.innerHTML='<p class="muted">Ticket not found.</p>'; return; }
  const code= `EVT-${b.id}-${b.date}`;
  box.innerHTML = `<div class="row"><div style="flex:1"><h1>${b.title}</h1><p class="muted">${b.date} • ${b.cat}</p><p>Seats: ${b.seats.join(', ')}</p><p>Total: <strong>${money(b.total)}</strong></p><p>Ref: <code>${code}</code></p></div><div class="qr">${qrSVG(code)}</div></div>`;
  $('#printTicket').addEventListener('click',()=>window.print());
})();

// Profile
(function profile(){ if(page!=='profile') return; setText('#year', new Date().getFullYear());
  const bks=load('ev_bookings',[]); const box=$('#myBookings');
  if(!bks.length) box.innerHTML='<p class="muted">No bookings yet.</p>';
  else box.innerHTML = bks.slice().reverse().map(b=> `<div class="panel"><strong>${b.title}</strong> — ${b.date} • ${b.cat}<br>Seats: ${b.seats.join(', ')}<br>Total: ${money(b.total)} <div class="actions"><a class="btn" href="ticket.html?id=${b.id}">View Ticket</a></div></div>`).join('');
  const wish=load('ev_wish',[]); const evs=load('ev_events',[]); const wBox=$('#myWish');
  wBox.innerHTML = wish.map(id=>{ const e=evs.find(x=>x.id===id); if(!e) return ''; return `<div class="panel"><strong>${e.title}</strong> — ${e.city} • ${e.date}<div class="actions"><a class="btn" href="event.html?id=${e.id}">Open</a></div></div>` }).join('') || '<p class="muted">No items.</p>';
})();

// Organizer dashboard
(function org(){ if(page!=='organizer') return; setText('#year', new Date().getFullYear());
  const form=$('#evForm'), list=$('#evList');
  function stats(){ const evs=load('ev_events',[]); const bks=load('ev_bookings',[]); setText('#m_events', evs.length); setText('#m_tickets', bks.reduce((a,b)=>a+b.seats.length,0)); setText('#m_revenue', bks.reduce((a,b)=>a+b.total,0).toLocaleString()); drawChart(); }
  function drawChart(){ const ctx=$('#salesChart').getContext('2d'); const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; const bks=load('ev_bookings',[]);
    const data=new Array(12).fill(0); bks.forEach(b=>{ const m=new Date(b.createdAt).getMonth(); data[m]+=b.total; });
    // simple bar chart
    ctx.clearRect(0,0,900,280); const w=900, h=280; const pad=40; const barW=(w-pad*2)/12-10; const max=Math.max(...data,1);
    ctx.fillStyle='#e5e7eb'; ctx.fillRect(pad, h-pad, w-pad*2, 1);
    for(let i=0;i<12;i++){ const x=pad + i*(barW+10); const bh=(data[i]/max)*(h-pad*2); ctx.fillStyle='#7c3aed'; ctx.fillRect(x, h-pad-bh, barW, bh); ctx.fillStyle='#9aa4b2'; ctx.fillText(months[i], x, h-12); }
  }
  function renderList(){ const evs=load('ev_events',[]); list.innerHTML=''; evs.forEach(e=>{ const d=document.createElement('div'); d.className='panel'; d.innerHTML=`<strong>${e.title}</strong> — ${e.city} • ${e.date} • ${e.cat} • ${money(e.price)} <div class="actions"><button class="btn" data-edit="${e.id}">Edit</button><button class="btn" data-del="${e.id}">Delete</button></div>`; list.appendChild(d); }); }
  form.addEventListener('submit',(e)=>{ e.preventDefault(); const evs=load('ev_events',[]);
    const id=$('#ev_id').value || uid(); const obj={ id, title:$('#ev_title').value.trim(), artist:$('#ev_artist').value.trim(), city:$('#ev_city').value, cat:$('#ev_cat').value, date:$('#ev_date').value, price:+$('#ev_price').value||0, featured:$('#ev_featured').checked, seats:+$('#ev_seats').value||80, sold:0, desc:$('#ev_desc').value.trim() };
    const vip=+$('#ev_vip').value||0, std=+$('#ev_std').value||0, stu=+$('#ev_student').value||0; obj.vip=vip; obj.std=std; obj.stu=stu;
    const i=evs.findIndex(x=>x.id===id); if(i>-1) evs[i]=obj; else evs.push(obj); save('ev_events',evs); toast('Saved'); renderList(); stats(); e.target.reset(); $('#ev_id').value=''; });
  list.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const evs=load('ev_events',[]);
    const id=b.dataset.edit||b.dataset.del; const i=evs.findIndex(x=>x.id===id); if(i<0) return;
    if(b.dataset.edit){ const x=evs[i]; $('#ev_id').value=x.id; $('#ev_title').value=x.title; $('#ev_artist').value=x.artist||''; $('#ev_city').value=x.city; $('#ev_cat').value=x.cat; $('#ev_date').value=x.date; $('#ev_price').value=x.price; $('#ev_seats').value=x.seats; $('#ev_featured').checked=!!x.featured; $('#ev_desc').value=x.desc||''; $('#ev_vip').value=x.vip||Math.round(x.price*1.5); $('#ev_std').value=x.std||x.price; $('#ev_student').value=x.stu||Math.round(x.price*0.6); }
    if(b.dataset.del){ evs.splice(i,1); save('ev_events',evs); toast('Deleted'); renderList(); stats(); }
  });
  renderList(); stats();
})();

// Auth (local demo)
(function auth(){ if(page!=='login' && page!=='signup') return;
  if(page==='login'){ $('#loginForm').addEventListener('submit',e=>{ e.preventDefault(); toast('Logged in (demo)'); location.href='index.html';}); }
  if(page==='signup'){ $('#suForm').addEventListener('submit',e=>{ e.preventDefault(); toast('Account created (demo)'); location.href='login.html';}); }
})();

// Contact form
(function contact(){ if(page!=='contact') return; $('#contactForm').addEventListener('submit',e=>{ e.preventDefault(); toast('Message sent (simulated)'); e.target.reset();}); })();

// General
updateCartCount();
