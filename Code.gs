/* ===== CLAIRE · Code.gs (Google Apps Script) =====
   Backend sederhana: produk dan pesanan disimpan di Google Sheets. */
const SHEET_PRODUK="Produk", SHEET_PESANAN="Pesanan";
const STATUS=["Pesanan diterima","Pembayaran dikonfirmasi","Sedang dikemas","Dalam pengiriman","Selesai"];
const SEED=[{"id": 1, "n": "Ember Plastik 12 Liter", "c": "Ember", "e": "🪣", "p": 25000, "d": "Tebal, kuat, dengan gagang kokoh.", "bg": "#dbeafe"}, {"id": 2, "n": "Ember Cor Hitam 20 Liter", "c": "Ember", "e": "🪣", "p": 38000, "d": "Ukuran besar untuk cucian dan pel.", "bg": "#e5e7eb"}, {"id": 3, "n": "Sapu Ijuk Gagang Kayu", "c": "Sapu", "e": "🧹", "p": 22000, "d": "Ijuk rapat, cocok untuk halaman.", "bg": "#fde7c8"}, {"id": 4, "n": "Sapu Lantai Lembut", "c": "Sapu", "e": "🧹", "p": 19000, "d": "Bulu halus untuk lantai keramik.", "bg": "#fbd5d5"}, {"id": 5, "n": "Baskom Plastik Besar", "c": "Baskom", "e": "🥣", "p": 18000, "d": "Serbaguna untuk dapur dan mencuci.", "bg": "#d9f2e1"}, {"id": 6, "n": "Baskom Set 3 Ukuran", "c": "Baskom", "e": "🥣", "p": 32000, "d": "Tiga ukuran, bisa disusun hemat tempat.", "bg": "#e7defa"}, {"id": 7, "n": "Gayung Plastik Gagang Panjang", "c": "Gayung", "e": "🥄", "p": 8000, "d": "Ringan dan nyaman digenggam.", "bg": "#cdeff5"}, {"id": 8, "n": "Gayung Mandi Motif", "c": "Gayung", "e": "🥄", "p": 10000, "d": "Warna cerah, tahan lama.", "bg": "#fcebb4"}];

// Jalankan SEKALI dari editor untuk membuat sheet dan mengisi produk awal
function setup(){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  const p=ss.getSheetByName(SHEET_PRODUK)||ss.insertSheet(SHEET_PRODUK);
  if(p.getLastRow()===0){
    p.appendRow(["id","nama","kategori","emoji","harga","deskripsi","aktif"]);
    SEED.forEach(x=>p.appendRow([x.id,x.n,x.c,x.e,x.p,x.d,true]));
  }
  const o=ss.getSheetByName(SHEET_PESANAN)||ss.insertSheet(SHEET_PESANAN);
  if(o.getLastRow()===0)o.appendRow(["Waktu","Kode","Nama","WhatsApp","Alamat","Metode","Item","Total","Status","Lunas"]);
}

function json_(obj){
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e){
  const a=(e.parameter&&e.parameter.action)||"";
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  if(a==="products"){
    const rows=ss.getSheetByName(SHEET_PRODUK).getDataRange().getValues().slice(1);
    const bg=[["#ffd3dc","#ffeef1"],["#c6efe6","#eafaf6"],["#d8d2ff","#f1efff"],["#ffe7b0","#fff6dc"]];
    const products=rows.filter(r=>r[6]===true||String(r[6]).toUpperCase()==="TRUE")
      .map(r=>({id:r[0],n:r[1],c:r[2],e:r[3],p:Number(r[4]),d:r[5]}));
    return json_({ok:true,products:products});
  }
  if(a==="track"){
    const code=String(e.parameter.code||"").toUpperCase().trim();
    const rows=ss.getSheetByName(SHEET_PESANAN).getDataRange().getValues().slice(1);
    const r=rows.find(x=>String(x[1]).toUpperCase()===code);
    if(!r)return json_({ok:false,error:"Kode pesanan tidak ditemukan"});
    return json_({ok:true,order:{code:r[1],nm:r[2],it:r[6],t:r[7],s:STATUS.indexOf(r[8]),paid:r[9]===true}});
  }
  return json_({ok:true,store:"Claire"});
}

function doPost(e){
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const body=JSON.parse(e.postData.contents);
    if(body.action!=="save")return json_({ok:false,error:"Aksi tidak dikenal"});
    const o=body.order;
    const sh=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_PESANAN);
    const data=sh.getDataRange().getValues();
    const idx=data.findIndex((r,i)=>i>0&&r[1]===o.code);
    const items=o.it.map(i=>i.q+"x "+i.n).join(", ");
    const status=STATUS[o.s]||STATUS[0];
    if(idx>0){
      sh.getRange(idx+1,9,1,2).setValues([[status,!!o.paid]]);
    }else{
      sh.appendRow([new Date(),o.code,o.nm,"'"+o.hp,o.al,o.pay.toUpperCase(),items,o.t,status,!!o.paid]);
    }
    return json_({ok:true});
  }catch(err){
    return json_({ok:false,error:String(err)});
  }finally{
    lock.releaseLock();
  }
}
