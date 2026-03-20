// =====================================================
// OGA Warehouse Pro v2.1 — Application Logic
// =====================================================

// ===== DATA STORE =====
var DB = {
  warehouses: [], products: [], categories: [], customers: [],
  movements: [], printJobs: [], barcodeTemplates: [], printers: [], users: [],
  config: {
    source: 'local', gasUrl: '', sheetId: '1_MOnjdK7jOOJz8LElBFZaQbH6-nYHApI2dpuyrU0iFE',
    apiKey: '', secret: '', sqlHost: 'localhost', sqlPort: '3306',
    sqlDb: 'oga_warehouse', sqlUser: 'root', sqlPass: '', company: 'OGA International Co., Ltd.'
  }
};
var currentUser = null;
var editId = null;
var printQueue = [];

// ===== SAMPLE DATA =====
function loadSampleData() {
  DB.warehouses = [
    { id:'wh1', code:'WH-BKK-01', name:'คลังสินค้ากรุงเทพ (สำนักงานใหญ่)', province:'กรุงเทพมหานคร', capacity:5000, manager:'คุณสมชาย มั่งมี', phone:'02-123-4567', address:'123 ถ.สุขุมวิท แขวงคลองเตย กรุงเทพฯ 10110', status:'active' },
    { id:'wh2', code:'WH-CBR-01', name:'คลังสินค้าชลบุรี', province:'ชลบุรี', capacity:8000, manager:'คุณวิภา สุขใจ', phone:'038-765-4321', address:'456 นิคมอุตสาหกรรมอมตะนคร จ.ชลบุรี 20000', status:'active' },
    { id:'wh3', code:'WH-CNX-01', name:'คลังสินค้าเชียงใหม่', province:'เชียงใหม่', capacity:3000, manager:'คุณธนา พงศ์ไพบูลย์', phone:'053-111-2222', address:'789 ถ.เชียงใหม่-ลำพูน จ.เชียงใหม่ 50000', status:'active' },
    { id:'wh4', code:'WH-KKN-01', name:'คลังสินค้าขอนแก่น', province:'ขอนแก่น', capacity:4000, manager:'คุณประพันธ์ ศรีวิไล', phone:'043-333-4444', address:'101 ถ.มิตรภาพ จ.ขอนแก่น 40000', status:'active' }
  ];
  DB.categories = [
    { id:'cat1', code:'CAT-ELEC', name:'อะไหล่อิเล็กทรอนิกส์', description:'ชิ้นส่วนอิเล็กทรอนิกส์', status:'active' },
    { id:'cat2', code:'CAT-MECH', name:'อะไหล่เครื่องจักรกล', description:'อะไหล่เครื่องจักรกลและชิ้นส่วนอุตสาหกรรม', status:'active' },
    { id:'cat3', code:'CAT-FMCG', name:'สินค้าอุปโภคบริโภค', description:'Fast Moving Consumer Goods', status:'active' },
    { id:'cat4', code:'CAT-RAW',  name:'วัตถุดิบและวัสดุก่อสร้าง', description:'วัตถุดิบทุกประเภท', status:'active' },
    { id:'cat5', code:'CAT-PKG',  name:'บรรจุภัณฑ์และหีบห่อ', description:'บรรจุภัณฑ์สำหรับสินค้า', status:'active' }
  ];
  DB.products = [
    { id:'p1', sku:'8851234567890', name:'สายเคเบิล UTP Cat6',      category_id:'cat1', warehouse_id:'wh1', quantity:250, min_stock:50,   cost_price:450,   selling_price:650,   unit:'box',   location:'A-01-01', barcode:'8851234567890', supplier:'บริษัท สายสัญญาณ จำกัด', expiry_date:'2027-03-18', lot_control:'LOT1', serial_control:'SR01', status:'active' },
    { id:'p2', sku:'885123400000',  name:'มอเตอร์ไฟฟ้า 3HP',        category_id:'cat2', warehouse_id:'wh2', quantity:15,  min_stock:5,    cost_price:12000, selling_price:16500, unit:'piece', location:'B-02-03', barcode:'885123400000', supplier:'บริษัท เอ็นจิเนียริ่ง จำกัด', expiry_date:'2027-03-18', lot_control:'LOT2', serial_control:'SR02', status:'active' },
    { id:'p3', sku:'FMCG-001',      name:'น้ำยาทำความสะอาด 5L',    category_id:'cat3', warehouse_id:'wh1', quantity:500, min_stock:100,  cost_price:85,    selling_price:150,   unit:'pack',  location:'C-01-02', barcode:'8851234000003', supplier:'', expiry_date:'2027-03-18', lot_control:'LOT3', serial_control:'', status:'active' },
    { id:'p4', sku:'RAW-001',       name:'เหล็กเส้น SR24 ขนาด 12มม.', category_id:'cat4', warehouse_id:'wh3', quantity:5000,min_stock:1000, cost_price:22,    selling_price:28,    unit:'kg',    location:'D-01-01', barcode:'8851234000004', supplier:'', expiry_date:'', lot_control:'LOT4', serial_control:'', status:'active' },
    { id:'p5', sku:'PKG-001',       name:'กล่องกระดาษลูกฟูก 30x40', category_id:'cat5', warehouse_id:'wh4', quantity:2000,min_stock:500,  cost_price:12,    selling_price:20,    unit:'piece', location:'E-01-01', barcode:'8851234000005', supplier:'', expiry_date:'', lot_control:'', serial_control:'', status:'active' },
    { id:'p6', sku:'ELEC-002',      name:'สวิตช์ไฟ Panasonic',       category_id:'cat1', warehouse_id:'wh1', quantity:3,   min_stock:20,   cost_price:120,   selling_price:190,   unit:'piece', location:'A-02-01', barcode:'8851234000006', supplier:'', expiry_date:'', lot_control:'', serial_control:'', status:'active' },
    { id:'p7', sku:'MECH-002',      name:'ตลับลูกปืน SKF 6205',      category_id:'cat2', warehouse_id:'wh2', quantity:80,  min_stock:20,   cost_price:350,   selling_price:550,   unit:'piece', location:'B-03-02', barcode:'8851234000007', supplier:'', expiry_date:'', lot_control:'LOT7', serial_control:'', status:'active' },
    { id:'p8', sku:'FMCG-002',      name:'ถุงมือยาง ไซส์ M (กล่อง)', category_id:'cat3', warehouse_id:'wh3', quantity:150, min_stock:30,   cost_price:180,   selling_price:280,   unit:'box',   location:'C-02-01', barcode:'8851234000008', supplier:'', expiry_date:'', lot_control:'LOT8', serial_control:'', status:'active' }
  ];
  DB.customers = [
    { id:'cu1', customer_code:'CUST-001', name:'บริษัท ไทยอุตสาหกรรม จำกัด (มหาชน)', type:'company', contact_person:'คุณสมศักดิ์', phone:'02-888-9999', email:'contact@thaiindustry.co.th', province:'กรุงเทพมหานคร', credit_term:30, status:'active' },
    { id:'cu2', customer_code:'CUST-002', name:'ห้างหุ้นส่วนจำกัด เอสเอ็น ซัพพลาย', type:'company', contact_person:'คุณวรรณา', phone:'038-555-6666', email:'info@snsupply.com', province:'ชลบุรี', credit_term:45, status:'active' },
    { id:'cu3', customer_code:'CUST-003', name:'องค์การบริหารส่วนตำบลบ้านใหม่', type:'government', contact_person:'คุณสุชาติ', phone:'053-222-3333', email:'', province:'เชียงใหม่', credit_term:60, status:'active' },
    { id:'cu4', customer_code:'CUST-004', name:'สหกรณ์การเกษตรท่าเกวียน', type:'cooperative', contact_person:'คุณประยุทธ์', phone:'043-777-8888', email:'', province:'ขอนแก่น', credit_term:30, status:'active' }
  ];
  DB.movements = [
    { id:'mv1', reference_no:'RCV-2026-001', type:'receive',      product_id:'p1', warehouse_id:'wh1', quantity:100, lot_control:'LOT1', serial_control:'SR01', expiry_date:'2027-03-18', notes:'รับสินค้าจากซัพพลายเออร์', status:'completed', created_date:'2026-03-18T03:42:58' },
    { id:'mv2', reference_no:'RCV-2026-002', type:'receive',      product_id:'p2', warehouse_id:'wh2', quantity:5,   lot_control:'LOT2', serial_control:'SR02', expiry_date:'2027-03-18', notes:'', status:'completed', created_date:'2026-03-18T03:42:58' },
    { id:'mv3', reference_no:'ISS-2026-001', type:'issue',        product_id:'p3', warehouse_id:'wh1', customer_id:'cu1', quantity:-50, lot_control:'LOT3', notes:'ส่งสินค้าให้ลูกค้า', status:'completed', created_date:'2026-03-18T03:42:58' },
    { id:'mv4', reference_no:'TRF-2026-001', type:'transfer_out', product_id:'p4', warehouse_id:'wh3', to_warehouse:'wh1', quantity:-200, lot_control:'LOT4', notes:'', status:'completed', created_date:'2026-03-18T03:42:58' },
    { id:'mv5', reference_no:'RCV-2026-003', type:'receive',      product_id:'p5', warehouse_id:'wh4', quantity:1000, notes:'', status:'completed', created_date:'2026-03-18T03:42:58' },
    { id:'mv6', reference_no:'ADJ-2026-001', type:'adjust',       product_id:'p6', warehouse_id:'wh1', quantity:-7, notes:'ปรับยอดตามการนับสต็อก', status:'completed', created_date:'2026-03-18T03:42:58' }
  ];
  DB.printJobs = [
    { id:'pj1', product_sku:'8851234567890', product_id:'p1', product_name:'สายเคเบิล UTP Cat6', barcode_type:'CODE128', label_size:'50x30mm', copies:1, lot_control:'LOT1', serial_control:'SR01', expiry_date:'2027-03-18', status:'done', created_date:'2026-03-18T07:20:00' },
    { id:'pj2', product_sku:'8851234567890', product_id:'p1', product_name:'สายเคเบิล UTP Cat6', barcode_type:'QR',      label_size:'50x30mm', copies:1, lot_control:'LOT3', serial_control:'',    expiry_date:'2027-03-18', status:'pending', created_date:'2026-03-18T07:07:28' }
  ];
  DB.barcodeTemplates = [
    { id:'bt1', name:'สติ๊กเกอร์มาตรฐาน 50x30', barcode_type:'CODE128', width_mm:50, height_mm:30, copies_default:1, show_product_name:true, show_sku:true, show_price:false, is_default:true },
    { id:'bt2', name:'QR Code ขนาดใหญ่ 80x80',    barcode_type:'QR',      width_mm:80, height_mm:80, copies_default:1, show_product_name:true, show_sku:true, show_price:true,  is_default:false },
    { id:'bt3', name:'EAN-13 สำหรับขายปลีก',      barcode_type:'EAN13',   width_mm:40, height_mm:25, copies_default:5, show_product_name:false,show_sku:false,show_price:true,  is_default:false }
  ];
  DB.printers = [
    { id:'pc1', name:'KONICA MINOLTA OGA FL3', printer_type:'barcode', connection_type:'network', ip_address:'10.10.10.144', port:'SafeQ-PL1', paper_size:'50x30mm', is_default:true, warehouse_id:'wh1', status:'online' }
  ];
  saveToStorage();
}

