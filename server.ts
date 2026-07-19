/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { db } from "./src/db/index.ts";
import { UserRole, OrderStatus, User } from "./src/types.ts";

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "sade_tenun_secret_token_key_123!";

// Initialize database
db.init();

// Ensure uploads folder exists
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Serve uploaded files statically
app.use("/uploads", express.static(UPLOADS_DIR));

// Parse JSON payloads
app.use(express.json({ limit: "10mb" }));

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "proof-" + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, JPEG, PNG, WEBP, and PDF files are allowed"));
    }
  }
});

// Middleware for token authentication
export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: UserRole;
    email: string;
    username: string;
  };
}

const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: "Invalid or expired session token." });
  }
};

const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Access denied. Administrative privileges required." });
  }
  next();
};

// ==========================================
// API ROUTES
// ==========================================

// --- AUTHENTICATION ---
app.post("/api/auth/register", async (req, res) => {
  try {
    const { fullName, username, email, phone, password } = req.body;
    if (!fullName || !username || !email || !phone || !password) {
      return res.status(400).json({ error: "All registration fields are required." });
    }

    const users = db.getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return res.status(400).json({ error: "Username is already taken." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser: User & { passwordHash?: string } = {
      id: "usr_" + Date.now(),
      fullName,
      username,
      email,
      phone,
      role: UserRole.USER,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    db.saveUsers(users);
    db.logActivity(newUser.id, newUser.fullName, "Registered a new account");

    const token = jwt.sign(
      { id: newUser.id, role: newUser.role, email: newUser.email, username: newUser.username },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        username: newUser.username,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { loginKey, password } = req.body; // loginKey can be email or username
    if (!loginKey || !password) {
      return res.status(400).json({ error: "Email/Username and password are required." });
    }

    const users = db.getUsers();
    const user = users.find(
      u => u.email.toLowerCase() === loginKey.toLowerCase() || u.username.toLowerCase() === loginKey.toLowerCase()
    );

    if (!user || !user.passwordHash) {
      return res.status(400).json({ error: "Invalid credentials." });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(400).json({ error: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    db.logActivity(user.id, user.fullName, "Logged in successfully");

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/auth/profile", authenticateToken as any, (req: AuthRequest, res) => {
  const users = db.getUsers();
  const user = users.find(u => u.id === req.user?.id);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  const { passwordHash, ...safeUser } = user;
  res.json(safeUser);
});

app.put("/api/auth/profile", authenticateToken as any, (req: AuthRequest, res) => {
  const users = db.getUsers();
  const idx = users.findIndex(u => u.id === req.user?.id);
  if (idx === -1) {
    return res.status(404).json({ error: "User not found." });
  }

  // Update allowed fields
  const { fullName, username, phone, addressBook } = req.body;
  if (fullName) users[idx].fullName = fullName;
  if (username) users[idx].username = username;
  if (phone) users[idx].phone = phone;
  
  // Custom property to persist address book in user object
  if (addressBook) {
    (users[idx] as any).addressBook = addressBook;
  }

  db.saveUsers(users);
  db.logActivity(users[idx].id, users[idx].username, "Updated profile information");

  const { passwordHash, ...safeUser } = users[idx];
  res.json(safeUser);
});

// --- WEBSITE SETTINGS ---
app.get("/api/settings", (req, res) => {
  res.json(db.getSettings());
});

app.put("/api/settings", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  db.saveSettings(req.body);
  db.logActivity(req.user!.id, req.user!.username, "Updated website e-commerce settings");
  res.json({ success: true, settings: db.getSettings() });
});

// --- PRODUCTS ---
app.get("/api/products", (req, res) => {
  let products = db.getProducts();
  const { category, search, sort, featured } = req.query;

  if (category) {
    products = products.filter(p => p.categoryId === category);
  }

  if (search) {
    const q = (search as string).toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  if (featured === "bestseller") {
    products = products.filter(p => p.isBestSeller);
  } else if (featured === "newarrival") {
    products = products.filter(p => p.isNewArrival);
  } else if (featured === "limited") {
    products = products.filter(p => p.isLimitedEdition);
  }

  if (sort === "price_asc") {
    products.sort((a, b) => (a.price * (1 - a.discount/100)) - (b.price * (1 - b.discount/100)));
  } else if (sort === "price_desc") {
    products.sort((a, b) => (b.price * (1 - b.discount/100)) - (a.price * (1 - a.discount/100)));
  } else if (sort === "rating") {
    products.sort((a, b) => b.rating - a.rating);
  }

  res.json(products);
});

app.get("/api/products/:slug", (req, res) => {
  const products = db.getProducts();
  const product = products.find(p => p.slug === req.params.slug);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }
  res.json(product);
});

// Admin Product CRUD
app.post("/api/products", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const products = db.getProducts();
  const newProd = {
    ...req.body,
    id: "prod_" + Date.now(),
    slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "")
  };
  products.push(newProd);
  db.saveProducts(products);
  db.logActivity(req.user!.id, req.user!.username, `Created product: ${newProd.name}`);
  res.status(201).json(newProd);
});

app.put("/api/products/:id", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const products = db.getProducts();
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  products[idx] = { ...products[idx], ...req.body };
  db.saveProducts(products);
  db.logActivity(req.user!.id, req.user!.username, `Updated product: ${products[idx].name}`);
  res.json(products[idx]);
});

app.delete("/api/products/:id", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const products = db.getProducts();
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  const deletedName = products[idx].name;
  products.splice(idx, 1);
  db.saveProducts(products);
  db.logActivity(req.user!.id, req.user!.username, `Deleted product: ${deletedName}`);
  res.json({ success: true });
});

// --- CATEGORIES ---
app.get("/api/categories", (req, res) => {
  res.json(db.getCategories());
});

app.post("/api/categories", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const categories = db.getCategories();
  const newCat = {
    ...req.body,
    id: "cat_" + Date.now(),
    slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  };
  categories.push(newCat);
  db.saveCategories(categories);
  res.status(201).json(newCat);
});

// --- CART ---
app.get("/api/cart", authenticateToken as any, (req: AuthRequest, res) => {
  const cart = db.getCart();
  const products = db.getProducts();
  const userCart = cart.filter(c => c.userId === req.user?.id);

  const cartWithProducts = userCart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product
    };
  }).filter(item => item.product !== undefined);

  res.json(cartWithProducts);
});

