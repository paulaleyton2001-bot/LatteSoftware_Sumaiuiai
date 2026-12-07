"use strict";
/* Archivo: js/app.js - toda la logica de la caja
   (login, venta, cobro, recibo, historial, admin, cierre).
   Los datos del menu estan en js/datos.js */
const K_PRODUCTS="latte_products_v1", K_SALES="latte_sales_v1", K_SESSION="latte_session_v1", K_SEQ="latte_receipt_seq_v1", K_CIERRES="latte_cierres_v1";
/* ================= UTILIDADES ================= */
const $=id=>document.getElementById(id);
const COP=n=>new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(Number(n)||0);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const digits=s=>String(s??"").replace(/\D/g,"");
const toNum=s=>{const d=digits(s);return d?parseInt(d,10):0;};
const fmtDate=iso=>new Date(iso).toLocaleString("es-CO",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
function loadJSON(key,fallback){try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback;}catch(e){return fallback;}}
function saveJSON(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch(e){}}
function seedProducts(){const out=[];SEED.forEach((g,gi)=>g.items.forEach((it,ii)=>out.push({id:"s"+gi+"-"+ii,name:it[0],category:g.category,price:it[1]})));return out;}
let products=loadJSON(K_PRODUCTS,null);
if(!Array.isArray(products)||!products.length){products=seedProducts();saveJSON(K_PRODUCTS,products);}
let sales=loadJSON(K_SALES,[]); if(!Array.isArray(sales))sales=[];
let cierres=loadJSON(K_CIERRES,[]); if(!Array.isArray(cierres))cierres=[];
let session=loadJSON(K_SESSION,null);
let cart=[]; /* estado en memoria */
let activeCategory="Todas", payMethod="Efectivo", boldEstado="", lastSale=null, receiptFromHistory=false, confirmCb=null;
let toastTimer=null;
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600);}
function askConfirm(title,text,okLabel,cb){$("confirmTitle").textContent=title;$("confirmText").innerHTML=text;$("confirmOk").textContent=okLabel||"Confirmar";confirmCb=cb;$("confirmModal").classList.remove("hidden");}
$("confirmCancel").onclick=()=>{$("confirmModal").classList.add("hidden");confirmCb=null;};
$("confirmOk").onclick=()=>{$("confirmModal").classList.add("hidden");if(confirmCb)confirmCb();confirmCb=null;};
function categories(){return [...new Set(products.map(p=>p.category))];}
function cartTotal(){return cart.reduce((s,i)=>s+i.price*i.qty,0);}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}