// ===== STORAGE =====
function saveToStorage() { try { localStorage.setItem('oga_wm2_db', JSON.stringify(DB)); } catch(e){} }
function loadFromStorage() {
  try { var d = localStorage.getItem('oga_wm2_db'); if(d){ DB = JSON.parse(d); return true; } } catch(e){}
  return false;
}

// ===== UTILS =====
function genId() { return Date.now().toString(36) + Math.random().toString(36).substr(2,5); }
function fmtDate(d) {
  if(!d) return '-';
  try { var dt = new Date(d); if(isNaN(dt.getTime())) return d; return dt.toLocaleDateString('th-TH'); } catch(e){ return d; }
}
function fmtNum(n) { return Number(n||0).toLocaleString('th-TH'); }
function fmtMoney(n) { return '฿'+Number(n||0).toLocaleString('th-TH'); }
function getWarehouseName(id) { var w = DB.warehouses.find(function(x){return x.id===id;}); return w ? w.name : (id||'-'); }
function getCategoryName(id) { var c = DB.categories.find(function(x){return x.id===id;}); return c ? c.name : '-'; }
function getProductName(id) { var p = DB.products.find(function(x){return x.id===id;}); return p ? p.name : '-'; }
function getProductSKU(id) { var p = DB.products.find(function(x){return x.id===id;}); return p ? p.sku : '-'; }
function statusBadge(s) {
  var map = {active:'badge-green',inactive:'badge-gray',online:'badge-green',offline:'badge-gray',completed:'badge-green',pending:'badge-orange',done:'badge-blue'};
  var lbl = {active:'ใช้งาน',inactive:'ปิด',online:'Online',offline:'Offline',completed:'เสร็จ',pending:'รอ',done:'พิมพ์แล้ว'};
  return '<span class="badge '+(map[s]||'badge-gray')+'">'+(lbl[s]||s)+'</span>';
}
function mvIcon(type) {
  var icons = {receive:'📥',issue:'📤',transfer_out:'🔀',transfer_in:'📨',adjust:'✏️'};
  var cls   = {receive:'mv-receive',issue:'mv-issue',transfer_out:'mv-transfer',transfer_in:'mv-transfer',adjust:'mv-adjust'};
  return '<div class="mv-icon '+(cls[type]||'mv-receive')+'">'+(icons[type]||'📦')+'</div>';
}
function mvLabel(type) {
  var map = {receive:'รับเข้า',issue:'จ่ายออก',transfer_out:'โอนออก',transfer_in:'โอนเข้า',adjust:'ปรับยอด'};
  return map[type]||type;
}

// ===== TOAST =====
function showToast(msg, type) {
  type = type || 'info';
  var el = document.createElement('div');
  el.className = 'toast toast-'+type;
  var icons = {success:'✅',error:'❌',info:'ℹ️',warning:'⚠️'};
  el.innerHTML = '<span>'+(icons[type]||'ℹ️')+'</span><span>'+msg+'</span>';
  var container = document.getElementById('toastContainer');
  if(container) container.appendChild(el);
  setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 3500);
}

// ===== MODAL =====
function openModal(id) { var el=document.getElementById(id); if(el) el.classList.add('show'); }
function closeModal(id) { var el=document.getElementById(id); if(el) el.classList.remove('show'); editId=null; }

// ===== LOGIN =====
function doLogin() {
  var email  = document.getElementById('loginEmail').value;
  var pass   = document.getElementById('loginPass').value;
  var source = document.getElementById('loginSource').value;
  if(!email || !pass) { showToast('กรุณากรอกอีเมลและรหัสผ่าน','error'); return; }
  currentUser = { name:'PITAK JUISUMPHUN', email:email, role:'Administrator', initials:'PJ' };
  DB.config.source = source;
  if(!loadFromStorage()) loadSampleData();
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  updateHeader();
  updateDataSourceBadge();
  showPage('dashboard');
}

function doLogout() {
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('app').style.display = 'none';
}

// ===== HEADER =====
function updateHeader() {
  if(!currentUser) return;
  var fields = {sidebarName:currentUser.name, sidebarRole:currentUser.role, sidebarAvatar:currentUser.initials,
    headerAvatar:currentUser.initials, headerName:currentUser.name, headerEmail:currentUser.email, greetName:currentUser.name};
  for(var id in fields){ var el=document.getElementById(id); if(el) el.textContent=fields[id]; }
}
function updateDataSourceBadge() {
  var el  = document.getElementById('dataSourceBadge');
  var lbl = document.getElementById('dataSourceLabel');
  var map = {local:['badge-gray','💾 Local Storage'], sheets:['sheets','📊 Google Sheets'], mysql:['sql','🛢 MySQL'], postgresql:['sql','🐘 PostgreSQL'], mssql:['sql','🪟 SQL Server']};
  var info = map[DB.config.source] || map.local;
  if(el)  el.className = 'data-source-badge ' + info[0];
  if(lbl) lbl.textContent = info[1];
}

// ===== NAVIGATION =====
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  document.querySelectorAll('.nav-item').forEach(function(n){ n.classList.remove('active'); });
  var pg = document.getElementById('page-'+pageId);
  if(pg) pg.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(function(n){
    if(n.getAttribute('onclick') === "showPage('"+pageId+"')") n.classList.add('active');
  });
  var renders = {
    dashboard:       renderDashboard,
    warehouse:       function(){ renderWarehouses(); },
    product:         function(){ populateSelects(); renderProducts(); },
    category:        renderCategories,
    customer:        renderCustomers,
    movement:        renderMovement,
    printJob:        renderPrintJobs,
    barcodeTemplate: renderBarcodeTemplates,
    report:          function(){ renderReportStock(); },
    settings:        renderSettings,
    stockin:         function(){ populateSelects(); renderRecentStockIn(); },
    stockout:        function(){ populateSelects(); renderRecentStockOut(); },
    barcodeDesigner: function(){ populateSelects(); setTimeout(function(){ previewBarcode(); }, 200); }
  };
  if(renders[pageId]) renders[pageId]();
}

// ===== POPULATE SELECTS =====
function populateSelects() {
  var whOpts  = DB.warehouses.map(function(w){ return '<option value="'+w.id+'">'+w.name+'</option>'; }).join('');
  var pOpts   = DB.products.map(function(p){ return '<option value="'+p.id+'">'+p.sku+' - '+p.name+'</option>'; }).join('');
  var catOpts = DB.categories.map(function(c){ return '<option value="'+c.id+'">'+c.name+'</option>'; }).join('');
  var cuOpts  = DB.customers.map(function(c){ return '<option value="'+c.id+'">'+c.name+'</option>'; }).join('');
  function setOpts(id, html, prefix) {
    var el = document.getElementById(id);
    if(el) el.innerHTML = (prefix||'') + html;
  }
  setOpts('si_warehouse',  whOpts,  '<option value="">-- เลือกคลัง --</option>');
  setOpts('so_warehouse',  whOpts,  '<option value="">-- เลือกคลัง --</option>');
  setOpts('so_to_warehouse',whOpts, '<option value="">-- โอนไปคลัง --</option>');
  setOpts('p_warehouse',   whOpts,  '<option value="">-- เลือกคลัง --</option>');
  setOpts('u_warehouse',   whOpts,  '<option value="">ทุกคลัง</option>');
  setOpts('filterWarehouse',whOpts, '<option value="">ทุกคลัง</option>');
  setOpts('si_product',    pOpts,   '<option value="">-- เลือกสินค้า --</option>');
  setOpts('so_product',    pOpts,   '<option value="">-- เลือกสินค้า --</option>');
  setOpts('bc_product',    pOpts,   '<option value="">-- เลือกสินค้า หรือกรอกเอง --</option>');
  setOpts('p_category',    catOpts, '<option value="">-- เลือกหมวด --</option>');
  setOpts('filterCategory',catOpts, '<option value="">ทุกหมวด</option>');
  setOpts('so_customer',   cuOpts,  '<option value="">-- เลือกลูกค้า --</option>');
  var today = new Date().toISOString().split('T')[0];
  var siDate = document.getElementById('si_date'); if(siDate && !siDate.value) siDate.value = today;
  var siRef = document.getElementById('si_ref'); if(siRef && !siRef.value) siRef.value = 'RCV-'+new Date().getFullYear()+'-'+String(DB.movements.length+1).padStart(3,'0');
  var soRef = document.getElementById('so_ref'); if(soRef && !soRef.value) soRef.value = 'ISS-'+new Date().getFullYear()+'-'+String(DB.movements.length+1).padStart(3,'0');
}

