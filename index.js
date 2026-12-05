const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*", "access-control-allow-headers": "content-type, authorization", "access-control-allow-methods": "GET, POST, PATCH, OPTIONS" }
});
const money = n => Math.max(0, Number(n)||0);
function code() { return "SS" + Date.now().toString().slice(-8); }

export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null,{headers:{"access-control-allow-origin":"*","access-control-allow-headers":"content-type, authorization","access-control-allow-methods":"GET, POST, PATCH, OPTIONS"}});
  try {
   if (url.pathname === "/api/products" && request.method === "GET") {
    const { results=[] } = await env.DB.prepare("SELECT * FROM products WHERE active=1 ORDER BY id DESC").all();
    return json(results);
   }
   if (url.pathname === "/api/order" && request.method === "POST") {
    const b = await request.json();
    const required = ["customer_name","mobile","address","state","district","pincode"];
    if (required.some(k => !String(b[k]||"").trim()) || !Array.isArray(b.items) || !b.items.length) return json({error:"Please complete all required details and add products."},400);
    const items = [];
    let subtotal = 0;
    for (const item of b.items) {
      const p = await env.DB.prepare("SELECT id,name,price,stock FROM products WHERE id=? AND active=1").bind(item.id).first();
      const qty = Math.floor(Number(item.qty));
      if (!p || !Number.isInteger(qty) || qty<1 || qty>p.stock) return json({error:"A product is unavailable or quantity exceeds stock."},400);
      items.push({id:p.id,name:p.name,price:p.price,qty});
      subtotal += p.price*qty;
    }
    const delivery = subtotal >= 2500 ? 0 : 0; // Courier charge below ₹2,500 must be confirmed by the shop.
    const total = subtotal + delivery;
    const orderCode = code();
    await env.DB.prepare(`INSERT INTO orders (order_code,customer_name,mobile,alternate_mobile,email,address,state,district,pincode,items_json,subtotal,delivery_charge,total,payment_method,status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(orderCode,b.customer_name,b.mobile,b.alternate_mobile||"",b.email||"",b.address,b.state,b.district,b.pincode,JSON.stringify(items),subtotal,delivery,total,b.payment_method||"COD","Confirmed").run();
    for (const item of items) await env.DB.prepare("UPDATE products SET stock=stock-? WHERE id=?").bind(item.qty,item.id).run();
    return json({order_code:orderCode,subtotal,delivery_charge:delivery,total,note:subtotal>=2500?"Free delivery applied.":"Delivery charge will be confirmed by the shop before dispatch."},201);
   }
   if (url.pathname.startsWith("/api/order/") && request.method === "GET") {
    const orderCode = url.pathname.split("/").pop();
    const o = await env.DB.prepare("SELECT order_code,status,payment_status,created_at FROM orders WHERE order_code=?").bind(orderCode).first();
    return o ? json(o) : json({error:"Order not found"},404);
   }
   if (url.pathname === "/api/admin/login" && request.method === "POST") {
    const b=await request.json();
    if (!env.ADMIN_PASSWORD || b.password !== env.ADMIN_PASSWORD) return json({error:"Invalid password"},401);
    return json({token:env.ADMIN_PASSWORD});
   }
   if (url.pathname === "/api/admin/orders" && request.method === "GET") {
    if (request.headers.get("authorization") !== `Bearer ${env.ADMIN_PASSWORD}` || !env.ADMIN_PASSWORD) return json({error:"Unauthorized"},401);
    const {results=[]}=await env.DB.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 200").all();
    return json(results);
   }
   if (url.pathname.startsWith("/api/admin/order/") && request.method === "PATCH") {
    if (request.headers.get("authorization") !== `Bearer ${env.ADMIN_PASSWORD}` || !env.ADMIN_PASSWORD) return json({error:"Unauthorized"},401);
    const id=url.pathname.split("/").pop(), b=await request.json();
    const allowed=["Confirmed","Processing","Shipped","Delivered","Cancelled"];
    if (!allowed.includes(b.status)) return json({error:"Invalid status"},400);
    await env.DB.prepare("UPDATE orders SET status=? WHERE id=?").bind(b.status,id).run();
    return json({ok:true});
   }
   if (url.pathname === "/api/admin/product" && request.method === "POST") {
    if (request.headers.get("authorization") !== `Bearer ${env.ADMIN_PASSWORD}` || !env.ADMIN_PASSWORD) return json({error:"Unauthorized"},401);
    const b=await request.json();
    if (!b.name || money(b.price)<=0) return json({error:"Product name and selling price are required."},400);
    await env.DB.prepare("INSERT INTO products (name,mrp,price,pack_size,composition,description,category,image_url,stock) VALUES (?,?,?,?,?,?,?,?,?)")
     .bind(b.name,money(b.mrp),money(b.price),b.pack_size||"",b.composition||"",b.description||"",b.category||"All Medicines",b.image_url||"",Math.floor(money(b.stock))).run();
    return json({ok:true},201);
   }
   return env.ASSETS.fetch(request);
  } catch(e) { return json({error:"Server error. Check Cloudflare D1 setup.",detail:String(e)},500); }
 }
};