app.post("/api/cart", authenticateToken as any, (req: AuthRequest, res) => {
  const cart = db.getCart();
  const { productId, quantity, customOptions } = req.body;

  // If item already in cart with same customOptions (or none), increment quantity
  const existingIndex = cart.findIndex(c => 
    c.userId === req.user?.id && 
    c.productId === productId &&
    JSON.stringify(c.customOptions) === JSON.stringify(customOptions)
  );

  if (existingIndex !== -1) {
    cart[existingIndex].quantity += quantity || 1;
  } else {
    cart.push({
      id: "cart_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      userId: req.user!.id,
      productId,
      quantity: quantity || 1,
      customOptions
    });
  }

  db.saveCart(cart);
  res.json({ success: true });
});

app.put("/api/cart/:id", authenticateToken as any, (req: AuthRequest, res) => {
  const cart = db.getCart();
  const idx = cart.findIndex(c => c.id === req.params.id && c.userId === req.user?.id);
  if (idx !== -1) {
    cart[idx].quantity = req.body.quantity;
    db.saveCart(cart);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Item not found in cart." });
  }
});

app.delete("/api/cart/:id", authenticateToken as any, (req: AuthRequest, res) => {
  let cart = db.getCart();
  const beforeLength = cart.length;
  cart = cart.filter(c => !(c.id === req.params.id && c.userId === req.user?.id));
  
  if (cart.length < beforeLength) {
    db.saveCart(cart);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Item not found in cart." });
  }
});

// --- WISHLIST ---
app.get("/api/wishlist", authenticateToken as any, (req: AuthRequest, res) => {
  const wishlist = db.getWishlist();
  const products = db.getProducts();
  const userWish = wishlist.filter(w => w.userId === req.user?.id);

  const wishlistWithProducts = userWish.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product
    };
  }).filter(item => item.product !== undefined);

  res.json(wishlistWithProducts);
});

app.post("/api/wishlist", authenticateToken as any, (req: AuthRequest, res) => {
  const wishlist = db.getWishlist();
  const { productId } = req.body;

  const already = wishlist.some(w => w.userId === req.user?.id && w.productId === productId);
  if (!already) {
    wishlist.push({
      id: "wish_" + Date.now(),
      userId: req.user!.id,
      productId
    });
    db.saveWishlist(wishlist);
  }
  res.json({ success: true });
});