// ===== DASHBOARD =====
function renderDashboard() {
  var totalValue = DB.products.reduce(function(a,p){ return a+(p.quantity*(p.cost_price||0)); }, 0);
  var lowStock   = DB.products.filter(function(p){ return p.quantity <= p.min_stock && p.min_stock > 0; });
  var stats = [
    {icon:'🏭', val:DB.warehouses.length, label:'คลังสินค้า', cls:'sc1'},
    {icon:'📦', val:DB.products.length,   label:'สินค้าทั้งหมด', cls:'sc2'},
    {icon:'👥', val:DB.customers.length,  label:'ลูกค้า', cls:'sc3'},
    {icon:'🔄', val:DB.movements.length,  label:'เคลื่อนไหว', cls:'sc4'},
    {icon:'⚠️', val:lowStock.length,      label:'สต็อกต่ำ', cls:'sc5'},
    {icon:'💰', val:fmtMoney(totalValue), label:'มูลค่ารวม', cls:'sc6'}
  ];
  var sg = document.getElementById('statGrid');
  if(sg) sg.innerHTML = stats.map(function(s){ return '<div class="stat-card '+s.cls+'" onclick=""><div class="stat-icon">'+s.icon+'</div><div class="stat-value">'+s.val+'</div><div class="stat-label">'+s.label+'</div></div>'; }).join('');
  // Bar chart
  var whData = DB.warehouses.map(function(w){
    return { name:w.name.replace('คลังสินค้า','').trim().substring(0,8), qty:DB.products.filter(function(p){return p.warehouse_id===w.id;}).reduce(function(a,p){return a+p.quantity;},0) };
  });
  var maxQty = Math.max.apply(null, whData.map(function(w){return w.qty;}));
  maxQty = maxQty || 1;
  var wc = document.getElementById('warehouseChart');
  if(wc) wc.innerHTML = whData.map(function(w){
    return '<div class="bar-group"><div class="bar-val">'+fmtNum(w.qty)+'</div><div class="bar" style="height:'+Math.max((w.qty/maxQty)*140,4)+'px;background:linear-gradient(180deg,#FF9500,#E8A020)"></div><div class="bar-label">'+w.name+'</div></div>';
  }).join('');
  // Recent movement
  var recent = DB.movements.slice().reverse().slice(0,6);
  var rm = document.getElementById('recentMovement');
  if(rm) rm.innerHTML = recent.map(function(m){
    var isPos = m.quantity > 0;
    return '<div class="mv-item">'+mvIcon(m.type)+'<div class="mv-info"><h4>'+(getProductName(m.product_id)||'-')+'</h4><p>'+mvLabel(m.type)+' • '+(m.reference_no||'')+'</p></div><div><div class="mv-qty '+(isPos?'pos':'neg')+'">'+(isPos?'+':'')+fmtNum(m.quantity)+'</div><div class="mv-time">'+fmtDate(m.created_date)+'</div></div></div>';
  }).join('') || '<div class="empty-state"><div class="empty-icon">📭</div><p>ยังไม่มีการเคลื่อนไหว</p></div>';
  // Low stock
  var ll = document.getElementById('lowStockList');
  if(ll) ll.innerHTML = lowStock.slice(0,5).map(function(p){
    return '<div class="mv-item"><span style="font-size:20px">⚠️</span><div class="mv-info"><h4>'+p.name+'</h4><p>คลัง: '+getWarehouseName(p.warehouse_id)+'</p></div><div style="text-align:right"><div class="mv-qty neg">'+fmtNum(p.quantity)+'</div><div class="mv-time">Min: '+p.min_stock+'</div></div></div>';
  }).join('') || '<div style="padding:16px;color:var(--text3);text-align:center;font-size:13px">✅ ไม่มีสินค้าสต็อกต่ำ</div>';
  // Expiry
  var now = new Date();
  var soon = DB.products.filter(function(p){return p.expiry_date;}).map(function(p){
    return Object.assign({}, p, {daysLeft:Math.ceil((new Date(p.expiry_date)-now)/(1000*60*60*24))});
  }).filter(function(p){return p.daysLeft<=90;}).sort(function(a,b){return a.daysLeft-b.daysLeft;});
  var el2 = document.getElementById('expiryList');
  if(el2) el2.innerHTML = soon.slice(0,5).map(function(p){
    return '<div class="mv-item"><span style="font-size:20px">'+(p.daysLeft<30?'🔴':'🟡')+'</span><div class="mv-info"><h4>'+p.name+'</h4><p>LOT: '+(p.lot_control||'-')+'</p></div><div style="text-align:right"><div class="mv-qty '+(p.daysLeft<30?'neg':'')+'">เหลือ '+p.daysLeft+' วัน</div><div class="mv-time">'+fmtDate(p.expiry_date)+'</div></div></div>';
  }).join('') || '<div style="padding:16px;color:var(--text3);text-align:center;font-size:13px">✅ ไม่มีสินค้าใกล้หมดอายุ</div>';
}

// ===== WAREHOUSES =====
function renderWarehouses() {
  var el = document.getElementById('warehouseCount'); if(el) el.textContent = DB.warehouses.length;
  var tb = document.getElementById('warehouseTable');
  if(!tb) return;
  tb.innerHTML = DB.warehouses.map(function(w){
    return '<tr><td><span class="tag">'+w.code+'</span></td><td><strong>'+w.name+'</strong></td><td>'+w.province+'</td><td>'+(w.manager||'-')+'</td><td>'+fmtNum(w.capacity)+'</td><td>'+statusBadge(w.status)+'</td><td class="td-action"><div class="inline-actions"><button class="btn btn-ghost btn-xs" onclick="editWarehouse(\''+w.id+'\')">✏️ แก้ไข</button><button class="btn btn-danger btn-xs" onclick="deleteItem(\'warehouses\',\''+w.id+'\',renderWarehouses)">🗑</button></div></td></tr>';
  }).join('') || '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text3)">ไม่มีข้อมูล</td></tr>';
}
function editWarehouse(id) {
  var w = DB.warehouses.find(function(x){return x.id===id;}); if(!w) return; editId=id;
  var fields = {wh_code:'code',wh_name:'name',wh_province:'province',wh_cap:'capacity',wh_manager:'manager',wh_phone:'phone',wh_address:'address'};
  for(var fid in fields){ var el=document.getElementById(fid); if(el) el.value=w[fields[fid]]||''; }
  var t = document.getElementById('modalWarehouseTitle'); if(t) t.textContent='แก้ไขคลังสินค้า';
  openModal('modalWarehouse');
}
function saveWarehouse() {
  var data = {
    code:g('wh_code'), name:g('wh_name'), province:g('wh_province'),
    capacity:parseInt(g('wh_cap'))||0, manager:g('wh_manager'),
    phone:g('wh_phone'), address:g('wh_address'), status:'active'
  };
  if(!data.code||!data.name){ showToast('กรุณากรอกรหัสและชื่อคลัง','error'); return; }
  upsertRecord('warehouses', data);
  saveToStorage(); closeModal('modalWarehouse'); renderWarehouses();
  showToast('บันทึกคลังสินค้าแล้ว','success'); syncToGAS('warehouses');
  var t=document.getElementById('modalWarehouseTitle'); if(t) t.textContent='เพิ่มคลังสินค้า';
}

// ===== PRODUCTS =====
function renderProducts() {
  var filterWh  = (document.getElementById('filterWarehouse')||{}).value||'';
  var filterCat = (document.getElementById('filterCategory')||{}).value||'';
  var list = DB.products.filter(function(p){
    return (!filterWh || p.warehouse_id===filterWh) && (!filterCat || p.category_id===filterCat);
  });
  var el = document.getElementById('productCount'); if(el) el.textContent=list.length;
  var tb = document.getElementById('productTable'); if(!tb) return;
  tb.innerHTML = list.map(function(p){
    return '<tr><td><code style="font-size:11px">'+p.sku+'</code></td><td><strong>'+p.name+'</strong></td><td><span class="badge badge-purple" style="font-size:10px">'+getCategoryName(p.category_id)+'</span></td><td style="font-size:11px">'+getWarehouseName(p.warehouse_id)+'</td><td><strong style="color:'+(p.quantity<=p.min_stock?'var(--danger)':'var(--text)')+'">'+fmtNum(p.quantity)+'</strong> '+(p.unit||'')+'</td><td style="font-size:11px">'+(p.expiry_date?fmtDate(p.expiry_date):'-')+'</td><td>'+(p.lot_control?'<span class="tag">'+p.lot_control+'</span>':'-')+'</td><td>'+(p.serial_control?'<span class="tag">'+p.serial_control+'</span>':'-')+'</td><td>'+fmtMoney(p.selling_price)+'</td><td>'+statusBadge(p.status)+'</td><td class="td-action"><div class="inline-actions"><button class="btn btn-info btn-xs" onclick="printProductBarcode(\''+p.id+'\')">🖨</button><button class="btn btn-ghost btn-xs" onclick="editProduct(\''+p.id+'\')">✏️</button><button class="btn btn-danger btn-xs" onclick="deleteItem(\'products\',\''+p.id+'\',renderProducts)">🗑</button></div></td></tr>';
  }).join('') || '<tr><td colspan="11" style="text-align:center;padding:24px;color:var(--text3)">ไม่มีข้อมูลสินค้า</td></tr>';
}
function editProduct(id) {
  var p = DB.products.find(function(x){return x.id===id;}); if(!p) return; editId=id;
  s('p_sku',p.sku); s('p_name',p.name); s('p_barcode',p.barcode||''); s('p_supplier',p.supplier||''); s('p_unit',p.unit||''); s('p_location',p.location||'');
  s('p_cost',p.cost_price||0); s('p_price',p.selling_price||0); s('p_min',p.min_stock||0);
  s('p_category',p.category_id||''); s('p_warehouse',p.warehouse_id||''); s('p_status',p.status||'active');
  s('p_expiry',p.expiry_date||''); s('p_lot',p.lot_control||''); s('p_desc',p.description||'');
  var lc=document.getElementById('p_lot_ctrl'); if(lc) lc.checked=!!p.lot_control;
  var sc=document.getElementById('p_serial_ctrl'); if(sc) sc.checked=!!p.serial_control;
  var t=document.getElementById('modalProductTitle'); if(t) t.textContent='แก้ไขสินค้า';
  openModal('modalProduct');
}
function saveProduct() {
  var data = {
    sku:g('p_sku'), name:g('p_name'), barcode:g('p_barcode'), category_id:g('p_category'),
    warehouse_id:g('p_warehouse'), supplier:g('p_supplier'), cost_price:parseFloat(g('p_cost'))||0,
    selling_price:parseFloat(g('p_price'))||0, min_stock:parseInt(g('p_min'))||0, unit:g('p_unit'),
    location:g('p_location'), expiry_date:g('p_expiry'), description:g('p_desc'), status:g('p_status'),
    lot_control: (document.getElementById('p_lot_ctrl')||{}).checked ? g('p_lot') : '',
    serial_control: (document.getElementById('p_serial_ctrl')||{}).checked ? 'YES' : '',
    quantity: editId ? (DB.products.find(function(x){return x.id===editId;})||{}).quantity||0 : 0
  };
  if(!data.sku||!data.name){ showToast('กรุณากรอก SKU และชื่อสินค้า','error'); return; }
  upsertRecord('products', data);
  saveToStorage(); closeModal('modalProduct'); renderProducts();
  showToast('บันทึกสินค้าแล้ว','success'); syncToGAS('products');
  var t=document.getElementById('modalProductTitle'); if(t) t.textContent='เพิ่มสินค้า';
}
function printProductBarcode(id) {
  var p = DB.products.find(function(x){return x.id===id;}); if(!p) return;
  s('bc_product', id); fillBarcodeProduct(); showPage('barcodeDesigner');
}
function exportProducts() {
  var rows = ['SKU,ชื่อสินค้า,หมวดหมู่,คลัง,จำนวน,ราคา,LOT,Expiry'].concat(
    DB.products.map(function(p){ return '"'+p.sku+'","'+p.name+'","'+getCategoryName(p.category_id)+'","'+getWarehouseName(p.warehouse_id)+'",'+p.quantity+','+p.selling_price+',"'+(p.lot_control||'')+'","'+(p.expiry_date||'')+'"'; })
  );
  downloadCSV(rows.join('\n'), 'products.csv');
}

// ===== CATEGORIES =====
function renderCategories() {
  var el=document.getElementById('categoryCount'); if(el) el.textContent=DB.categories.length;
  var tb=document.getElementById('categoryTable'); if(!tb) return;
  tb.innerHTML = DB.categories.map(function(c){
    return '<tr><td><span class="tag">'+c.code+'</span></td><td><strong>'+c.name+'</strong></td><td style="color:var(--text2)">'+(c.description||'-')+'</td><td>'+statusBadge(c.status)+'</td><td class="td-action"><div class="inline-actions"><button class="btn btn-ghost btn-xs" onclick="editCategory(\''+c.id+'\')">✏️</button><button class="btn btn-danger btn-xs" onclick="deleteItem(\'categories\',\''+c.id+'\',renderCategories)">🗑</button></div></td></tr>';
  }).join('');
}
function editCategory(id) {
  var c=DB.categories.find(function(x){return x.id===id;}); if(!c) return; editId=id;
  s('cat_code',c.code||''); s('cat_name',c.name||''); s('cat_desc',c.description||'');
  openModal('modalCategory');
}
function saveCategory() {
  var data = {code:g('cat_code'),name:g('cat_name'),description:g('cat_desc'),status:'active'};
  if(!data.code||!data.name){ showToast('กรุณากรอกรหัสและชื่อหมวดหมู่','error'); return; }
  upsertRecord('categories', data);
  saveToStorage(); closeModal('modalCategory'); renderCategories(); showToast('บันทึกหมวดหมู่แล้ว','success');
}

