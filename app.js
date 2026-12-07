/* ===== CLAIRE · app.js =====
   Pengaturan utama ada di CONFIG di bawah ini. */
const CONFIG={
  API_URL:"",            // isi dengan URL Web App Google Apps Script (lihat PANDUAN.md). Kosong = mode lokal
  WA:"6281234567890",    // nomor WhatsApp toko, format 62xxxxxxxxxx
  QRIS_IMG:""            // isi dengan nama file gambar QRIS asli, contoh "qris.png". Kosong = QRIS simulasi
};
const WA=CONFIG.WA;
const FALLBACK=[
{id:1,n:"Ember Plastik 12 Liter",c:"Ember",e:"🪣",p:25000,d:"Tebal, kuat, dengan gagang kokoh.",bg:"#dbeafe"},
{id:2,n:"Ember Cor Hitam 20 Liter",c:"Ember",e:"🪣",p:38000,d:"Ukuran besar untuk cucian dan pel.",bg:"#e5e7eb"},
{id:3,n:"Sapu Ijuk Gagang Kayu",c:"Sapu",e:"🧹",p:22000,d:"Ijuk rapat, cocok untuk halaman.",bg:"#fde7c8"},
{id:4,n:"Sapu Lantai Lembut",c:"Sapu",e:"🧹",p:19000,d:"Bulu halus untuk lantai keramik.",bg:"#fbd5d5"},
{id:5,n:"Baskom Plastik Besar",c:"Baskom",e:"🥣",p:18000,d:"Serbaguna untuk dapur dan mencuci.",bg:"#d9f2e1"},
{id:6,n:"Baskom Set 3 Ukuran",c:"Baskom",e:"🥣",p:32000,d:"Tiga ukuran, bisa disusun hemat tempat.",bg:"#e7defa"},
{id:7,n:"Gayung Plastik Gagang Panjang",c:"Gayung",e:"🥄",p:8000,d:"Ringan dan nyaman digenggam.",bg:"#cdeff5"},
{id:8,n:"Gayung Mandi Motif",c:"Gayung",e:"🥄",p:10000,d:"Warna cerah, tahan lama.",bg:"#fcebb4"}
];
let P=[];
const rp=n=>"Rp"+n.toLocaleString("id-ID");
let cart={},cat="Semua",orders=[],pay="qris";
const $=id=>document.getElementById(id);
const ST=["Pesanan diterima","Pembayaran dikonfirmasi","Sedang dikemas","Dalam pengiriman","Selesai"];