app.delete("/api/wishlist/:id", authenticateToken as any, (req: AuthRequest, res) => {
  let wishlist = db.getWishlist();
  wishlist = wishlist.filter(w => !(w.id === req.params.id && w.userId === req.user?.id));
  db.saveWishlist(wishlist);
  res.json({ success: true });
});

// --- ORDERS ---
app.post("/api/orders", authenticateToken as any, (req: AuthRequest, res) => {
  try {
    let { shippingAddress, shippingCourier, shippingCost, items, totalAmount, couponCode } = req.body;

    // Handle flat shipping address properties from Checkout.tsx
    if (!shippingAddress && req.body.recipientName) {
      shippingAddress = {
        recipientName: req.body.recipientName,
        phone: req.body.phone,
        street: req.body.street,
        city: req.body.city,
        province: req.body.province,
        postalCode: req.body.postalCode
      };
    }

    if (!shippingCourier && req.body.courier) {
      shippingCourier = req.body.courier;
    }

    // Resolve items from active cart if not provided
    if (!items || items.length === 0) {
      const cart = db.getCart().filter(c => c.userId === req.user?.id);
      const products = db.getProducts();
      items = cart.map(item => {
        const p = products.find(prod => prod.id === item.productId);
        return {
          productId: item.productId,
          productName: p ? p.name : "Kain Tenun",
          productImage: p && p.images && p.images[0] ? p.images[0] : "",
          price: p ? p.price * (1 - p.discount / 100) : 0,
          quantity: item.quantity,
          customOptions: item.customOptions
        };
      }).filter(item => item.price > 0);
    }

    if (!shippingAddress || !shippingCourier || !items || items.length === 0) {
      return res.status(400).json({ error: "Shipping details and items are required." });
    }

    const orders = db.getOrders();

    // Verify coupon usage: only once per user
    const resolvedCoupon = couponCode || req.body.coupon || undefined;
    if (resolvedCoupon) {
      const couponKey = String(resolvedCoupon).trim().toUpperCase();
      const alreadyUsed = orders.some(o => o.userId === req.user?.id && o.couponCode === couponKey);
      if (alreadyUsed) {
        return res.status(400).json({ error: `Kode kupon ${couponKey} sudah pernah Anda gunakan sebelumnya. Setiap kupon hanya berlaku sekali untuk setiap pengguna.` });
      }
    }

    // Calculate total amount if not specified
    if (totalAmount === undefined || totalAmount === null) {
      const subtotal = items.reduce((acc: number, item: any) => acc + item.price * item.quantity, 0);
      let discountRate = 0;
      if (resolvedCoupon && String(resolvedCoupon).trim().toUpperCase() === "SADEHERITAGE") {
        discountRate = 0.10;
      }
      const couponDiscount = subtotal * discountRate;
      totalAmount = subtotal - couponDiscount + (shippingCost || 0);
    }

    const orderId = "ORD-" + Date.now().toString().slice(-6) + "-" + Math.floor(100 + Math.random() * 900);
    
    // Calculate Reward Points (1 point for every 10,000 IDR)
    const points = Math.floor(totalAmount / 10000);

    const newOrder = {
      id: orderId,
      userId: req.user!.id,
      items,
      status: OrderStatus.PENDING_PAYMENT,
      totalAmount,
      shippingAddress,
      shippingCourier,
      shippingCost,
      rewardPointsEarned: points,
      couponCode: resolvedCoupon ? String(resolvedCoupon).trim().toUpperCase() : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    orders.unshift(newOrder); // Newest first
    db.saveOrders(orders);

    // Empty user's cart
    let cart = db.getCart();
    cart = cart.filter(c => c.userId !== req.user?.id);
    db.saveCart(cart);

    // Create user notification
    const notifications = db.getNotifications();
    notifications.unshift({
      id: "notif_" + Date.now(),
      userId: req.user!.id,
      title: "Order Placed Successfully",
      message: `Your order ${orderId} has been created. Please upload your payment proof to complete the payment.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
    db.saveNotifications(notifications);

    db.logActivity(req.user!.id, req.user!.username, `Placed order ${orderId}`);

    res.status(201).json(newOrder);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/orders", authenticateToken as any, (req: AuthRequest, res) => {
  const orders = db.getOrders();
  const userOrders = orders.filter(o => o.userId === req.user?.id);
  res.json(userOrders);
});

// Admin list all orders
app.get("/api/orders/all", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const orders = db.getOrders();
  const users = db.getUsers();
  
  // Attach user details
  const ordersWithUsers = orders.map(o => {
    const customer = users.find(u => u.id === o.userId);
    return {
      ...o,
      customerName: customer ? customer.fullName : "Unknown Customer",
      customerEmail: customer ? customer.email : "N/A"
    };
  });
  res.json(ordersWithUsers);
});

// Order detail
app.get("/api/orders/:id", authenticateToken as any, (req: AuthRequest, res) => {
  const orders = db.getOrders();
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  // Safety check: only admin or the user themselves can view details
  if (req.user?.role !== UserRole.ADMIN && order.userId !== req.user?.id) {
    return res.status(403).json({ error: "Unauthorized access to this order." });
  }

  res.json(order);
});

// Upload Payment Proof
app.post("/api/orders/:id/payment-proof", authenticateToken as any, upload.single("proof"), (req: AuthRequest, res) => {
  const orders = db.getOrders();
  const order = orders.find(o => o.id === req.params.id && o.userId === req.user?.id);
  
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }

  if (!req.file) {
    return res.status(400).json({ error: "Payment proof file is required." });
  }

  const proofUrl = `/uploads/${req.file.filename}`;
  order.paymentProofUrl = proofUrl;
  order.status = OrderStatus.AWAITING_VERIFICATION;
  order.updatedAt = new Date().toISOString();

  db.saveOrders(orders);

  // Notify admins (all admin notifications can be stored or displayed)
  const notifications = db.getNotifications();
  const admins = db.getUsers().filter(u => u.role === UserRole.ADMIN);
  admins.forEach(adm => {
    notifications.unshift({
      id: "notif_" + Date.now() + "_" + Math.floor(Math.random() * 100),
      userId: adm.id,
      title: "New Payment Proof Uploaded",
      message: `User ${req.user!.username} uploaded payment proof for Order ${order.id}.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  });
  db.saveNotifications(notifications);

  db.logActivity(req.user!.id, req.user!.username, `Uploaded payment proof for order ${order.id}`);

  res.json({ success: true, paymentProofUrl: proofUrl, status: order.status });
});

// Admin verify/verify-status order payment
app.put("/api/orders/:id/verify-payment", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const { approve, rejectReason } = req.body;
  const orders = db.getOrders();
  const orderIdx = orders.findIndex(o => o.id === req.params.id);

  if (orderIdx === -1) {
    return res.status(404).json({ error: "Order not found." });
  }

  const order = orders[orderIdx];
  if (approve) {
    order.status = OrderStatus.PAID;
    order.paymentVerifiedAt = new Date().toISOString();
    order.paymentRejectReason = undefined;

    // Deduct stock of items ordered
    const products = db.getProducts();
    order.items.forEach(item => {
      const pIdx = products.findIndex(p => p.id === item.productId);
      if (pIdx !== -1) {
        products[pIdx].stock = Math.max(0, products[pIdx].stock - item.quantity);
      }
    });
    db.saveProducts(products);
  } else {
    order.status = OrderStatus.REJECTED;
    order.paymentRejectReason = rejectReason || "Invalid payment proof.";
  }

  order.updatedAt = new Date().toISOString();
  db.saveOrders(orders);

  // Notify customer
  const notifications = db.getNotifications();
  notifications.unshift({
    id: "notif_" + Date.now(),
    userId: order.userId,
    title: approve ? "Payment Verified & Approved!" : "Payment Rejected",
    message: approve 
      ? `Thank you! Your payment for order ${order.id} has been approved. We are preparing your fabric.` 
      : `Your payment verification for order ${order.id} was rejected. Reason: ${order.paymentRejectReason}`,
    isRead: false,
    createdAt: new Date().toISOString()
  });
  db.saveNotifications(notifications);

  db.logActivity(req.user!.id, req.user!.username, `${approve ? "Approved" : "Rejected"} payment for order ${order.id}`);

  res.json({ success: true, order });
});

// Admin add shipment/tracking
app.put("/api/orders/:id/shipping", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const { trackingNumber, status } = req.body;
  const orders = db.getOrders();
  const orderIdx = orders.findIndex(o => o.id === req.params.id);

  if (orderIdx === -1) return res.status(404).json({ error: "Order not found" });

  const order = orders[orderIdx];
  if (trackingNumber) {
    order.trackingNumber = trackingNumber;
  }
  if (status) {
    order.status = status; // e.g. SHIPPED or DELIVERED
  }

  order.updatedAt = new Date().toISOString();
  db.saveOrders(orders);

  // Notify user
  const notifications = db.getNotifications();
  let title = "Order Shipped";
  let message = `Great news! Your order ${order.id} has been shipped via ${order.shippingCourier}. Tracking: ${order.trackingNumber}`;
  
  if (status === OrderStatus.DELIVERED) {
    title = "Order Delivered";
    message = `Your order ${order.id} has been successfully delivered. Enjoy your Sade woven masterpiece!`;
  }

  notifications.unshift({
    id: "notif_" + Date.now(),
    userId: order.userId,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString()
  });
  db.saveNotifications(notifications);

  db.logActivity(req.user!.id, req.user!.username, `Updated shipping of order ${order.id} to ${order.status}`);

  res.json({ success: true, order });
});