// ===== CUSTOMERS =====
function renderCustomers() {
  var el=document.getElementById('customerCount'); if(el) el.textContent=DB.customers.length;
  var tb=document.getElementById('customerTable'); if(!tb) return;
  var typeMap={company:'บริษัท',government:'หน่วยงานรัฐ',cooperative:'สหกรณ์',individual:'บุคคล'};
  tb.innerHTML = DB.customers.map(function(c){
    return '<tr><td><span class="tag">'+c.customer_code+'</span></td><td><strong>'+c.name+'</strong></td><td><span class="badge badge-blue">'+(typeMap[c.type]||c.type)+'</span></td><td>'+(c.contact_person||'-')+'</td><td>'+(c.phone||'-')+'</td><td>'+(c.credit_term||0)+' วัน</td><td>'+statusBadge(c.status)+'</td><td class="td-action"><div class="inline-actions"><button class="btn btn-ghost btn-xs" onclick="editCustomer(\''+c.id+'\')">✏️</button><button class="btn btn-danger btn-xs" onclick="deleteItem(\'customers\',\''+c.id+'\',renderCustomers)">🗑</button></div></td></tr>';
  }).join('');
}
function editCustomer(id) {
  var c=DB.customers.find(function(x){return x.id===id;}); if(!c) return; editId=id;
  s('cu_code',c.customer_code||''); s('cu_name',c.name||''); s('cu_type',c.type||'company');
  s('cu_contact',c.contact_person||''); s('cu_phone',c.phone||''); s('cu_email',c.email||'');
  s('cu_credit',c.credit_term||30); s('cu_tax',c.tax_id||''); s('cu_province',c.province||'');
  openModal('modalCustomer');
}
function saveCustomer() {
  var data = {customer_code:g('cu_code'),name:g('cu_name'),type:g('cu_type'),contact_person:g('cu_contact'),phone:g('cu_phone'),email:g('cu_email'),credit_term:parseInt(g('cu_credit'))||30,tax_id:g('cu_tax'),province:g('cu_province'),status:'active'};
  if(!data.customer_code||!data.name){ showToast('กรุณากรอกรหัสและชื่อลูกค้า','error'); return; }
  upsertRecord('customers', data);
  saveToStorage(); closeModal('modalCustomer'); renderCustomers(); showToast('บันทึกลูกค้าแล้ว','success');
}

// ===== STOCK IN =====
function submitStockIn() {
  var productId   = g('si_product');
  var warehouseId = g('si_warehouse');
  var qty         = parseInt(g('si_qty'))||0;
  var ref         = g('si_ref');
  if(!productId||!warehouseId||qty<=0){ showToast('กรุณากรอกข้อมูลให้ครบถ้วน','error'); return; }
  var mv = { id:genId(), reference_no:ref, type:'receive', product_id:productId, warehouse_id:warehouseId,
    quantity:qty, lot_control:g('si_lot'), serial_control:g('si_serial'), expiry_date:g('si_expiry'),
    notes:g('si_notes'), status:'completed', created_date:new Date().toISOString() };
  DB.movements.push(mv);
  var pi = DB.products.findIndex(function(x){return x.id===productId;});
  if(pi>=0){
    DB.products[pi].quantity = (DB.products[pi].quantity||0) + qty;
    if(mv.lot_control) DB.products[pi].lot_control = mv.lot_control;
    if(mv.serial_control) DB.products[pi].serial_control = mv.serial_control;
    if(mv.expiry_date) DB.products[pi].expiry_date = mv.expiry_date;
  }
  saveToStorage(); showToast('รับสินค้าเข้าสต็อก '+fmtNum(qty)+' หน่วย สำเร็จ!','success');
  clearStockIn(); renderRecentStockIn(); syncToGAS('movements');
}
function clearStockIn() {
  ['si_product','si_warehouse','si_lot','si_serial','si_notes','si_expiry'].forEach(function(id){ s(id,''); });
  s('si_qty',''); s('si_ref','RCV-'+new Date().getFullYear()+'-'+String(DB.movements.length+2).padStart(3,'0'));
}
function renderRecentStockIn() {
  var el=document.getElementById('recentStockIn'); if(!el) return;
  var list=DB.movements.filter(function(m){return m.type==='receive';}).slice().reverse().slice(0,8);
  el.innerHTML=list.map(function(m){
    return '<div class="mv-item">'+mvIcon('receive')+'<div class="mv-info"><h4>'+getProductName(m.product_id)+'</h4><p>'+(m.reference_no||'')+(m.lot_control?' • LOT:'+m.lot_control:'')+'</p></div><div><div class="mv-qty pos">+'+fmtNum(m.quantity)+'</div><div class="mv-time">'+fmtDate(m.created_date)+'</div></div></div>';
  }).join('')||'<div class="empty-state"><div class="empty-icon">📭</div><p>ยังไม่มีการรับสินค้า</p></div>';
}

// ===== STOCK OUT =====
function submitStockOut() {
  var productId   = g('so_product');
  var warehouseId = g('so_warehouse');
  var qty         = parseInt(g('so_qty'))||0;
  var type        = g('so_type');
  if(!productId||!warehouseId||qty<=0){ showToast('กรุณากรอกข้อมูลให้ครบถ้วน','error'); return; }
  var product = DB.products.find(function(x){return x.id===productId;});
  if(product && product.quantity < qty){ showToast('สต็อกไม่พอ! มีเพียง '+fmtNum(product.quantity)+' หน่วย','error'); return; }
  var mv = { id:genId(), reference_no:g('so_ref'), type:type, product_id:productId,
    warehouse_id:warehouseId, customer_id:g('so_customer'), to_warehouse:g('so_to_warehouse'),
    quantity:-qty, lot_control:g('so_lot'), serial_control:g('so_serial'),
    notes:g('so_notes'), status:'completed', created_date:new Date().toISOString() };
  DB.movements.push(mv);
  var pi=DB.products.findIndex(function(x){return x.id===productId;});
  if(pi>=0) DB.products[pi].quantity = Math.max(0,(DB.products[pi].quantity||0)-qty);
  saveToStorage(); showToast('จ่ายสินค้าออก '+fmtNum(qty)+' หน่วย สำเร็จ!','success');
  renderRecentStockOut(); syncToGAS('movements');
}
function renderRecentStockOut() {
  var el=document.getElementById('recentStockOut'); if(!el) return;
  var list=DB.movements.filter(function(m){return ['issue','transfer_out','adjust'].includes(m.type);}).slice().reverse().slice(0,8);
  el.innerHTML=list.map(function(m){
    return '<div class="mv-item">'+mvIcon(m.type)+'<div class="mv-info"><h4>'+getProductName(m.product_id)+'</h4><p>'+(m.reference_no||'')+'</p></div><div><div class="mv-qty neg">'+fmtNum(m.quantity)+'</div><div class="mv-time">'+fmtDate(m.created_date)+'</div></div></div>';
  }).join('')||'<div class="empty-state"><div class="empty-icon">📭</div><p>ยังไม่มีการจ่ายสินค้า</p></div>';
}

// ===== MOVEMENT =====
function renderMovement() {
  var filterType = (document.getElementById('filterMvType')||{}).value||'';
  var list = filterType ? DB.movements.filter(function(m){return m.type===filterType;}) : DB.movements;
  list = list.slice().reverse();
  var el=document.getElementById('movementCount'); if(el) el.textContent=DB.movements.length;
  var tb=document.getElementById('movementTable'); if(!tb) return;
  tb.innerHTML=list.map(function(m){
    return '<tr><td><code style="font-size:11px">'+(m.reference_no||'-')+'</code></td><td>'+mvIcon(m.type)+'<span style="font-size:12px">'+mvLabel(m.type)+'</span></td><td><strong style="font-size:12px">'+getProductName(m.product_id)+'</strong></td><td style="font-size:11px">'+getWarehouseName(m.warehouse_id)+'</td><td><strong style="color:'+(m.quantity>0?'var(--success)':'var(--danger)')+'">'+(m.quantity>0?'+':'')+fmtNum(m.quantity)+'</strong></td><td>'+(m.lot_control?'<span class="tag">'+m.lot_control+'</span>':'-')+'</td><td>'+(m.serial_control?'<span class="tag">'+m.serial_control+'</span>':'-')+'</td><td style="font-size:11px">'+(m.expiry_date?fmtDate(m.expiry_date):'-')+'</td><td style="font-size:11px">'+fmtDate(m.created_date)+'</td><td>'+statusBadge(m.status||'completed')+'</td></tr>';
  }).join('')||'<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--text3)">ไม่มีการเคลื่อนไหว</td></tr>';
}
function exportMovement() {
  var rows=['เลขที่,ประเภท,สินค้า,คลัง,จำนวน,LOT,Serial,Expiry,วันที่'].concat(
    DB.movements.map(function(m){ return '"'+(m.reference_no||'')+'","'+mvLabel(m.type)+'","'+getProductName(m.product_id)+'","'+getWarehouseName(m.warehouse_id)+'",'+m.quantity+',"'+(m.lot_control||'')+'","'+(m.serial_control||'')+'","'+(m.expiry_date||'')+'","'+fmtDate(m.created_date)+'"'; })
  );
  downloadCSV(rows.join('\n'),'stock_movement.csv');
}

// ===== PRINT JOBS =====
function renderPrintJobs() {
  var el=document.getElementById('printJobCount'); if(el) el.textContent=DB.printJobs.length;
  var tb=document.getElementById('printJobTable'); if(!tb) return;
  tb.innerHTML=DB.printJobs.map(function(j){
    return '<tr><td><strong>'+(j.product_name||getProductName(j.product_id))+'</strong></td><td><code style="font-size:11px">'+(j.product_sku||getProductSKU(j.product_id))+'</code></td><td><span class="badge badge-blue">'+(j.barcode_type||'-')+'</span></td><td>'+(j.label_size||'-')+'</td><td>'+(j.copies||1)+'</td><td>'+(j.lot_control?'<span class="tag">'+j.lot_control+'</span>':'-')+'</td><td>'+(j.serial_control?'<span class="tag">'+j.serial_control+'</span>':'-')+'</td><td style="font-size:11px">'+(j.expiry_date?fmtDate(j.expiry_date):'-')+'</td><td>'+statusBadge(j.status)+'</td><td class="td-action"><div class="inline-actions"><button class="btn btn-primary btn-xs" onclick="reprintJob(\''+j.id+'\')">🖨 พิมพ์</button><button class="btn btn-danger btn-xs" onclick="deleteItem(\'printJobs\',\''+j.id+'\',renderPrintJobs)">🗑</button></div></td></tr>';
  }).join('')||'<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--text3)">ไม่มีงานพิมพ์</td></tr>';
}
function reprintJob(id) {
  var j=DB.printJobs.find(function(x){return x.id===id;}); if(!j) return;
  s('bc_type',j.barcode_type||'CODE128'); s('bc_value',j.product_sku||''); s('bc_name',j.product_name||'');
  s('bc_lot',j.lot_control||''); s('bc_serial',j.serial_control||''); s('bc_expiry',j.expiry_date||''); s('bc_copies',j.copies||1);
  showPage('barcodeDesigner');
}

