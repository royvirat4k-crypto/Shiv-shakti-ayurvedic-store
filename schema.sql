CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  mrp INTEGER NOT NULL DEFAULT 0,
  price INTEGER NOT NULL DEFAULT 0,
  pack_size TEXT DEFAULT '',
  composition TEXT DEFAULT '',
  description TEXT DEFAULT '',
  category TEXT DEFAULT 'All Medicines',
  image_url TEXT DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  alternate_mobile TEXT DEFAULT '',
  email TEXT DEFAULT '',
  address TEXT NOT NULL,
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  pincode TEXT NOT NULL,
  items_json TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  delivery_charge INTEGER DEFAULT 0,
  total INTEGER NOT NULL,
  payment_method TEXT DEFAULT 'COD',
  payment_status TEXT DEFAULT 'Pending',
  status TEXT DEFAULT 'Confirmed',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products (name,mrp,price,pack_size,composition,description,category,stock) VALUES
('Nasha-Mukt',1500,900,'30 pieces per box','Ashwagandha; Brahmi; Shankhpushpi; Giloy; Bhui Amla; Vidarikand; Punarnava; Arjun Chal; Kutki; Tulsi','Composition as supplied by the shop. Please check the product label before use.','General Wellness',30),
('Chol-Guard',1000,500,'60 pieces per box','Purified Guggulu; Arjun Chal; Garlic; Sonth; Tea Extract','Composition as supplied by the shop. Please check the product label before use.','Cholesterol Care',60),
('Madhunashini',800,300,'30 pieces per box','Gurmar patti; Jamun Guthli; Karela; Methi; Neem patti; Giloy; Shuddh Shilajeet; Haldi; Amla; Bijaysar; Gular patti; Khadirkastha; Tejpatta; Kutki; Yashad bhasma; Bang bhasma','Composition as supplied by the shop. Please check the product label before use.','Diabetes Care',30),
('Pirantak',800,300,'30 pieces per box','Yograj Guggulu; Singhanad Guggulu; Shuddh Kuchla; Nirgundi; Methi; Balamool; Erand Mool','Composition as supplied by the shop. Please check the product label before use.','Pain & Joint Care',30),
('Mahakal',1000,480,'60 pieces per box','Jamun Guthli; Karela; Gurmar; Methi','Composition as supplied by the shop. Please check the product label before use.','Diabetes Care',60);