/* ================= SESIÓN / LOGIN ================= */
function isAdmin(){return session&&session.role==="Administrador";}
function applyRoleVisibility(){
  document.querySelectorAll("[data-admin]").forEach(el=>{el.classList.toggle("hidden",!isAdmin());});
  $("catBar").style.display="";
}
function enterApp(){
  $("loginView").classList.add("hidden");$("appView").classList.remove("hidden");
  $("topUser").textContent=session.nombre||session.user;$("topRole").textContent=session.role;
  $("sbUser").textContent=session.nombre||session.user;$("sbRole").textContent=session.role;
  applyRoleVisibility();showView("pos");renderCategories();renderProducts();renderCart();tickClock();
}
function logout(){
  session=null;try{localStorage.removeItem(K_SESSION);}catch(e){}
  cart=[];$("appView").classList.add("hidden");$("loginView").classList.remove("hidden");
  $("sidebar").classList.remove("open");$("overlay").classList.remove("show");
  $("loginPass").value="";$("loginError").classList.add("hidden");toast("Sesión cerrada");
}
$("loginForm").addEventListener("submit",e=>{
  e.preventDefault();
  const u=$("loginUser").value.trim().toLowerCase(),p=$("loginPass").value;
  const found=USERS.find(x=>x.user===u&&x.pass===p);
  const err=$("loginError");
  if(!u||!p){err.textContent="Escribe tu usuario y contraseña.";err.classList.remove("hidden");return;}
  if(!found){err.textContent="Usuario o contraseña incorrectos. Verifica los datos e intenta de nuevo.";err.classList.remove("hidden");return;}
  err.classList.add("hidden");
  session={user:found.user,role:found.role,nombre:found.nombre||found.user};saveJSON(K_SESSION,session);enterApp();
  toast("Bienvenido, "+found.user+" ("+found.role+")");
});
document.querySelectorAll("[data-fill]").forEach(b=>b.onclick=()=>{const[u,p]=b.dataset.fill.split("|");$("loginUser").value=u;$("loginPass").value=p;$("loginError").classList.add("hidden");});
$("btnLogoutTop").onclick=logout;$("btnLogoutSide").onclick=logout;
/* ================= MENÚ LATERAL / VISTAS ================= */
function tickClock(){const el=$("sbClock");if(el)el.textContent=new Date().toLocaleString("es-CO",{weekday:"short",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});}
setInterval(tickClock,30000);
$("btnMenu").onclick=()=>{$("sidebar").classList.add("open");$("overlay").classList.add("show");};
$("overlay").onclick=()=>{$("sidebar").classList.remove("open");$("overlay").classList.remove("show");};
function showView(name){
  if((name==="history"||name==="products"||name==="close")&&!isAdmin()){name="pos";toast("Acceso solo para Administrador");}
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  $("view-"+name).classList.add("active");
  $("catBar").style.display=(name==="pos")?"":"none";
  document.querySelectorAll(".nav-item[data-nav]").forEach(n=>n.classList.toggle("active",n.dataset.nav===name));
  $("sidebar").classList.remove("open");$("overlay").classList.remove("show");
  if(name==="history")renderHistory();
  if(name==="products")renderAdmin();
  if(name==="close")renderClose();
}
document.querySelectorAll(".nav-item[data-nav]").forEach(n=>n.onclick=()=>showView(n.dataset.nav));
/* ================= POS: CATEGORÍAS Y PRODUCTOS ================= */
function renderCategories(){
  const cats=["Todas",...categories()];
  if(!cats.includes(activeCategory))activeCategory="Todas";
  $("catBar").innerHTML=cats.map(c=>'<button class="cat-btn'+(c===activeCategory?" active":"")+'" data-cat="'+esc(c)+'">'+esc(c)+"</button>").join("");
  $("catBar").querySelectorAll(".cat-btn").forEach(b=>b.onclick=()=>{activeCategory=b.dataset.cat;renderCategories();renderProducts();});
}
function filteredProducts(){
  const q=norm($("searchInput").value.trim());
  return products.filter(p=>(activeCategory==="Todas"||p.category===activeCategory)&&(!q||norm(p.name+" "+p.category).includes(q)));
}
function renderProducts(){
  const list=filteredProducts();
  $("noProducts").classList.toggle("hidden",list.length>0);
  $("productsGrid").innerHTML=list.map(p=>{
    const inCart=cart.find(i=>i.id===p.id);
    return '<div class="product-card"><div class="p-price">'+COP(p.price)+'</div><div class="p-name">'+esc(p.name)+'</div><div class="p-cat">'+esc(p.category)+"</div>"
      +'<button class="add-btn'+(inCart?" in-cart":"")+'" data-add="'+esc(p.id)+'">'+(inCart?"✓ En venta ×"+inCart.qty:"Agregar")+"</button></div>";
  }).join("");
  $("productsGrid").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(b.dataset.add));
}
$("searchInput").addEventListener("input",renderProducts);
/* ================= POS: CARRITO ================= */
function addToCart(id){
  const p=products.find(x=>x.id===id);if(!p)return;
  const line=cart.find(i=>i.id===id);
  if(line)line.qty++;else cart.push({id:p.id,name:p.name,category:p.category,price:p.price,qty:1});
  renderCart();renderProducts();
}
function setQty(id,qty){
  const line=cart.find(i=>i.id===id);if(!line)return;
  if(qty<=0)cart=cart.filter(i=>i.id!==id);else line.qty=qty;
  renderCart();renderProducts();
}
function renderCart(){
  const box=$("cartItems");
  if(!cart.length){
    box.innerHTML='<p class="cart-empty">Toca <b>Agregar</b> en un producto<br>para armar la venta.</p>';
  }else{
    box.innerHTML=cart.map(i=>'<div class="cart-row"><div class="c-info"><div class="c-name">'+esc(i.name)+'</div><div class="c-unit">'+COP(i.price)+' c/u</div></div>'
      +'<div class="qty"><button data-dec="'+esc(i.id)+'">−</button><span class="q-num">'+i.qty+'</span><button data-inc="'+esc(i.id)+'">+</button></div>'
      +'<div class="c-sub">'+COP(i.price*i.qty)+'</div><button class="del-btn" data-del="'+esc(i.id)+'" aria-label="Eliminar">🗑</button></div>').join("");
    box.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>setQty(b.dataset.inc,(cart.find(i=>i.id===b.dataset.inc)||{}).qty+1));
    box.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>setQty(b.dataset.dec,(cart.find(i=>i.id===b.dataset.dec)||{}).qty-1));
    box.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>setQty(b.dataset.del,0));
  }
  $("cartSubtotal").textContent=COP(cartTotal());
  $("cartTotal").textContent=COP(cartTotal());
  $("btnCharge").disabled=!cart.length;
}
$("btnClearCart").onclick=()=>{if(!cart.length)return;cart=[];renderCart();renderProducts();toast("Venta vaciada");};
/* ================= COBRO ================= */
function openPay(){
  if(!cart.length)return;
  payMethod="Efectivo";boldEstado="";$("cashReceived").value="";
  $("tabCash").classList.add("active");$("tabBold").classList.remove("active");
  $("cashPanel").classList.remove("hidden");$("boldPanel").classList.add("hidden");
  document.querySelectorAll("#boldState button").forEach(b=>b.className="");$("boldMsg").innerHTML="";
  $("payItems").innerHTML=cart.map(i=>esc(i.qty)+" × "+esc(i.name)+" — <b>"+COP(i.price*i.qty)+"</b>").join("<br>");
  $("paySubtotal").textContent=COP(cartTotal());$("payTotal").textContent=COP(cartTotal());
  $("payReceivedRow").classList.remove("hidden");$("payChangeRow").classList.remove("hidden");
  updatePaySummary();$("payModal").classList.remove("hidden");
}
function closePay(){$("payModal").classList.add("hidden");}
function setPayMethod(m){
  payMethod=m;
  $("tabCash").classList.toggle("active",m==="Efectivo");$("tabBold").classList.toggle("active",m!=="Efectivo");
  $("cashPanel").classList.toggle("hidden",m!=="Efectivo");$("boldPanel").classList.toggle("hidden",m==="Efectivo");
  $("payReceivedRow").classList.toggle("hidden",m!=="Efectivo");$("payChangeRow").classList.toggle("hidden",m!=="Efectivo");
  $("payMissingRow").classList.add("hidden");
  updatePaySummary();
}
$("tabCash").onclick=()=>setPayMethod("Efectivo");
$("tabBold").onclick=()=>setPayMethod("Datáfono Bold");
function updatePaySummary(){
  const total=cartTotal(),rec=toNum($("cashReceived").value);
  $("payReceived").textContent=COP(rec);
  if(payMethod==="Efectivo"){
    const change=rec-total;
    $("payChange").textContent=COP(Math.max(0,change));
    const miss=change<0;
    $("payMissingRow").classList.toggle("hidden",!(miss&&rec>=0));
    if(miss)$("payMissing").textContent=COP(-change)+" (recibido insuficiente)";
    $("payChangeRow").style.opacity=miss?.45:1;
  }
}
$("cashReceived").addEventListener("input",()=>{
  const raw=digits($("cashReceived").value).slice(0,9);
  $("cashReceived").value=raw?COP(raw):"";updatePaySummary();
});
function pressKey(k){
  let cur=digits($("cashReceived").value);
  if(k==="C")cur="";
  else if(k==="BACK")cur=cur.slice(0,-1);
  else if(k==="OK"){updatePaySummary();return;}
  else if(/^\d+$/.test(k))cur=(cur+k).slice(0,9);
  $("cashReceived").value=cur?COP(cur):"";updatePaySummary();$("cashReceived").focus();
}
document.querySelectorAll("#keypad button").forEach(b=>b.onclick=()=>pressKey(b.dataset.k));
document.querySelectorAll("[data-k='00'],[data-k='000'],[data-k='BACK']").forEach(b=>b.onclick=()=>pressKey(b.dataset.k));
document.querySelectorAll("#quickAmounts button").forEach(b=>b.onclick=()=>{
  const total=cartTotal(),q=b.dataset.q;
  const val=q==="exact"?total:parseInt(q,10);
  $("cashReceived").value=COP(val);updatePaySummary();
});
document.querySelectorAll("#boldState button").forEach(b=>b.onclick=()=>{
  boldEstado=b.dataset.s;
  document.querySelectorAll("#boldState button").forEach(x=>x.className="");
  const msg=$("boldMsg");
  if(b.classList)0;
  b.classList.add(boldEstado==="Aprobada"?"sel-ok":boldEstado==="Pendiente"?"sel-pending":"sel-bad");
  if(boldEstado==="Aprobada"){msg.className="bold-msg ok";msg.textContent="✅ Transacción Aprobada en el datáfono Bold. Puedes completar el cobro.";}
  else if(boldEstado==="Pendiente"){msg.className="bold-msg pending";msg.textContent="⏳ Transacción Pendiente: espera a que el datáfono Bold confirme la aprobación para cobrar.";}
  else{msg.className="bold-msg bad";msg.textContent="❌ Transacción Rechazada. Pide otro medio de pago o intenta de nuevo con el datáfono.";}
});
$("btnCancelPay").onclick=closePay;
$("btnConfirmPay").onclick=()=>{
  const total=cartTotal();if(!total)return;
  if(payMethod==="Efectivo"){
    const rec=toNum($("cashReceived").value);
    if(rec<total){toast("El monto recibido es menor que el total. Faltan "+COP(total-rec));$("cashReceived").focus();return;}
    completeSale({metodo:"Efectivo",montoRecibido:rec,cambio:rec-total,boldEstado:""});
  }else{
    if(boldEstado!=="Aprobada"){toast(boldEstado==="Pendiente"?"Espera la aprobación del datáfono Bold":"La transacción no está aprobada");return;}
    const btn=$("btnConfirmPay");btn.disabled=true;btn.innerHTML='<span class="spinner"></span>Procesando…';
    setTimeout(()=>{btn.disabled=false;btn.textContent="✓ Cobrar";completeSale({metodo:"Datáfono Bold",montoRecibido:total,cambio:0,boldEstado:"Aprobada"});},900);
  }
};
$("btnCharge").onclick=openPay;
function completeSale(pay){
  let seq=parseInt(localStorage.getItem(K_SEQ)||"0",10);if(isNaN(seq))seq=0;seq++;localStorage.setItem(K_SEQ,String(seq));
  const sale={id:"v"+Date.now()+"-"+seq,numero:seq,fecha:new Date().toISOString(),
    items:cart.map(i=>({name:i.name,category:i.category,price:i.price,qty:i.qty})),
    total:cartTotal(),metodo:pay.metodo,montoRecibido:pay.montoRecibido,cambio:pay.cambio,boldEstado:pay.boldEstado||"",
    cajero:session?(session.nombre||session.user):"",cierreId:null};
  sales.push(sale);saveJSON(K_SALES,sales);
  lastSale=sale;receiptFromHistory=false;cart=[];
  closePay();renderCart();renderProducts();showReceipt(sale,false);
  toast("Venta registrada · Recibo #"+sale.numero);
}
/* ================= RECIBO ================= */
function ticketHTML(s){
  const rows=s.items.map(i=>'<div class="row"><span>'+i.qty+" × "+esc(i.name)+'</span><span>'+COP(i.price*i.qty)+"</span></div>").join("");
  const pago=s.metodo==="Efectivo"
    ?'<div class="row"><span>Recibido</span><span>'+COP(s.montoRecibido)+"</span></div>"
     +'<div class="row"><span>Cambio / Vueltas</span><span>'+COP(s.cambio)+"</span></div>"
    :'<div class="row"><span>Estado Bold</span><span>'+esc(s.boldEstado||"Aprobada")+"</span></div>";
  return '<div class="c"><b style="font-size:16px">Suma iuiai café</b><br>LatteSoftware · Recibo #'+s.numero+"<br>"+fmtDate(s.fecha)
    +'<br>Cajero: '+esc(s.cajero||"—")+"</div>"
    +'<div class="sep"></div>'+rows
    +'<div class="sep"></div><div class="row"><b>TOTAL</b><b>'+COP(s.total)+"</b></div>"
    +'<div class="row"><span>Método de pago</span><span>'+esc(s.metodo)+"</span></div>"+pago
    +'<div class="sep"></div><div class="c">¡Gracias por su visita!<br>Suma iuiai café</div>';
}
function showReceipt(s,fromHistory){
  lastSale=s;receiptFromHistory=!!fromHistory;
  $("rNumber").textContent="Recibo # "+s.numero;
  $("rTotalBig").textContent=COP(s.total);
  const pago=s.metodo==="Efectivo"
    ?'<div class="t-row"><span>Cambio / Vueltas</span><b>'+COP(s.cambio)+"</b></div>"
    :'<div class="t-row"><span>Estado transacción</span><b>'+esc(s.boldEstado||"Aprobada")+"</b></div>";
  $("ticketBox").innerHTML='<div class="brand-logo" style="height:92px;width:180px;margin:0 auto 2px"></div><div class="t-brand">LatteSoftware</div><h3>Suma iuiai café</h3>'
    +'<p style="text-align:center;color:var(--muted);font-size:13px;margin-bottom:10px">Recibo #'+s.numero+" · "+fmtDate(s.fecha)+"<br>Cajero: "+esc(s.cajero||"—")+"</p>"
    +s.items.map(i=>'<div class="t-row"><span><span class="t-qty">'+i.qty+" ×</span> "+esc(i.name)+"</span><span>"+COP(i.price*i.qty)+"</span></div>").join("")
    +'<div class="t-sep"></div><div class="t-row t-total"><span>TOTAL</span><span>'+COP(s.total)+"</span></div>"
    +'<div class="t-row"><span>Método de pago</span><b>'+esc(s.metodo)+"</b></div>"
    +(s.metodo==="Efectivo"?'<div class="t-row"><span>Recibido</span><span>'+COP(s.montoRecibido)+"</span></div>":"")
    +pago
    +'<p class="t-center">¡Gracias por su visita!<br>Suma iuiai café</p>';
  $("btnNewSale").textContent="🛒 Nueva venta";
  $("btnReceiptBack").classList.toggle("hidden",!fromHistory);
  showView("receipt");
}
function doPrint(html){
  $("printArea").innerHTML=html;
  if(window.AndroidPOS&&typeof window.AndroidPOS.print==="function"){try{window.AndroidPOS.print(html);}catch(e){window.print();}}
  else window.print();
}
$("btnPrintReceipt").onclick=()=>{if(lastSale)doPrint(ticketHTML(lastSale));};
$("btnNewSale").onclick=()=>{lastSale=null;$("rEmail").value="";$("rPhone").value="";showView("pos");if(receiptFromHistory)showView("pos");};
$("btnReceiptBack").onclick=()=>showView(receiptFromHistory?"history":"pos");
$("btnOpenDrawer").onclick=()=>toast("💲 Cajón abierto (simulado en este equipo)");
$("btnSendReceipt").onclick=()=>{
  if(!lastSale)return;
  const s=lastSale;
  const text="Suma iuiai café — Recibo #"+s.numero+"\n"+s.items.map(i=>i.qty+" × "+i.name+"  "+COP(i.price*i.qty)).join("\n")+"\nTOTAL: "+COP(s.total)+"\nPago: "+s.metodo+(s.metodo==="Efectivo"?" · Cambio: "+COP(s.cambio):"");
  const dest=$("rEmail").value.trim()||$("rPhone").value.trim();
  const done=()=>toast(dest?("Recibo en cola de envío para "+dest+" (sin conexión: copia el resumen)"):"Resumen del recibo copiado al portapapeles");
  if(navigator.share){navigator.share({title:"Recibo Suma iuiai café #"+s.numero,text}).then(done).catch(()=>{if(navigator.clipboard)navigator.clipboard.writeText(text).then(done).catch(()=>toast(text));});}
  else if(navigator.clipboard){navigator.clipboard.writeText(text).then(done).catch(()=>toast("Recibo #"+s.numero+" · Total "+COP(s.total)));}
  else toast(text);
};
/* ================= HISTORIAL ================= */
function renderHistory(){
  const q=norm($("historySearch").value.trim());
  const today=new Date().toDateString();
  const tSales=sales.filter(s=>new Date(s.fecha).toDateString()===today);
  $("stTodayCount").textContent=tSales.length;
  $("stTodayTotal").textContent=COP(tSales.reduce((a,s)=>a+s.total,0));
  $("stCash").textContent=COP(sales.filter(s=>s.metodo==="Efectivo").reduce((a,s)=>a+s.total,0));
  $("stBold").textContent=COP(sales.filter(s=>s.metodo!=="Efectivo").reduce((a,s)=>a+s.total,0));
  $("stAll").textContent=COP(sales.reduce((a,s)=>a+s.total,0));
  const list=[...sales].reverse().filter(s=>{
    if(!q)return true;
    const hay=norm(s.numero+" "+s.cajero+" "+s.metodo+" "+s.items.map(i=>i.name).join(" "));
    return hay.includes(q);
  });
  $("historyEmpty").style.display=list.length?"none":"block";
  $("historyBody").innerHTML=list.map(s=>{
    const detalle=s.items.map(i=>i.qty+"× "+esc(i.name)).join(", ");
    return "<tr><td><b>#"+s.numero+"</b></td><td style='white-space:nowrap'>"+fmtDate(s.fecha)+"</td><td>"+detalle+"</td><td>"+esc(s.cajero||"—")+"</td>"
      +'<td><span class="method-tag '+(s.metodo==="Efectivo"?"cash":"card")+'">'+esc(s.metodo)+"</span></td>"
      +'<td style="text-align:right;font-weight:800">'+COP(s.total)+"</td>"
      +'<td><button class="mini-btn" data-viewrec="'+esc(s.id)+'">Ver recibo</button></td></tr>';
  }).join("");
  $("historyBody").querySelectorAll("[data-viewrec]").forEach(b=>b.onclick=()=>{
    const s=sales.find(x=>x.id===b.dataset.viewrec);if(s)showReceipt(s,true);
  });
}
$("historySearch").addEventListener("input",renderHistory);
function downloadCSV(){
  if(!sales.length){toast("No hay ventas para exportar");return;}
  const head="recibo,fecha,cajero,metodo,estado_bold,recibido,cambio,total,detalle\n";
  const lines=sales.map(s=>{
    const det=s.items.map(i=>i.qty+"x "+i.name+" ("+i.price+")").join(" | ");
    const cell=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
    return [s.numero,new Date(s.fecha).toLocaleString("es-CO"),s.cajero,s.metodo,s.boldEstado||"",s.montoRecibido,s.cambio,s.total,det].map(cell).join(",");
  }).join("\n");
  const blob=new Blob(["\ufeff"+head+lines],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ventas-suma-iuiai-cafe.csv";document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast("CSV exportado: ventas-suma-iuiai-cafe.csv");
}
$("btnExportCsv").onclick=downloadCSV;$("btnExportCsv2").onclick=downloadCSV;
/* ================= PRODUCTOS (ADMIN) ================= */
function fillCategorySelects(){
  const cats=categories();
  $("newCategory").innerHTML=cats.map(c=>'<option>'+esc(c)+"</option>").join("");
  $("adminCatFilter").innerHTML='<option value="">Todas las categorías</option>'+cats.map(c=>'<option>'+esc(c)+"</option>").join("");
}
function renderAdmin(){
  fillCategorySelects();
  const q=norm($("adminSearch").value.trim()),cat=$("adminCatFilter").value;
  const list=products.filter(p=>(!cat||p.category===cat)&&(!q||norm(p.name+" "+p.category).includes(q)));
  $("adminEmpty").style.display=list.length?"none":"block";
  $("adminBody").innerHTML=list.map(p=>"<tr><td><b>"+esc(p.name)+"</b></td><td>"+esc(p.category)+"</td>"
    +'<td><input class="price-input" data-price="'+esc(p.id)+'" inputmode="numeric" value="'+p.price+'"></td>'
    +'<td><button class="mini-btn danger" data-delprod="'+esc(p.id)+'">Eliminar</button></td></tr>').join("");
  $("adminBody").querySelectorAll("[data-price]").forEach(inp=>{
    inp.addEventListener("change",()=>{
      const p=products.find(x=>x.id===inp.dataset.price);if(!p)return;
      const v=toNum(inp.value);
      if(v<=0){toast("El precio debe ser mayor que cero");inp.value=p.price;return;}
      p.price=v;saveJSON(K_PRODUCTS,products);inp.value=v;
      renderProducts();renderCartPrices();toast("Precio actualizado: "+p.name+" · "+COP(v));
    });
  });
  $("adminBody").querySelectorAll("[data-delprod]").forEach(b=>b.onclick=()=>{
    const p=products.find(x=>x.id===b.dataset.delprod);if(!p)return;
    askConfirm("Eliminar producto","¿Eliminar <b>"+esc(p.name)+"</b> ("+esc(p.category)+") del menú?<br>Esta acción no borra las ventas ya registradas.","Eliminar",()=>{
      products=products.filter(x=>x.id!==p.id);cart=cart.filter(i=>i.id!==p.id);
      saveJSON(K_PRODUCTS,products);renderAdmin();renderCategories();renderProducts();renderCart();toast("Producto eliminado");
    });
  });
}
function renderCartPrices(){cart.forEach(i=>{const p=products.find(x=>x.id===i.id);if(p)i.price=p.price;});renderCart();}
$("adminSearch").addEventListener("input",renderAdmin);
$("adminCatFilter").addEventListener("change",renderAdmin);
$("addProductForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("newName").value.trim(),custom=$("newCategoryCustom").value.trim();
  const cat=custom||$("newCategory").value,price=toNum($("newPrice").value);
  if(!name){toast("Escribe el nombre del producto");return;}
  if(price<=0){toast("Escribe un precio válido en COP");return;}
  products.push({id:"u"+Date.now(),name,category:cat,price});
  saveJSON(K_PRODUCTS,products);
  $("newName").value="";$("newPrice").value="";$("newCategoryCustom").value="";
  if(!categories().includes(activeCategory))activeCategory="Todas";
  renderCategories();renderProducts();renderAdmin();
  toast("Producto agregado: "+name+" · "+COP(price));
});
$("btnResetMenu").onclick=()=>askConfirm("Restaurar menú original","Se restaurarán los <b>68 productos</b> iniciales con sus precios y se eliminarán los productos agregados y los precios editados.<br>Las ventas registradas no se borran.","Restaurar",()=>{
  products=seedProducts();cart=[];saveJSON(K_PRODUCTS,products);activeCategory="Todas";
  renderCategories();renderProducts();renderAdmin();renderCart();toast("Menú original restaurado");
});
/* ================= CERRAR CAJA ================= */
function pendingSales(){return sales.filter(s=>!s.cierreId);}
function cierreStats(list){
  return {count:list.length,total:list.reduce((a,s)=>a+s.total,0),
    cash:list.filter(s=>s.metodo==="Efectivo").reduce((a,s)=>a+s.total,0),
    bold:list.filter(s=>s.metodo!=="Efectivo").reduce((a,s)=>a+s.total,0),
    items:list.reduce((a,s)=>a+s.items.reduce((x,i)=>x+i.qty,0),0)};
}
function renderClose(){
  const st=cierreStats(pendingSales());
  $("clCount").textContent=st.count;$("clTotal").textContent=COP(st.total);
  $("clCash").textContent=COP(st.cash);$("clBold").textContent=COP(st.bold);
  $("clItems").textContent=st.items;
  $("clLast").textContent=cierres.length?fmtDate(cierres[cierres.length-1].fecha):"Sin cierres aún";
}
$("btnDoClose").onclick=()=>{
  const list=pendingSales();
  if(!list.length){toast("No hay ventas pendientes por cerrar");return;}
  const st=cierreStats(list);
  askConfirm("Cerrar caja","Se cerrará el turno con <b>"+st.count+" ventas</b> por un total de <b>"+COP(st.total)+"</b>.<br>Efectivo: "+COP(st.cash)+" · Datáfono Bold: "+COP(st.bold)+".<br>¿Confirmas el cierre?","Cerrar caja",()=>{
    const cierre={id:"c"+Date.now(),fecha:new Date().toISOString(),count:st.count,total:st.total,cash:st.cash,bold:st.bold,items:st.items,ventas:list.map(s=>s.numero),cajero:session?(session.nombre||session.user):""};
    cierres.push(cierre);saveJSON(K_CIERRES,cierres);
    list.forEach(s=>s.cierreId=cierre.id);saveJSON(K_SALES,sales);
    renderClose();renderCloseResult(cierre);
    toast("Cierre de caja realizado · Total "+COP(st.total));
  });
};
function renderCloseResult(c){
  $("closeResult").innerHTML='<div style="background:#e6f4ea;border:1px solid #9ccc9c;border-radius:12px;padding:15px;line-height:1.7;font-size:15px">'
    +"<b>✅ Cierre registrado — "+fmtDate(c.fecha)+"</b><br>Ventas: "+c.count+" · Ítems: "+c.items+"<br>"+
    "Total: <b>"+COP(c.total)+"</b> · Efectivo: "+COP(c.cash)+" · Datáfono Bold: "+COP(c.bold)+"<br>Recibos: #"+c.ventas.join(", #")+"</div>";
}
$("btnPrintClose").onclick=()=>{
  if(!cierres.length){toast("Aún no hay cierres registrados");return;}
  const c=cierres[cierres.length-1];
  doPrint('<div class="c"><b style="font-size:16px">Suma iuiai café</b><br>LATTE SOFTWARE</div><div class="sep"></div>'
    +'<div class="row"><span>CIERRE DE CAJA</span><span>'+fmtDate(c.fecha)+'</span></div>'
    +'<div class="row"><span>Ventas</span><span>'+c.count+'</span></div>'
    +'<div class="row"><span>Ítems</span><span>'+c.items+'</span></div>'
    +'<div class="row"><span>Efectivo</span><span>'+COP(c.cash)+'</span></div>'
    +'<div class="row"><span>Datáfono Bold</span><span>'+COP(c.bold)+'</span></div>'
    +'<div class="sep"></div><div class="row"><b>TOTAL</b><b>'+COP(c.total)+'</b></div>'
    +'<p class="c" style="margin-top:8px">Recibos: #'+c.ventas.join(", #")+"<br>Cerrado por: "+esc(c.cajero||"—")+"</p>");
};
/* ================= INICIO ================= */
if(session&&USERS.some(u=>u.user===session.user))enterApp();