// ===== BARCODE TEMPLATES =====
function renderBarcodeTemplates() {
  var el=document.getElementById('templateCount'); if(el) el.textContent=DB.barcodeTemplates.length;
  var tb=document.getElementById('barcodeTemplateTable'); if(!tb) return;
  tb.innerHTML=DB.barcodeTemplates.map(function(t){
    return '<tr><td><strong>'+t.name+'</strong></td><td><span class="badge badge-blue">'+t.barcode_type+'</span></td><td>'+t.width_mm+'×'+t.height_mm+' มม.</td><td>'+t.copies_default+'</td><td>'+(t.is_default?'<span class="badge badge-green">✓ Default</span>':'-')+'</td><td class="td-action"><div class="inline-actions"><button class="btn btn-ghost btn-xs" onclick="useTemplate(\''+t.id+'\')">ใช้งาน</button><button class="btn btn-danger btn-xs" onclick="deleteItem(\'barcodeTemplates\',\''+t.id+'\',renderBarcodeTemplates)">🗑</button></div></td></tr>';
  }).join('');
}
function useTemplate(id) {
  var t=DB.barcodeTemplates.find(function(x){return x.id===id;}); if(!t) return;
  s('bc_type',t.barcode_type); s('bc_size',t.width_mm+'x'+t.height_mm); s('bc_copies',t.copies_default);
  var sn=document.getElementById('bc_showName'); if(sn) sn.checked=t.show_product_name;
  var ss=document.getElementById('bc_showSku'); if(ss) ss.checked=t.show_sku;
  var sp=document.getElementById('bc_showPrice'); if(sp) sp.checked=t.show_price;
  showPage('barcodeDesigner');
}

// ===== BARCODE DESIGNER =====
function fillBarcodeProduct() {
  var id = g('bc_product');
  if (!id) return;
  var p = DB.products.find(function(x){ return x.id === id; });
  if (!p) return;
  // BUG FIX: ใช้ field 'barcode' เป็น barcode value ที่จะพิมพ์
  // ถ้า barcode field ว่างเปล่า ให้ fallback ไป sku (ซึ่ง user กรอกเลขบาร์โค้ดจริง)
  var barcodeVal = '';
  if (p.barcode && String(p.barcode).trim()) {
    barcodeVal = String(p.barcode).trim();
  } else if (p.sku && String(p.sku).trim()) {
    barcodeVal = String(p.sku).trim();
  }
  s('bc_value',  barcodeVal);
  s('bc_name',   p.name          || '');
  s('bc_price',  p.selling_price || '');
  s('bc_lot',    p.lot_control   || '');
  s('bc_serial', p.serial_control|| '');
  s('bc_expiry', p.expiry_date   || '');
  previewBarcode();
}

// ===== BARCODE RENDER ENGINE (Print-safe: data URL approach) =====
function getBarcodeParams() {
  return {
    type:      g('bc_type')||'CODE128',
    value:     g('bc_value')||'8851234567890',
    name:      g('bc_name')||'',
    price:     g('bc_price')||'',
    lot:       g('bc_lot')||'',
    serial:    g('bc_serial')||'',
    expiry:    g('bc_expiry')||'',
    showName:  !!(document.getElementById('bc_showName')||{}).checked,
    showSku:   !!(document.getElementById('bc_showSku')||{checked:true}).checked,
    showPrice: !!(document.getElementById('bc_showPrice')||{}).checked,
    showLot:   !!(document.getElementById('bc_showLot')||{}).checked,
    showSerial:!!(document.getElementById('bc_showSerial')||{}).checked,
    showExpiry:!!(document.getElementById('bc_showExpiry')||{}).checked,
    copies:    parseInt(g('bc_copies'))||1,
    size:      g('bc_size')||'50x30'
  };
}

// ── QR Code generator (self-contained, no CDN needed) ───────────────
// Minimal QR encoder ported to vanilla JS — supports alphanumeric + byte mode
// =====================================================================
// BARCODE ENGINE v3 — Production-grade, scan-safe
// ─────────────────────────────────────────────────────────────────────
// Strategy:
//   QR  → qrcode.js (CDN) with fallback to qrcodegen WASM-free port
//   Linear → JsBarcode renders to SVG → we rasterize to high-res Canvas
//            so the exported PNG is crisp enough for any scanner
// =====================================================================

// ── 1. EAN / UPC checksum utilities ──────────────────────────────────

/** Compute EAN/UPC check digit from N-1 digits (returned as string of N digits) */
function eanCheckDigit(digits) {
  // digits = string of 12 chars (EAN-13) or 7 chars (EAN-8)
  var weights = digits.length === 12 ? [1,3,1,3,1,3,1,3,1,3,1,3] : [3,1,3,1,3,1,3];
  var sum = 0;
  for (var i = 0; i < digits.length; i++) sum += parseInt(digits[i], 10) * weights[i];
  return String((10 - sum % 10) % 10);
}

/** Normalize any input to a valid 13-digit EAN-13 string.
 *  - Input already 13 digits → verify checksum, correct if wrong
 *  - Input 12 digits → append correct check digit
 *  - Shorter → left-pad with zeros to 12, then append check digit
 */
function ean13Normalize(value) {
  var d = (value || '').replace(/\D/g, '');
  if (d.length > 13) d = d.substring(0, 13);
  if (d.length === 13) {
    // Verify & fix last digit
    var correct = eanCheckDigit(d.substring(0, 12));
    return d.substring(0, 12) + correct;
  }
  // Pad to 12, then add check
  while (d.length < 12) d = '0' + d;
  return d + eanCheckDigit(d);
}

/** Normalize any input to a valid 8-digit EAN-8 string. */
function ean8Normalize(value) {
  var d = (value || '').replace(/\D/g, '');
  if (d.length > 8) d = d.substring(0, 8);
  if (d.length === 8) {
    var correct = eanCheckDigit(d.substring(0, 7));
    return d.substring(0, 7) + correct;
  }
  while (d.length < 7) d = '0' + d;
  return d + eanCheckDigit(d);
}

/** Normalize ITF-14 to exactly 14 digits */
function itf14Normalize(value) {
  var d = (value || '').replace(/\D/g, '');
  while (d.length < 13) d = '0' + d;
  if (d.length > 14) d = d.substring(0, 14);
  if (d.length === 14) return d;
  // d.length === 13 → compute check digit using EAN weights for 13 digits
  var weights = [3,1,3,1,3,1,3,1,3,1,3,1,3];
  var sum = 0;
  for (var i = 0; i < 13; i++) sum += parseInt(d[i], 10) * weights[i];
  return d + String((10 - sum % 10) % 10);
}

// ── 2. SVG → high-resolution Canvas PNG ──────────────────────────────
// Rasterizing SVG → Canvas at 4× scale gives ~300 dpi equivalent for print

function svgToHighResPNG(svgStr, targetWidthPx, targetHeightPx) {
  return new Promise(function(resolve, reject) {
    try {
      var scale   = 4; // 4× oversampling → sharp on any printer/screen
      var w = (targetWidthPx  || 400) * scale;
      var h = (targetHeightPx || 120) * scale;

      var blob = new Blob([svgStr], {type: 'image/svg+xml;charset=utf-8'});
      var url  = URL.createObjectURL(blob);
      var img  = new Image();

      img.onload = function() {
        var canvas = document.createElement('canvas');
        canvas.width  = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        // White background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = function() {
        URL.revokeObjectURL(url);
        reject(new Error('SVG rasterization failed'));
      };
      img.src = url;
    } catch(e) {
      reject(e);
    }
  });
}

// ── 3. JsBarcode → SVG → high-res PNG ────────────────────────────────

function linearBarcodeToDataURL(format, value, opts) {
  opts = opts || {};
  return new Promise(function(resolve, reject) {
    if (typeof JsBarcode === 'undefined') {
      reject(new Error('JsBarcode ยังไม่โหลด กรุณารีเฟรชหน้า'));
      return;
    }
    try {
      var valid = true;
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

      JsBarcode(svg, value, {
        format:        format,
        width:         opts.width      || 2.5,   // module width (px)
        height:        opts.height     || 80,    // bar height (px) — taller = easier to scan
        displayValue:  false,
        margin:        opts.margin     || 10,    // quiet zone in px
        background:    '#ffffff',
        lineColor:     '#000000',
        flat:          false,
        valid: function(v) { valid = v; }
      });

      if (!valid) {
        reject(new Error('ค่าบาร์โค้ดไม่ถูกต้องสำหรับ format ' + format + ': "' + value + '"'));
        return;
      }

      // Get rendered SVG dimensions
      var svgStr = new XMLSerializer().serializeToString(svg);
      var wAttr  = parseInt(svg.getAttribute('width')  || '400', 10) || 400;
      var hAttr  = parseInt(svg.getAttribute('height') || '120', 10) || 120;

      svgToHighResPNG(svgStr, wAttr, hAttr).then(resolve).catch(reject);

    } catch(e) {
      reject(new Error('JsBarcode error: ' + e.message));
    }
  });
}

// ── 4. QR Code — use qrcodejs (CDN) with canvas-based output ─────────
// qrcodejs exports window.QRCode
// We render into a hidden div → canvas → PNG data URL

function qrToDataURL(value) {
  return new Promise(function(resolve, reject) {
    try {
      // Check if QRCode library loaded
      if (typeof window.QRCode === 'undefined') {
        reject(new Error('QRCode library ยังไม่โหลด กรุณารีเฟรชหน้า'));
        return;
      }

      var container = document.createElement('div');
      container.style.cssText = 'position:absolute;left:-9999px;top:-9999px;';
      document.body.appendChild(container);

      // qrcodejs renders to <canvas> when CorrectLevel is set
      var qr = new window.QRCode(container, {
        text:          value || 'QR',
        width:         256,
        height:        256,
        colorDark:     '#000000',
        colorLight:    '#ffffff',
        correctLevel:  window.QRCode.CorrectLevel.M
      });

      // qrcodejs renders async via setTimeout(0)
      setTimeout(function() {
        try {
          var canvas = container.querySelector('canvas');
          if (!canvas) {
            // fallback: use the img element
            var qrImg = container.querySelector('img');
            if (qrImg && qrImg.src) {
              document.body.removeChild(container);
              resolve(qrImg.src);
              return;
            }
            document.body.removeChild(container);
            reject(new Error('QRCode canvas ไม่พบ'));
            return;
          }
          // Upscale to 512×512 for crisp print
          var hi = document.createElement('canvas');
          hi.width = hi.height = 512;
          var ctx = hi.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, 512, 512);
          ctx.imageSmoothingEnabled = false; // pixel-perfect upscale
          ctx.drawImage(canvas, 0, 0, 512, 512);
          document.body.removeChild(container);
          resolve(hi.toDataURL('image/png'));
        } catch(e2) {
          try { document.body.removeChild(container); } catch(_){}
          reject(e2);
        }
      }, 120);

    } catch(e) {
      reject(new Error('QRCode error: ' + e.message));
    }
  });
}