// --- BLOG CMS ---
app.get("/api/blogs", (req, res) => {
  res.json(db.getBlogs());
});

app.get("/api/blogs/:slug", (req, res) => {
  const blogs = db.getBlogs();
  const blog = blogs.find(b => b.slug === req.params.slug);
  if (!blog) return res.status(404).json({ error: "Blog not found" });
  res.json(blog);
});

app.post("/api/blogs", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const blogs = db.getBlogs();
  const newBlog = {
    ...req.body,
    id: "blog_" + Date.now(),
    slug: req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
    author: req.user?.username || "Admin",
    createdAt: new Date().toISOString()
  };
  blogs.unshift(newBlog);
  db.saveBlogs(blogs);
  db.logActivity(req.user!.id, req.user!.username, `Created blog article: ${newBlog.title}`);
  res.status(201).json(newBlog);
});

app.put("/api/blogs/:id", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const blogs = db.getBlogs();
  const idx = blogs.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Blog not found" });

  blogs[idx] = { ...blogs[idx], ...req.body };
  db.saveBlogs(blogs);
  db.logActivity(req.user!.id, req.user!.username, `Updated blog article: ${blogs[idx].title}`);
  res.json(blogs[idx]);
});

app.delete("/api/blogs/:id", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const blogs = db.getBlogs();
  const idx = blogs.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Blog not found" });

  const deletedTitle = blogs[idx].title;
  blogs.splice(idx, 1);
  db.saveBlogs(blogs);
  db.logActivity(req.user!.id, req.user!.username, `Deleted blog article: ${deletedTitle}`);
  res.json({ success: true });
});