function tabs(){const cs=["Semua",...new Set(P.map(x=>x.c))];
$("tabs").innerHTML=cs.map(c=>`<button class="btn" aria-pressed="${c==cat}" onclick="cat='${c}';tabs();grid()">${c}</button>`).join("")}
function grid(){const T=[["#ffd3dc","#ffeef1"],["#c6efe6","#eafaf6"],["#d8d2ff","#f1efff"],["#ffe7b0","#fff6dc"]];$("grid").innerHTML=P.filter(x=>cat=="Semua"||x.c==cat).map((x,i)=>{const t=T[i%4];return `<article class="pc${i==0&&cat=="Semua"?" big":""}" style="--a:${t[0]};--b:${t[1]}"><div class="pi"><span class="tag">${x.c}</span><span class="em">${x.e}</span></div><div class="pb"><h3>${x.n}</h3><p>${x.d}</p><div class="row"><span class="pr">${rp(x.p)}</span><button class="add" onclick="add(${x.id})" aria-label="Tambah ${x.n} ke keranjang">+</button></div></div></article>`}).join("")}
function toast(t){const e=$("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),1800)}
function add(id){cart[id]=(cart[id]||0)+1;upd();toast("Ditambahkan ke keranjang")}
function chg(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];upd();renderCart()}
const items=()=>Object.keys(cart).map(i=>({...P.find(p=>p.id==i),q:cart[i]}));
const total=()=>items().reduce((s,i)=>s+i.p*i.q,0);
function upd(){$("cnt").textContent=Object.values(cart).reduce((a,b)=>a+b,0)}
function closeAll(){$("ovCart").classList.remove("on");$("ovTrack").classList.remove("on")}
function openCart(){renderCart();closeAll();$("ovCart").classList.add("on")}
function renderCart(){const it=items();
if(!it.length){$("drCart").innerHTML=`<h3>🛒 Keranjang</h3><p>Keranjang masih kosong. Pilih produk dulu.</p><button class="btn" onclick="closeAll()">Tutup</button>`;return}
$("drCart").innerHTML=`<h3>🛒 Keranjang</h3>`+it.map(i=>`<div class="ci"><i>${i.e}</i><div><b>${i.n}</b><br>${rp(i.p)}</div><div class="q"><button onclick="chg(${i.id},-1)" aria-label="Kurangi">−</button>${i.q}<button onclick="chg(${i.id},1)" aria-label="Tambah">+</button></div></div>`).join("")+
`<div class="tot"><span>Total</span><span>${rp(total())}</span></div>
<label for="nm">Nama</label><input id="nm" autocomplete="name">
<label for="hp">Nomor WhatsApp</label><input id="hp" inputmode="tel" placeholder="08xxxxxxxxxx" autocomplete="tel">
<label for="al">Alamat lengkap</label><textarea id="al" rows="3" autocomplete="street-address"></textarea>
<label>Metode pembayaran</label>
<div class="pay"><label class="po"><input type="radio" name="pm" value="qris" ${pay=="qris"?"checked":""} onchange="pay='qris'">QRIS<small>Scan &amp; bayar sekarang</small></label>
<label class="po"><input type="radio" name="pm" value="cod" ${pay=="cod"?"checked":""} onchange="pay='cod'">COD<small>Bayar tunai saat tiba</small></label></div>
<div class="err" id="err"></div>
<button class="btn p" style="width:100%;margin-top:8px" onclick="checkout()">Checkout</button>
<button class="btn" style="width:100%;margin-top:8px" onclick="closeAll()">Lanjut belanja</button>`}
function checkout(){const nm=$("nm").value.trim(),hp=$("hp").value.trim(),al=$("al").value.trim();
if(!nm||!/^(\+62|62|0)8\d{7,11}$/.test(hp.replace(/[\s-]/g,""))||al.length<8){$("err").textContent="Lengkapi nama, nomor WhatsApp yang valid (08...), dan alamat.";return}
const o={code:"CLR-"+Math.random().toString(36).slice(2,7).toUpperCase(),nm,hp,al,pay,it:items(),t:total(),s:0,paid:pay=="cod"};
orders.push(o);sync(o);cart={};upd();
if(pay=="qris")showQris(o);else done(o)}
function qrSvg(seed){let s=0;for(const c of seed)s=(s*31+c.charCodeAt(0))>>>0;const r=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;const N=25;let d="";
const fin=(x,y)=>x<7&&y<7||x>N-8&&y<7||x<7&&y>N-8;
for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(fin(x,y))continue;if(r()>.52)d+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
const f=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3"/>`;
return `<svg viewBox="-1 -1 ${N+2} ${N+2}" shape-rendering="crispEdges" role="img" aria-label="Kode QRIS simulasi"><rect x="-1" y="-1" width="${N+2}" height="${N+2}" fill="#fff"/><g fill="#111">${d}${f(0,0)}${f(N-7,0)}${f(0,N-7)}</g></svg>`}
function showQris(o){$("drCart").innerHTML=`<h3>Bayar dengan QRIS</h3><p>Pesanan <b>${o.code}</b>. Scan kode di bawah dengan aplikasi e-wallet atau mobile banking.</p>
<div class="qr"><b>QRIS · CLAIRE</b>${CONFIG.QRIS_IMG?`<img src="${CONFIG.QRIS_IMG}" alt="QRIS Claire" style="width:100%;display:block">`:qrSvg(o.code)}<b>${rp(o.t)}</b><br><small>Kode simulasi untuk demo</small></div>
<button class="btn p" style="width:100%" onclick="confirmPay('${o.code}')">Saya sudah bayar</button>
<button class="btn" style="width:100%;margin-top:8px" onclick="done(orders.find(x=>x.code=='${o.code}'),true)">Bayar nanti</button>`}
function confirmPay(c){const o=orders.find(x=>x.code==c);o.paid=true;o.s=1;sync(o);done(o)}
function done(o,later){const msg=encodeURIComponent(`Halo Claire, saya ${o.nm}. Pesanan ${o.code} (${o.it.map(i=>i.q+"x "+i.n).join(", ")}). Total ${rp(o.t)}. Metode: ${o.pay.toUpperCase()}.`);
$("drCart").innerHTML=`<h3>✅ Pesanan dibuat</h3><p>Kode pesanan: <span class="badge">${o.code}</span></p>
<p>Total ${rp(o.t)} · ${o.pay=="cod"?"Bayar tunai ke kurir saat barang tiba (COD)":o.paid?"Pembayaran QRIS dikonfirmasi":"Menunggu pembayaran QRIS"}</p>
<p>Simpan kode pesanan untuk melacak status.</p>
<a class="btn a" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${msg}">Hubungi Claire via WhatsApp</a>
<button class="btn p" style="width:100%;margin-top:8px" onclick="openTrack('${o.code}')">Lacak pesanan</button>
<button class="btn" style="width:100%;margin-top:8px" onclick="closeAll()">Tutup</button>`}
function openTrack(code){closeAll();$("ovTrack").classList.add("on");renderTrack(code||"")}
function renderTrack(code,msg){const o=orders.find(x=>x.code==code.toUpperCase().trim());
let body="";
if(o){body=`<p><b>${o.code}</b> · ${o.nm}<br>${o.it.map(i=>i.q+"x "+i.n).join(", ")}<br>Total ${rp(o.t)} · ${o.pay.toUpperCase()} · <span class="badge">${o.paid?"Lunas / COD":"Belum bayar"}</span></p>
<ul class="tl">${ST.map((s,i)=>`<li class="${i<=o.s?"d":""}">${s}</li>`).join("")}</ul>
${o.s<4?`<button class="btn" onclick="adv('${o.code}')">Simulasikan update status</button>`:""}`}
else if(msg)body=`<div class="err">${msg}</div>`;
$("drTrack").innerHTML=`<h3>🔎 Lacak pesanan</h3><div class="tr"><input id="tc" placeholder="Contoh: CLR-AB12C" value="${code}" aria-label="Kode pesanan"><button class="btn p" onclick="lookup()">Cari</button></div>${body}<button class="btn" style="width:100%;margin-top:14px" onclick="closeAll()">Tutup</button>`}
function lookup(){const c=$("tc").value;renderTrack(c,orders.some(x=>x.code==c.toUpperCase().trim())?"":"Kode pesanan tidak ditemukan. Periksa lagi kodenya.")}
function adv(c){const o=orders.find(x=>x.code==c);if(o.s<4)o.s++;if(o.s>=1)o.paid=true;sync(o);renderTrack(c)}
document.addEventListener("keydown",e=>{if(e.key=="Escape")closeAll()});
loadData();

function sync(o){if(!CONFIG.API_URL)return;fetch(CONFIG.API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"save",order:o})}).catch(()=>{})}
async function loadData(){
  try{
    const r=CONFIG.API_URL?await fetch(CONFIG.API_URL+"?action=products"):await fetch("seed_data.json");
    const d=await r.json();P=d.products;
    if(!P||!P.length)throw 0;
  }catch(e){P=FALLBACK}
  document.getElementById("np").textContent=P.length;
  tabs();grid();
}