// ── 5. Main dispatcher ────────────────────────────────────────────────

function renderBarcodeToDataURL(type, value) {
  value = (value || '').trim();

  if (type === 'QR') {
    return qrToDataURL(value);
  }

  // Normalize value per format
  var barcodeValue = value;
  var format       = type;

  switch (type) {
    case 'EAN13':
      barcodeValue = ean13Normalize(value);
      format = 'EAN13';
      break;
    case 'EAN8':
      barcodeValue = ean8Normalize(value);
      format = 'EAN8';
      break;
    case 'ITF':
    case 'ITF14':
      barcodeValue = itf14Normalize(value);
      format = 'ITF14';
      break;
    case 'CODE39':
      // CODE39 supports A-Z 0-9 - . $ / + % SPACE
      barcodeValue = (value || 'CODE39').toUpperCase().replace(/[^A-Z0-9\-\.\$\/\+\%\ ]/g, '');
      if (!barcodeValue) barcodeValue = 'CODE39';
      format = 'CODE39';
      break;
    case 'CODE128':
    default:
      barcodeValue = value || '0000000000';
      format = 'CODE128';
      break;
  }

  return linearBarcodeToDataURL(format, barcodeValue, {width: 2.5, height: 80, margin: 12});
}

function buildLabelHTML(params) {
  return renderBarcodeToDataURL(params.type, params.value).then(function(imgSrc) {
    var sz = (params.size||'50x30').replace('mm','').split('x');
    var wMM = parseInt(sz[0])||50, hMM = parseInt(sz[1])||30;
    var metaParts = [];
    if(params.showLot   && params.lot)    metaParts.push('LOT: '+params.lot);
    if(params.showSerial&& params.serial) metaParts.push('SN: '+params.serial);
    if(params.showExpiry&& params.expiry) metaParts.push('EXP: '+fmtDate(params.expiry));
    var inner = '';
    if(params.showName && params.name) inner += '<div class="pl-name">'+params.name+'</div>';
    inner += '<img src="'+imgSrc+'" alt="barcode" style="max-width:'+(wMM-4)+'mm;height:auto">';
    if(params.showSku)                 inner += '<div class="pl-sku">'+params.value+'</div>';
    if(params.showPrice && params.price) inner += '<div class="pl-price">฿'+parseFloat(params.price).toLocaleString()+'</div>';
    if(metaParts.length)               inner += '<div class="pl-meta">'+metaParts.join('<br>')+'</div>';
    return '<div class="print-label" style="width:'+wMM+'mm;min-height:'+hMM+'mm">'+inner+'</div>';
  });
}

function previewBarcode() {
  var params = getBarcodeParams();
  var label  = document.getElementById('bcLabel');
  if(!label) return;

  // Show format-specific hint with the actual normalized value
  var hintEl = document.getElementById('bcTypeHint');
  if(hintEl) {
    var hintMsg = '';
    switch(params.type) {
      case 'EAN13':
        var norm13 = ean13Normalize(params.value);
        hintMsg = '✅ EAN-13: จะใช้ค่า <strong>' + norm13 + '</strong> (auto-คำนวณ check digit)';
        break;
      case 'EAN8':
        var norm8 = ean8Normalize(params.value);
        hintMsg = '✅ EAN-8: จะใช้ค่า <strong>' + norm8 + '</strong> (auto-คำนวณ check digit)';
        break;
      case 'ITF': case 'ITF14':
        var normITF = itf14Normalize(params.value);
        hintMsg = '✅ ITF-14: จะใช้ค่า <strong>' + normITF + '</strong> (14 หลัก)';
        break;
      case 'CODE39':
        hintMsg = 'Code 39: รองรับ A-Z, 0-9, - . $ / + % (ตัวพิมพ์ใหญ่เท่านั้น)';
        break;
      case 'QR':
        hintMsg = 'QR Code: รองรับข้อความ, URL, ตัวเลข, ภาษาไทย — ทุกรูปแบบ';
        break;
      case 'CODE128':
        hintMsg = 'Code 128: รองรับ ASCII ทุกตัวอักษร — ใช้ได้กับทุกระบบ';
        break;
    }
    if(hintMsg) {
      hintEl.innerHTML = hintMsg;
      hintEl.style.display = 'block';
    } else {
      hintEl.style.display = 'none';
    }
  }

  label.innerHTML = '<div style="font-size:12px;color:#999;padding:20px;text-align:center">⏳ กำลังสร้างบาร์โค้ด...</div>';

  buildLabelHTML(params).then(function(html) {
    label.innerHTML = html;
  }).catch(function(e) {
    label.innerHTML = [
      '<div style="color:#C0392B;font-size:12px;padding:16px;text-align:center;background:#FEE8E8;border-radius:8px;margin:8px">',
      '❌ <strong>' + e.message + '</strong>',
      '</div>'
    ].join('');
  });
}

function waitForImages(container) {
  var imgs = Array.prototype.slice.call(container.querySelectorAll('img'));
  if(!imgs.length) return Promise.resolve();
  return Promise.all(imgs.map(function(img) {
    if(img.complete && img.naturalWidth > 0) return Promise.resolve();
    return new Promise(function(resolve) {
      img.onload  = resolve;
      img.onerror = resolve;
      setTimeout(resolve, 3000);
    });
  }));
}

function printBarcode() {
  var params = getBarcodeParams();
  var btn = document.querySelector('button[onclick="printBarcode()"]');
  if(btn){ btn.disabled=true; btn.innerHTML='<span class="spinner"></span> กำลังเตรียม...'; }
  buildLabelHTML(params).then(function(labelHTML) {
    var grid = document.getElementById('printLabelGrid');
    var all  = '';
    for(var i=0; i<params.copies; i++) all += labelHTML;
    grid.innerHTML = all;
    var printArea = document.getElementById('printArea');
    printArea.style.display = 'block';
    return waitForImages(printArea);
  }).then(function() {
    window.print();
    setTimeout(function() {
      var pa = document.getElementById('printArea');
      pa.style.display='none';
      document.getElementById('printLabelGrid').innerHTML='';
    }, 800);
    showToast('สั่งพิมพ์ '+params.copies+' ใบ ✅','success');
    var job = {id:genId(),product_id:g('bc_product'),product_name:params.name,product_sku:params.value,barcode_type:params.type,label_size:params.size+'mm',copies:params.copies,lot_control:params.lot,serial_control:params.serial,expiry_date:params.expiry,status:'done',created_date:new Date().toISOString()};
    DB.printJobs.push(job); saveToStorage();
  }).catch(function(e) {
    showToast('เกิดข้อผิดพลาด: '+e.message,'error');
  }).finally(function() {
    if(btn){ btn.disabled=false; btn.innerHTML='🖨 พิมพ์'; }
  });
}

function addToPrintQueue() {
  var params = getBarcodeParams();
  var item = {id:genId(),product_id:g('bc_product'),product_name:params.name,product_sku:params.value,barcode_type:params.type,label_size:params.size+'mm',copies:params.copies,lot_control:params.lot,serial_control:params.serial,expiry_date:params.expiry,status:'pending'};
  printQueue.push(item); DB.printJobs.push(item); saveToStorage();
  renderPrintQueue(); showToast('เพิ่มเข้าคิวพิมพ์แล้ว','success');
}
function renderPrintQueue() {
  var el=document.getElementById('printQueueList'); if(!el) return;
  el.innerHTML=printQueue.map(function(q,i){
    return '<div style="display:flex;align-items:center;gap:8px;padding:8px;background:var(--bg);border-radius:8px"><span style="font-size:12px;flex:1">'+(q.product_name||q.product_sku)+' × '+q.copies+'</span><button class="btn btn-danger btn-xs" onclick="printQueue.splice('+i+',1);renderPrintQueue()">✕</button></div>';
  }).join('')||'<div style="color:var(--text3);font-size:12px;text-align:center;padding:12px">ไม่มีรายการในคิว</div>';
}
function printAllQueue() {
  if(!printQueue.length){ showToast('ไม่มีรายการในคิว','warning'); return; }
  var btn=document.querySelector('button[onclick="printAllQueue()"]');
  if(btn){ btn.disabled=true; btn.textContent='กำลังเตรียม...'; }
  var promises = printQueue.map(function(q) {
    var p = {type:q.barcode_type||'CODE128',value:q.product_sku||'',name:q.product_name||'',price:'',lot:q.lot_control||'',serial:q.serial_control||'',expiry:q.expiry_date||'',showName:true,showSku:true,showPrice:false,showLot:!!q.lot_control,showSerial:!!q.serial_control,showExpiry:!!q.expiry_date,size:(q.label_size||'50x30mm').replace('mm','')};
    return buildLabelHTML(p).then(function(html){
      var all=''; for(var i=0;i<(q.copies||1);i++) all+=html; return all;
    });
  });
  Promise.all(promises).then(function(htmls) {
    document.getElementById('printLabelGrid').innerHTML = htmls.join('');
    var printArea = document.getElementById('printArea');
    printArea.style.display='block';
    return waitForImages(printArea);
  }).then(function() {
    window.print();
    setTimeout(function(){
      document.getElementById('printArea').style.display='none';
      document.getElementById('printLabelGrid').innerHTML='';
    },800);
    printQueue.forEach(function(q){ var ji=DB.printJobs.findIndex(function(j){return j.id===q.id;}); if(ji>=0) DB.printJobs[ji].status='done'; });
    showToast('พิมพ์คิวทั้งหมด '+printQueue.length+' รายการ ✅','success');
    printQueue=[]; renderPrintQueue(); saveToStorage();
  }).catch(function(e){ showToast('เกิดข้อผิดพลาด: '+e.message,'error'); })
  .finally(function(){ if(btn){btn.disabled=false;btn.textContent='🖨 พิมพ์คิวทั้งหมด';} });
}
function saveTemplate() {
  var t={id:genId(),name:(g('bc_name')||'New')+' Template',barcode_type:g('bc_type'),width_mm:50,height_mm:30,copies_default:parseInt(g('bc_copies'))||1,show_product_name:!!(document.getElementById('bc_showName')||{}).checked,show_sku:!!(document.getElementById('bc_showSku')||{}).checked,show_price:!!(document.getElementById('bc_showPrice')||{}).checked,is_default:false};
  DB.barcodeTemplates.push(t); saveToStorage(); showToast('บันทึกเทมเพลตแล้ว','success');
}