// --- GALLERY API ---
app.get("/api/gallery", (req, res) => {
  res.json(db.getGalleries());
});

app.post("/api/gallery", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const galleries = db.getGalleries();
  const newItem = {
    ...req.body,
    id: "gal_" + Date.now()
  };
  galleries.unshift(newItem);
  db.saveGalleries(galleries);
  res.status(201).json(newItem);
});

app.delete("/api/gallery/:id", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  const galleries = db.getGalleries();
  const idx = galleries.findIndex(g => g.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Item not found" });

  galleries.splice(idx, 1);
  db.saveGalleries(galleries);
  res.json({ success: true });
});

// --- REVIEWS API ---
app.get("/api/reviews/:productId", (req, res) => {
  const reviews = db.getReviews().filter(r => r.productId === req.params.productId);
  res.json(reviews);
});

app.get("/api/reviews/eligible/:productId", authenticateToken as any, (req: AuthRequest, res) => {
  try {
    const orders = db.getOrders();
    const hasPurchased = orders.some(o => 
      o.userId === req.user!.id && 
      (o.status === OrderStatus.PAID || o.status === OrderStatus.SHIPPED || o.status === OrderStatus.DELIVERED) &&
      o.items.some(item => item.productId === req.params.productId)
    );
    res.json({ eligible: hasPurchased });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/reviews", authenticateToken as any, (req: AuthRequest, res) => {
  const { productId, rating, comment } = req.body;
  if (!productId || !rating || !comment) {
    return res.status(400).json({ error: "ProductId, rating, and comment are required." });
  }

  // Verify purchase eligibility: only user who has bought this product and completed payment/shipment can review
  const orders = db.getOrders();
  const hasPurchased = orders.some(o => 
    o.userId === req.user!.id && 
    (o.status === OrderStatus.PAID || o.status === OrderStatus.SHIPPED || o.status === OrderStatus.DELIVERED) &&
    o.items.some(item => item.productId === productId)
  );

  if (!hasPurchased) {
    return res.status(403).json({ error: "Ulasan hanya dapat diberikan jika Anda telah membeli produk ini dan status pesanan Anda telah lunas." });
  }

  const reviews = db.getReviews();
  const newReview = {
    id: "rev_" + Date.now(),
    userId: req.user!.id,
    userName: req.user!.username,
    productId,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString()
  };

  reviews.unshift(newReview);
  db.saveReviews(reviews);

  // Recalculate average rating of product
  const products = db.getProducts();
  const pIdx = products.findIndex(p => p.id === productId);
  if (pIdx !== -1) {
    const productReviews = reviews.filter(r => r.productId === productId);
    const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    products[pIdx].rating = Number(avgRating.toFixed(1));
    products[pIdx].reviewsCount = productReviews.length;
    db.saveProducts(products);
  }

  db.logActivity(req.user!.id, req.user!.username, `Reviewed product ${productId}`);
  res.status(201).json(newReview);
});

// --- NOTIFICATIONS API ---
app.get("/api/notifications", authenticateToken as any, (req: AuthRequest, res) => {
  const notifications = db.getNotifications();
  const userNotifs = notifications.filter(n => n.userId === req.user?.id);
  res.json(userNotifs);
});

app.put("/api/notifications/read-all", authenticateToken as any, (req: AuthRequest, res) => {
  const notifications = db.getNotifications();
  notifications.forEach(n => {
    if (n.userId === req.user?.id) {
      n.isRead = true;
    }
  });
  db.saveNotifications(notifications);
  res.json({ success: true });
});

// --- ADMIN STATS API ---
app.get("/api/admin/stats", authenticateToken as any, requireAdmin as any, (req: AuthRequest, res) => {
  try {
    const orders = db.getOrders();
    const users = db.getUsers();
    const products = db.getProducts();
    const logs = db.getLogs();

    // Metric 1: Total Sales Revenue (Only APPROVED/PAID/SHIPPED/DELIVERED orders)
    const paidOrders = orders.filter(
      o => o.status === OrderStatus.PAID || o.status === OrderStatus.SHIPPED || o.status === OrderStatus.DELIVERED
    );
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    // Metric 2: Total Orders
    const totalOrdersCount = orders.length;

    // Metric 3: Total Customers (users with role USER)
    const totalCustomersCount = users.filter(u => u.role === UserRole.USER).length;

    // Metric 4: Category distribution in sales
    const categorySales: { [key: string]: number } = {};
    paidOrders.forEach(o => {
      o.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          categorySales[prod.categoryId] = (categorySales[prod.categoryId] || 0) + (item.price * item.quantity);
        }
      });
    });

    const categoryStats = Object.keys(categorySales).map(catId => {
      const cat = db.getCategories().find(c => c.id === catId);
      return {
        categoryName: cat ? cat.name : "Other",
        value: categorySales[catId]
      };
    });

    // Metric 5: Revenue Trend (Group by last 7 days)
    const revenueTrend: { [key: string]: number } = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().slice(0, 10);
      revenueTrend[dateString] = 0;
    }

    paidOrders.forEach(o => {
      const orderDate = o.createdAt.slice(0, 10);
      if (revenueTrend[orderDate] !== undefined) {
        revenueTrend[orderDate] += o.totalAmount;
      }
    });

    const revenueTrendStats = Object.keys(revenueTrend).map(date => ({
      date,
      revenue: revenueTrend[date]
    }));

    res.json({
      metrics: {
        totalRevenue,
        totalOrdersCount,
        totalCustomersCount,
        totalProductsCount: products.length
      },
      categoryStats,
      revenueTrendStats,
      activityLogs: logs.slice(0, 20) // send top 20 latest logs
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================================
// VITE OR STATIC ASSETS ROUTER
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