// ===== REPORTS =====
function switchReportTab(tab, el) {
  document.querySelectorAll('.report-tab-content').forEach(function(t){t.style.display='none';});
  document.querySelectorAll('.settings-tab').forEach(function(t){t.classList.remove('active');});
  var tid='report'+tab.charAt(0).toUpperCase()+tab.slice(1);
  var tc=document.getElementById(tid); if(tc) tc.style.display='block';
  el.classList.add('active');
  var fns={stock:renderReportStock,movement:renderReportMovement,expiry:renderReportExpiry,value:renderReportValue};
  if(fns[tab]) fns[tab]();
}
function renderReportStock() {
  var tb=document.getElementById('reportStockTable'); if(!tb) return;
  tb.innerHTML=DB.products.map(function(p){
    return '<tr><td><code>'+p.sku+'</code></td><td><strong>'+p.name+'</strong></td><td>'+getWarehouseName(p.warehouse_id)+'</td><td><strong style="color:'+(p.quantity<=p.min_stock?'var(--danger)':'var(--text)')+'">'+fmtNum(p.quantity)+'</strong></td><td>'+(p.min_stock||0)+'</td><td>'+(p.quantity<=p.min_stock?'<span class="badge badge-red">สต็อกต่ำ</span>':'<span class="badge badge-green">ปกติ</span>')+'</td><td>'+fmtMoney(p.quantity*(p.cost_price||0))+'</td></tr>';
  }).join('');
}
function renderReportMovement() {
  var tb=document.getElementById('reportMovementTable'); if(!tb) return;
  var from=g('rpt_from'),to=g('rpt_to'),type=g('rpt_type')||'';
  var list=DB.movements.filter(function(m){
    return (!from||m.created_date>=from)&&(!to||m.created_date<=(to+'T23:59:59'))&&(!type||m.type===type);
  });
  tb.innerHTML=list.map(function(m){
    return '<tr><td><code>'+(m.reference_no||'-')+'</code></td><td>'+mvLabel(m.type)+'</td><td>'+getProductName(m.product_id)+'</td><td><strong style="color:'+(m.quantity>0?'var(--success)':'var(--danger)')+'">'+(m.quantity>0?'+':'')+fmtNum(m.quantity)+'</strong></td><td>'+(m.lot_control||'-')+'</td><td>'+(m.expiry_date?fmtDate(m.expiry_date):'-')+'</td><td>'+fmtDate(m.created_date)+'</td></tr>';
  }).join('')||'<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text3)">ไม่พบข้อมูล</td></tr>';
}
function renderReportExpiry() {
  var now=new Date();
  var tb=document.getElementById('reportExpiryTable'); if(!tb) return;
  var soon=DB.products.filter(function(p){return p.expiry_date;}).map(function(p){return Object.assign({},p,{daysLeft:Math.ceil((new Date(p.expiry_date)-now)/(1000*60*60*24))});}).filter(function(p){return p.daysLeft<=90;}).sort(function(a,b){return a.daysLeft-b.daysLeft;});
  tb.innerHTML=soon.map(function(p){
    return '<tr><td><code>'+p.sku+'</code></td><td>'+p.name+'</td><td>'+(p.lot_control||'-')+'</td><td>'+fmtDate(p.expiry_date)+'</td><td><strong style="color:'+(p.daysLeft<30?'var(--danger)':'var(--warning)')+'">'+p.daysLeft+' วัน</strong></td><td>'+fmtNum(p.quantity)+'</td></tr>';
  }).join('')||'<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--success)">✅ ไม่มีสินค้าใกล้หมดอายุ</td></tr>';
}
function renderReportValue() {
  var tb=document.getElementById('reportValueTable'); if(!tb) return;
  var rows=DB.warehouses.map(function(w){
    var prods=DB.products.filter(function(p){return p.warehouse_id===w.id;});
    var cost=prods.reduce(function(a,p){return a+p.quantity*(p.cost_price||0);},0);
    var sale=prods.reduce(function(a,p){return a+p.quantity*(p.selling_price||0);},0);
    return '<tr><td><strong>'+w.name+'</strong></td><td>'+prods.length+' รายการ</td><td>'+fmtMoney(cost)+'</td><td>'+fmtMoney(sale)+'</td><td style="color:var(--success)"><strong>'+fmtMoney(sale-cost)+'</strong></td></tr>';
  });
  tb.innerHTML=rows.join('');
}
function exportReport(type) {
  if(type==='stock'){
    var rows=['SKU,ชื่อสินค้า,คลัง,จำนวน,Min,มูลค่า'].concat(DB.products.map(function(p){return '"'+p.sku+'","'+p.name+'","'+getWarehouseName(p.warehouse_id)+'",'+p.quantity+','+p.min_stock+','+p.quantity*(p.cost_price||0);}));
    downloadCSV(rows.join('\n'),'stock_report.csv');
  } else if(type==='movement'){
    exportMovement();
  }
}

// ===== SETTINGS =====
function renderSettings() {
  var src=document.getElementById('s_source'); if(src) src.value=DB.config.source||'local';
  var sid=document.getElementById('s_sheet_id'); if(sid) sid.value=DB.config.sheetId||'';
  var gu=document.getElementById('s_gas_url'); if(gu) gu.value=DB.config.gasUrl||'';
  renderPrinters(); renderGASCode(); renderSQLSchema(); switchSourceUI();
}
function switchSourceUI() {
  var src=(document.getElementById('s_source')||{}).value||'local';
  var sc=document.getElementById('sheetsConfig'); if(sc) sc.style.display=src==='sheets'?'block':'none';
  var sqc=document.getElementById('sqlConfig'); if(sqc) sqc.style.display=['mysql','postgresql','mssql'].includes(src)?'block':'none';
  var ports={mysql:'3306',postgresql:'5432',mssql:'1433'};
  var sp=document.getElementById('s_sql_port'); if(sp && ports[src]) sp.value=ports[src];
}
function saveConnectionSettings() {
  DB.config.source  = g('s_source');  DB.config.sheetId = g('s_sheet_id');
  DB.config.gasUrl  = g('s_gas_url'); DB.config.apiKey  = g('s_api_key');
  DB.config.secret  = g('s_secret');  DB.config.sqlHost = g('s_sql_host');
  DB.config.sqlPort = g('s_sql_port');DB.config.sqlDb   = g('s_sql_db');
  DB.config.sqlUser = g('s_sql_user');DB.config.sqlPass = g('s_sql_pass');
  saveToStorage(); updateDataSourceBadge(); showToast('บันทึกการตั้งค่าแล้ว','success');
}
function testConnection() {
  var gasUrl = g('s_gas_url');
  if(!gasUrl){ showToast('กรุณาใส่ GAS URL ก่อน','warning'); return; }
  showToast('กำลังทดสอบการเชื่อมต่อ...','info');
  fetch(gasUrl+'?action=ping').then(function(r){return r.json();}).then(function(){
    showToast('เชื่อมต่อ Google Sheets สำเร็จ! ✅','success');
  }).catch(function(e){ showToast('ไม่สามารถเชื่อมต่อได้: '+e.message,'error'); });
}
function syncData() {
  showToast('กำลังซิงค์ข้อมูล...','info');
  if(!DB.config.gasUrl){ showToast('กรุณาตั้งค่า GAS URL ก่อน','warning'); return; }
  fetch(DB.config.gasUrl+'?action=getAll').then(function(r){return r.json();}).then(function(data){
    if(data.warehouses) DB.warehouses=data.warehouses;
    if(data.products)   DB.products=data.products;
    if(data.categories) DB.categories=data.categories;
    if(data.customers)  DB.customers=data.customers;
    if(data.movements)  DB.movements=data.movements;
    saveToStorage(); showToast('ซิงค์ข้อมูลสำเร็จ ✅','success'); renderDashboard();
  }).catch(function(e){ showToast('ซิงค์ไม่สำเร็จ: '+e.message,'error'); });
}
function switchSettingsTab(tab, el) {
  ['connection','company','user','printer','gas','sql'].forEach(function(t){
    var d=document.getElementById('tab-'+t); if(d) d.style.display=t===tab?'block':'none';
  });
  document.querySelectorAll('.settings-tab').forEach(function(t){t.classList.remove('active');});
  el.classList.add('active');
  if(tab==='gas') renderGASCode();
  if(tab==='sql') renderSQLSchema();
}
function renderPrinters() {
  var tb=document.getElementById('printerTable'); if(!tb) return;
  tb.innerHTML=DB.printers.map(function(p){
    return '<tr><td><strong>'+p.name+'</strong></td><td>'+p.printer_type+'</td><td>'+(p.ip_address||'-')+'</td><td>'+(p.port||'-')+'</td><td>'+p.paper_size+'</td><td>'+(p.is_default?'<span class="badge badge-green">Default</span>':'-')+'</td><td>'+statusBadge(p.status||'online')+'</td><td class="td-action"><button class="btn btn-danger btn-xs" onclick="deleteItem(\'printers\',\''+p.id+'\',renderPrinters)">🗑</button></td></tr>';
  }).join('')||'<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--text3)">ไม่มีเครื่องพิมพ์</td></tr>';
}
function savePrinter() {
  var data={id:genId(),name:g('pr_name'),printer_type:g('pr_type'),ip_address:g('pr_ip'),port:g('pr_port'),paper_size:g('pr_paper'),is_default:!!(document.getElementById('pr_default')||{}).checked,status:'online'};
  if(!data.name){showToast('กรุณาใส่ชื่อเครื่องพิมพ์','error'); return;}
  DB.printers.push(data); saveToStorage(); closeModal('modalPrinter'); renderPrinters(); showToast('เพิ่มเครื่องพิมพ์แล้ว','success');
}
function saveUser() {
  var data={id:genId(),name:g('u_name'),email:g('u_email'),role:g('u_role'),warehouse_id:g('u_warehouse'),status:'active'};
  if(!data.name||!data.email){showToast('กรุณากรอกชื่อและอีเมล','error'); return;}
  DB.users.push(data); saveToStorage(); closeModal('modalUser'); showToast('เพิ่มผู้ใช้งานแล้ว','success');
}
function renderGASCode() {
  var el=document.getElementById('gasCodeDisplay'); if(!el) return;
  var sheetId=DB.config.sheetId||'YOUR_SHEET_ID';
  el.textContent = "// OGA Warehouse Pro v2.1 - Google Apps Script API\n// Deploy > Web App > Execute as: Me | Access: Anyone\n\nconst SHEET_ID = '"+sheetId+"';\n\nfunction doGet(e) {\n  const action = e.parameter.action || 'getAll';\n  try {\n    if (action === 'ping') return json({ status:'ok', time: new Date().toISOString() });\n    if (action === 'getAll') return json(getAllData());\n    if (action === 'getSheet') return json(getSheet(e.parameter.sheet));\n  } catch(err) { return json({ error: err.message }); }\n}\n\nfunction doPost(e) {\n  const b = JSON.parse(e.postData.contents);\n  try {\n    if (b.action === 'upsert') return json(upsert(b.sheet, b.data));\n    if (b.action === 'delete') return json(del(b.sheet, b.id));\n  } catch(err) { return json({ error: err.message }); }\n}\n\nfunction getAllData() {\n  const ss = SpreadsheetApp.openById(SHEET_ID);\n  const sheets = ['Warehouse','Product','Category','Customer','StockMovement','PrintJob','BarcodeTemplate'];\n  const result = {};\n  sheets.forEach(name => {\n    const sh = ss.getSheetByName(name);\n    if(sh) result[name.toLowerCase()+'s'] = toArray(sh);\n  });\n  return result;\n}\n\nfunction toArray(sheet) {\n  const data = sheet.getDataRange().getValues();\n  if(data.length < 2) return [];\n  const headers = data[0];\n  return data.slice(1).map(row => {\n    const obj = {};\n    headers.forEach((h,i) => { obj[h] = row[i] instanceof Date ? row[i].toISOString() : row[i]; });\n    return obj;\n  });\n}\n\nfunction upsert(sheetName, data) {\n  const ss = SpreadsheetApp.openById(SHEET_ID);\n  const sheet = ss.getSheetByName(sheetName);\n  if(!sheet) throw new Error('Sheet not found: '+sheetName);\n  const headers = sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0];\n  const allData = sheet.getDataRange().getValues();\n  const idCol = headers.indexOf('id');\n  let row = -1;\n  if(idCol>=0 && data.id)\n    for(let i=1;i<allData.length;i++) if(String(allData[i][idCol])===String(data.id)){row=i+1;break;}\n  const values = headers.map(h => data[h]!==undefined ? data[h] : '');\n  if(row>0) sheet.getRange(row,1,1,values.length).setValues([values]);\n  else { if(!data.id) data.id=Utilities.getUuid(); sheet.appendRow(headers.map(h=>data[h]||'')); }\n  return { id: data.id };\n}\n\nfunction del(sheetName, id) {\n  const ss = SpreadsheetApp.openById(SHEET_ID);\n  const sheet = ss.getSheetByName(sheetName);\n  const data = sheet.getDataRange().getValues();\n  const idCol = data[0].indexOf('id');\n  for(let i=1;i<data.length;i++) if(String(data[i][idCol])===String(id)){sheet.deleteRow(i+1);return{deleted:true};}\n  return { deleted: false };\n}\n\nfunction getSheet(name) {\n  return toArray(SpreadsheetApp.openById(SHEET_ID).getSheetByName(name));\n}\n\nfunction json(data) {\n  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);\n}";
}
function copyGASCode() {
  var el=document.getElementById('gasCodeDisplay'); if(!el) return;
  navigator.clipboard.writeText(el.textContent).then(function(){showToast('คัดลอก GAS Code แล้ว!','success');});
}
function renderSQLSchema() {
  var el=document.getElementById('sqlDisplay'); if(!el) return;
  var dialect=(document.getElementById('sqlDialect')||{}).value||'mysql';
  var UUID=dialect==='mysql'?'VARCHAR(36)':dialect==='postgresql'?'UUID':'UNIQUEIDENTIFIER';
  var AUTO=dialect==='mysql'?'DEFAULT (UUID())':dialect==='postgresql'?'DEFAULT gen_random_uuid()':'DEFAULT NEWID()';
  var TS=dialect==='mysql'?'DATETIME DEFAULT CURRENT_TIMESTAMP':dialect==='postgresql'?'TIMESTAMPTZ DEFAULT NOW()':'DATETIME2 DEFAULT GETDATE()';
  var TEXT=dialect==='mssql'?'NVARCHAR(MAX)':'TEXT';
  el.textContent='-- OGA Warehouse Pro v2.1 SQL Schema\n-- Dialect: '+dialect.toUpperCase()+'\n\n'+
  'CREATE TABLE warehouse (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  code VARCHAR(50) UNIQUE NOT NULL,\n  name VARCHAR(200) NOT NULL,\n  province VARCHAR(100),\n  address '+TEXT+',\n  manager_name VARCHAR(200),\n  phone VARCHAR(50),\n  capacity INT DEFAULT 0,\n  status VARCHAR(20) DEFAULT \'active\',\n  created_date '+TS+'\n);\n\n'+
  'CREATE TABLE category (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  code VARCHAR(50) UNIQUE NOT NULL,\n  name VARCHAR(200) NOT NULL,\n  description '+TEXT+',\n  status VARCHAR(20) DEFAULT \'active\',\n  created_date '+TS+'\n);\n\n'+
  'CREATE TABLE product (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  sku VARCHAR(100) UNIQUE NOT NULL,\n  barcode VARCHAR(100),\n  name VARCHAR(300) NOT NULL,\n  category_id '+UUID+',\n  warehouse_id '+UUID+',\n  supplier VARCHAR(300),\n  location VARCHAR(100),\n  unit VARCHAR(50),\n  cost_price DECIMAL(15,2) DEFAULT 0,\n  selling_price DECIMAL(15,2) DEFAULT 0,\n  quantity INT DEFAULT 0,\n  min_stock INT DEFAULT 0,\n  lot_control VARCHAR(100),\n  serial_control VARCHAR(100),\n  expiry_date DATE,\n  has_lot_control TINYINT(1) DEFAULT 0,\n  has_serial_control TINYINT(1) DEFAULT 0,\n  status VARCHAR(20) DEFAULT \'active\',\n  created_date '+TS+'\n);\n\n'+
  'CREATE TABLE customer (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  customer_code VARCHAR(50) UNIQUE NOT NULL,\n  name VARCHAR(300) NOT NULL,\n  type VARCHAR(50),\n  contact_person VARCHAR(200),\n  phone VARCHAR(50),\n  email VARCHAR(200),\n  province VARCHAR(100),\n  credit_term INT DEFAULT 30,\n  status VARCHAR(20) DEFAULT \'active\',\n  created_date '+TS+'\n);\n\n'+
  'CREATE TABLE stock_movement (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  reference_no VARCHAR(100) UNIQUE,\n  type VARCHAR(50) NOT NULL,\n  product_id '+UUID+',\n  warehouse_id '+UUID+',\n  to_warehouse '+UUID+',\n  customer_id '+UUID+',\n  quantity INT NOT NULL,\n  lot_control VARCHAR(100),\n  serial_control VARCHAR(100),\n  expiry_date DATE,\n  notes '+TEXT+',\n  status VARCHAR(20) DEFAULT \'completed\',\n  created_date '+TS+'\n);\n\n'+
  'CREATE TABLE print_job (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  product_id '+UUID+',\n  product_name VARCHAR(300),\n  product_sku VARCHAR(100),\n  barcode_type VARCHAR(50),\n  label_size VARCHAR(50),\n  copies INT DEFAULT 1,\n  lot_control VARCHAR(100),\n  serial_control VARCHAR(100),\n  expiry_date DATE,\n  status VARCHAR(20) DEFAULT \'pending\',\n  created_date '+TS+'\n);\n\n'+
  'CREATE TABLE barcode_template (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  name VARCHAR(200),\n  barcode_type VARCHAR(50),\n  width_mm INT,\n  height_mm INT,\n  copies_default INT DEFAULT 1,\n  show_product_name TINYINT(1) DEFAULT 1,\n  show_sku TINYINT(1) DEFAULT 1,\n  show_price TINYINT(1) DEFAULT 0,\n  is_default TINYINT(1) DEFAULT 0,\n  created_date '+TS+'\n);\n\n'+
  'CREATE TABLE printer_config (\n  id '+UUID+' PRIMARY KEY '+AUTO+',\n  name VARCHAR(200),\n  printer_type VARCHAR(50),\n  ip_address VARCHAR(100),\n  port VARCHAR(100),\n  paper_size VARCHAR(50),\n  is_default TINYINT(1) DEFAULT 0,\n  status VARCHAR(20) DEFAULT \'online\',\n  created_date '+TS+'\n);\n\n'+
  '-- Indexes\nCREATE INDEX idx_product_warehouse ON product(warehouse_id);\nCREATE INDEX idx_sm_product ON stock_movement(product_id);\nCREATE INDEX idx_sm_type ON stock_movement(type);\nCREATE INDEX idx_sm_lot ON stock_movement(lot_control);\nCREATE INDEX idx_pj_status ON print_job(status);\n\n-- END OF SCHEMA';
}
function copySQLCode() {
  var el=document.getElementById('sqlDisplay'); if(!el) return;
  navigator.clipboard.writeText(el.textContent).then(function(){showToast('คัดลอก SQL Schema แล้ว!','success');});
}

// ===== GAS SYNC =====
function syncToGAS(collection) {
  if(!DB.config.gasUrl || DB.config.source!=='sheets') return;
  fetch(DB.config.gasUrl, {method:'POST',body:JSON.stringify({action:'syncAll',data:{[collection]:DB[collection]||[]}})}).catch(function(){});
}

// ===== HELPERS =====
function g(id) { var el=document.getElementById(id); return el?(el.value||''):''; }
function s(id, val) { var el=document.getElementById(id); if(el) el.value=val; }
function upsertRecord(collection, data) {
  if(editId) {
    var i=DB[collection].findIndex(function(x){return x.id===editId;});
    if(i>=0) DB[collection][i]=Object.assign({},DB[collection][i],data);
  } else {
    DB[collection].push(Object.assign({id:genId()},data));
  }
  editId=null;
}
function deleteItem(collection, id, renderFn) {
  if(!confirm('ต้องการลบรายการนี้?')) return;
  DB[collection]=DB[collection].filter(function(x){return x.id!==id;});
  saveToStorage(); if(renderFn) renderFn(); showToast('ลบรายการแล้ว','success');
}
function filterTable(tableId, query) {
  var rows=(document.getElementById(tableId)||{}).querySelectorAll('tr')||[];
  rows.forEach(function(row){ row.style.display=row.textContent.toLowerCase().includes(query.toLowerCase())?'':'none'; });
}
function globalSearchFn() {
  var q=g('globalSearch');
  if(q.length>2) showToast('ค้นหา: "'+q+'" — ใช้ช่องค้นหาในแต่ละหน้า','info');
}
function downloadCSV(csv, filename) {
  var blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a'); a.href=url; a.download=filename; a.click();
  URL.revokeObjectURL(url);
}
function loadData() {
  if(DB.config.gasUrl && DB.config.source==='sheets') syncData();
  else { renderDashboard(); populateSelects(); }
}

// ===== INIT — attach event listeners after DOM ready =====
document.addEventListener('DOMContentLoaded', function() {
  // Close modal on backdrop click
  document.querySelectorAll('.modal-overlay').forEach(function(m){
    m.addEventListener('click', function(e){ if(e.target===m) m.classList.remove('show'); });
  });
  // BC size change
  var bcSize=document.getElementById('bc_size');
  if(bcSize) bcSize.addEventListener('change', function(){
    var cr=document.getElementById('customSizeRow');
    if(cr) cr.style.display=this.value==='custom'?'grid':'none';
    previewBarcode();
  });
  // Settings source change
  var sSrc=document.getElementById('s_source');
  if(sSrc) sSrc.addEventListener('change', switchSourceUI);
  // SQL dialect change
  var sqlD=document.getElementById('sqlDialect');
  if(sqlD) sqlD.addEventListener('change', renderSQLSchema);
  // Render initial GAS code
  renderGASCode();
});
