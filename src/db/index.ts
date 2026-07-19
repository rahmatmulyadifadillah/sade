/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { 
  User, UserRole, Product, Category, Order, CartItem, 
  WishlistItem, Review, BlogPost, GalleryItem, Notification, 
  WebsiteSettings, ActivityLog, OrderStatus
} from "../types.ts";

const DATA_DIR = path.join(process.cwd(), "data");

// Utility to ensure data directory and files exist
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Default settings
const DEFAULT_SETTINGS: WebsiteSettings = {
  storeName: "Tenun Desa Sade Lombok",
  whatsappNumber: "+6281339638842",
  instagramUsername: "tenun_desasade",
  facebookUrl: "https://facebook.com/tenun_desasade",
  tiktokUsername: "tenun_desasade",
  supportEmail: "tenunsade@gmail.com",
  paymentBankName: "Bank Mandiri",
  paymentAccountNo: "161-00-123456-7",
  paymentAccountHolder: "Rahmat Mulyadi Fadillah",
  addressDetails: "Desa Wisata Sade, Rembitan, Pujut, Kabupaten Lombok Tengah, Nusa Tenggara Barat 83573",
  flashSaleActive: true,
  flashSaleEndsAt: "2026-07-29T18:00:00"
};

// Default categories
const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "cat_songket",
    name: "Songket",
    slug: "songket",
    description: "Kain tenun premium bersulam benang emas atau perak, khusus untuk upacara adat dan warisan budaya luhur.",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "cat_ikat",
    name: "Ikat",
    slug: "ikat",
    description: "Tenun ikat lungsi tradisional dengan pewarnaan ikat celup bermotif geometris khas Sade yang indah.",
    imageUrl: "https://images.unsplash.com/photo-1606722590583-6951b5ea92ce?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "cat_sarung",
    name: "Sarung",
    slug: "sarung",
    description: "Sarung tenun serbaguna, nyaman, dan indah untuk upacara adat maupun busana harian.",
    imageUrl: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "cat_selendang",
    name: "Selendang",
    slug: "selendang",
    description: "Syal dan selendang tenun elegan untuk mempercantik busana tradisional maupun modern.",
    imageUrl: "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "cat_tas",
    name: "Tas",
    slug: "tas",
    description: "Tas kokoh berbahan kain tenun tradisional, memadukan fungsionalitas modern dengan warisan Lombok.",
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "cat_dompet",
    name: "Dompet",
    slug: "dompet",
    description: "Dompet dan kantong minimalis berestetika tinggi dengan motif lokal khas Sade.",
    imageUrl: "https://images.unsplash.com/photo-1627124124068-7d4255d7f4c8?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "cat_aksesoris",
    name: "Aksesoris",
    slug: "aksesoris",
    description: "Gelang, bando, dan lanyard buatan tangan hasil karya pengrajin muda Desa Sade.",
    imageUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80"
  },
  {
    id: "cat_homedecor",
    name: "Dekorasi Rumah",
    slug: "home-decoration",
    description: "Taplak meja tenun, hiasan dinding, dan sarung bantal yang menghadirkan kehangatan etnik di setiap sudut ruangan.",
    imageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80"
  }
];

/// Default products
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "prod_subahnale",
    name: "Songket Subahnale Premium Gold",
    slug: "songket-subahnale-premium-gold",
    categoryId: "cat_songket",
    price: 3500000,
    discount: 10,
    stock: 5,
    description: "Tenunan paling legendaris dan sakral dari Desa Sade. Kata 'Subahnale' berasal dari kalimat 'Subhanallah' (Maha Suci Allah). Konon, para penenun dahulu mengucapkan kalimat zikir ini di setiap helaian benang yang dimasukkan, karena motifnya sangat rumit dan membutuhkan konsentrasi tinggi serta waktu berbulan-bulan untuk menyelesaikannya. Disulam dengan benang logam keemasan di atas katun premium yang lembut.",
    motifStory: "Motif ini melambangkan hubungan spiritual yang mendalam, kesabaran, dan rasa syukur. Dalam budaya Sade, menyelesaikan tenunan Subahnale dianggap sebagai bukti kedewasaan, kesabaran, dan ketulusan seorang wanita terhadap seni dan keluarganya.",
    artisanName: "Ibu Inaq Esah",
    artisanAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    artisanExperience: "38 Tahun menenun sebagai master",
    images: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1606722590583-6951b5ea92ce?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 0.0,
    reviewsCount: 0,
    isBestSeller: true,
    isNewArrival: false,
    isLimitedEdition: true,
    isFlashSale: true
  },
  {
    id: "prod_keker",
    name: "Ikat Keker Sade Indigo Blue",
    slug: "ikat-keker-sade-indigo-blue",
    categoryId: "cat_ikat",
    price: 1800000,
    discount: 0,
    stock: 8,
    description: "Kain tenun ikat lungsi menawan yang menggunakan pewarna alami dari tanaman Indigofera lokal. Motif 'Keker' menggambarkan burung merak atau merpati yang saling berhadapan di bawah pohon suci. Ditenun dengan katun pintal dua lapis, menghasilkan helaian kain yang kokoh namun tetap sejuk saat dikenakan.",
    motifStory: "Motif Keker melambangkan cinta, kesetiaan, dan keharmonisan rumah tangga dalam adat Lombok. Motif ini menggambarkan dua jiwa yang saling menjaga dengan rasa hormat, menjadikannya kado pernikahan bernilai tinggi.",
    artisanName: "Ibu Inaq Aminah",
    artisanAvatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&q=80",
    artisanExperience: "22 Tahun spesialis pewarna alami",
    images: [
      "https://images.unsplash.com/photo-1606722590583-6951b5ea92ce?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 0.0,
    reviewsCount: 0,
    isBestSeller: true,
    isNewArrival: true,
    isLimitedEdition: false
  },
  {
    id: "prod_serat_penginang",
    name: "Sarung Serat Penginang Terracotta",
    slug: "sarung-serat-penginang-terracotta",
    categoryId: "cat_sarung",
    price: 950000,
    discount: 15,
    stock: 12,
    description: "Sarung tradisional dengan motif 'Serat Penginang' (wadah sirih pinang). Diwarnai dengan pewarna alami dari kulit kayu mahoni (menghasilkan warna terracotta hangat yang menawan) dan sabut kelapa. Katun pintal lembut yang sangat nyaman di kulit.",
    motifStory: "Dalam kebudayaan Lombok, menyajikan sirih pinang melambangkan keramahan, penghormatan, dan awal dari musyawarah yang damai. Mengenakan motif ini menunjukkan keterbukaan hati, kemurahan hati, dan kesiapan menyambut tamu.",
    artisanName: "Ibu Inaq Selimah",
    artisanAvatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80",
    artisanExperience: "15 Tahun pengalaman menenun",
    images: [
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 0.0,
    reviewsCount: 0,
    isBestSeller: false,
    isNewArrival: false,
    isLimitedEdition: false,
    isFlashSale: true
  },
  {
    id: "prod_bintang_empat",
    name: "Selendang Bintang Empat Gold-Crimson",
    slug: "selendang-bintang-empat-gold-crimson",
    categoryId: "cat_selendang",
    price: 650000,
    discount: 5,
    stock: 15,
    description: "Selendang dekoratif bermotif 'Bintang Empat'. Dasar katun merah crimson dihiasi sulaman benang emas pakan tambahan. Sangat cocok memberikan sentuhan warisan budaya premium pada blazer, gaun, atau busana formal modern.",
    motifStory: "Motif Bintang Empat melambangkan empat arah mata angin, menyimbolkan keseimbangan, tuntunan, dan orientasi spiritual dalam hidup. Menjadi doa agar pemakainya selalu menemukan jalan yang benar, tetap membumi, dan dilindungi dalam perjalanan.",
    artisanName: "Ibu Inaq Esah",
    artisanAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    artisanExperience: "38 Tahun menenun sebagai master",
    images: [
      "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 0.0,
    reviewsCount: 0,
    isBestSeller: true,
    isNewArrival: false,
    isLimitedEdition: false
  },
  {
    id: "prod_tas_sade_casual",
    name: "Tas Tote Kasual Kanvas Tenun Sade",
    slug: "handcrafted-sade-canvas-woven-tote",
    categoryId: "cat_tas",
    price: 350000,
    discount: 0,
    stock: 20,
    description: "Tas tote harian yang kokoh memadukan kanvas organik tebal dengan saku depan dari kain tenun asli Lombok. Dilengkapi dengan pegangan kulit sapi asli, kompartemen ponsel di dalam, dan ritsleting logam yang aman.",
    motifStory: "Dibuat sebagai bagian dari koperasi pemberdayaan perempuan muda di Desa Sade, memanfaatkan sisa kain tenun premium hasil pemotongan pakaian adat untuk meminimalkan limbah tekstil. Setiap saku memiliki pola unik.",
    artisanName: "Koperasi Remaja Sade",
    artisanAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    artisanExperience: "Kolektif pengrajin muda (berdiri sejak 2018)",
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 0.0,
    reviewsCount: 0,
    isBestSeller: false,
    isNewArrival: true,
    isLimitedEdition: false
  },
  {
    id: "prod_dompet_ethnic",
    name: "Clutch Wallet Tenun Etnik Sade",
    slug: "ethnic-sade-woven-clutch-wallet",
    categoryId: "cat_dompet",
    price: 180000,
    discount: 0,
    stock: 30,
    description: "Clutch wallet bermotif indah dari kain tenun ikat buatan tangan. Dilengkapi dengan tali pergelangan tangan, 8 slot kartu, dan kompartemen koin beritsleting di bagian tengah. Muat untuk semua jenis smartphone standar dengan nyaman.",
    motifStory: "Ditenun oleh generasi muda penenun Sade, menggunakan motif geometris warisan turun-temurun. Clutch kecil ini merepresentasikan modernisasi kerajinan tenun tradisional agar relevan di era modern.",
    artisanName: "Koperasi Remaja Sade",
    artisanAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    artisanExperience: "Kolektif pengrajin muda (berdiri sejak 2018)",
    images: [
      "https://images.unsplash.com/photo-1627124124068-7d4255d7f4c8?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 0.0,
    reviewsCount: 0,
    isBestSeller: false,
    isNewArrival: false,
    isLimitedEdition: false
  },
  {
    id: "prod_gelang_sade",
    name: "Set Gelang Rajut Tradisional Sade",
    slug: "hand-braided-traditional-sade-bracelet-set",
    categoryId: "cat_aksesoris",
    price: 45000,
    discount: 0,
    stock: 100,
    description: "Satu set berisi 3 gelang rajutan tangan dari benang tenun khas Sade. Cocok untuk semua ukuran pergelangan tangan dengan simpul geser yang dapat disesuaikan. Gelang ini secara tradisional diberikan kepada pengunjung Desa Sade sebagai lambang persahabatan.",
    motifStory: "Dirajut menggunakan sisa benang pewarnaan alam dari kulit kayu, akar, dan bunga. Dalam budaya Sade, rajutan benang ini melambangkan pengikat hati para pelancong agar selalu merindukan keindahan pulau Lombok.",
    artisanName: "Pemuda Desa Sade",
    artisanAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    artisanExperience: "Kolektif kerajinan anak-anak dan pemuda Sade",
    images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80"
    ],
    rating: 0.0,
    reviewsCount: 0,
    isBestSeller: true,
    isNewArrival: false,
    isLimitedEdition: false
  }
];

// Default blogs
const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: "blog_intro",
    title: "Memahami Makna Sakral di Balik Tenun Subahnale Lombok",
    slug: "understanding-sacred-art-lombok-tenun-subahnale",
    summary: "Temukan sejarah mendalam, aturan adat, dan perjalanan spiritual penuh konsentrasi yang dibutuhkan untuk menenun kain Subahnale yang legendaris di Desa Sade.",
    content: "Desa Wisata Sade di Lombok Tengah berdiri kokoh sebagai benteng budaya Sasak yang masih murni. Di balik dinding tanah liat dan lumbung beratap ilalang, ritme kehidupan ratusan tahun lalu tetap terjaga. Berjalanlah ke rumah mana saja, dan Anda akan mendengar ketukan kayu alat tenun tradisional (Panta/Sesek). Di antara semua motif yang ditenun di sini, tidak ada yang memiliki makna spiritual seberat Songket Subahnale.\n\nSubahnale adalah puncak pencapaian seni tenun Sasak. Secara historis, gadis-gadis Sasak tidak diizinkan untuk menikah sampai mereka menguasai teknik tenunan khusus ini. Namanya sendiri berasal dari lafal zikir Islam 'Subhanallah' (Maha Suci Allah). Para tetua menceritakan bahwa pada zaman dahulu, polanya begitu rumit dan pengerjaannya sangat melelahkan sehingga para penenun terus membisikkan kalimat zikir memohon kesabaran untuk menyelesaikannya.\n\nSetiap kain Subahnale dapat memakan waktu hingga tiga bulan pengerjaan. Penenun secara manual memasukkan benang emas atau perak helai demi helai ke dalam kerapatan benang katun lungsi. Motifnya menggambarkan bintang segi delapan islami, bunga teratai, dan petak-petak sawah. Ini adalah proses yang lambat, meditatif, dan sakral yang mengikat jiwa sang penenun dengan warisan leluhurnya.",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
    category: "Budaya & Warisan",
    author: "Rahmat Mulyadi Fadillah",
    readTime: "5 menit baca",
    createdAt: "2026-07-10T10:00:00Z"
  },
  {
    id: "blog_nature",
    title: "Warna-Warni dari Hutan: Rahasia Resep Pewarna Alami Desa Sade",
    slug: "colors-of-forest-sades-secret-natural-dye-recipes",
    summary: "Bagaimana para pengrajin Sade mengekstrak warna merah terracotta hangat, biru indigo pekat, dan kuning emas dari kulit kayu mahoni, daun indigofera, dan kunyit.",
    content: "Di era pewarna sintetis yang instan, Desa Sade tetap mendedikasikan diri pada pewarnaan alami. Di belakang gubuk penenun, Anda dapat menemukan periuk tanah liat raksasa mengepul di atas tungku kayu bakar, berisi kulit kayu, dedaunan, dan serabut buah.\n\nMaster penenun kami, Ibu Inaq Aminah, menjelaskan bahwa palet warna alami khas Sade sepenuhnya berasal dari tumbuhan lokal Lombok:\n\n1. Biru (Indigo): Diekstrak dari daun tanaman Indigofera (Tarum). Daun difermentasi dalam air kapur untuk menghasilkan larutan pewarna biru navy yang pekat.\n2. Terracotta/Cokelat: Bersumber dari kulit kayu pohon Mahoni (Suren). Merebus kulit kayu ini menghasilkan rona warna tanah yang hangat dan kaya.\n3. Kuning/Emas: Diekstrak dari akar Kunyit segar yang dipadukan dengan daun mangga.\n4. Hijau: Dibuat dengan merebus daun pepaya yang dicampur dengan perasan air indigo.\n\nPewarna alami ini tidak hanya ramah lingkungan, tetapi juga memberikan aroma khas yang lembut pada kain tenun Sade serta menghasilkan gradasi warna yang semakin matang dan indah seiring berjalannya waktu.",
    imageUrl: "https://images.unsplash.com/photo-1606722590583-6951b5ea92ce?auto=format&fit=crop&w=800&q=80",
    category: "Keahlian Pengrajin",
    author: "Rahmat Mulyadi Fadillah",
    readTime: "4 menit baca",
    createdAt: "2026-07-15T09:30:00Z"
  }
];

// Default galleries
const DEFAULT_GALLERIES: GalleryItem[] = [
  {
    id: "gal_1",
    title: "Ibu Inaq Esah di Alat Tenunnya",
    description: "Master penenun tertua di Sade yang masih aktif, menenun pesanan khusus Songket Subahnale sutra di dalam Bale Tani (rumah tradisional Sasak).",
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    type: "photo"
  },
  {
    id: "gal_2",
    title: "Periuk Tanah Liat Pewarna Alami",
    description: "Gulungan benang katun direndam dalam fermentasi pewarna indigo alami di dalam periuk tanah liat tradisional.",
    imageUrl: "https://images.unsplash.com/photo-1606722590583-6951b5ea92ce?auto=format&fit=crop&w=800&q=80",
    type: "photo"
  },
  {
    id: "gal_3",
    title: "Gerbang Masuk Tradisional Desa Sade",
    description: "Pintu gerbang bambu ikonik menyambut para pengunjung di Desa Wisata Sade, tempat tradisi Sasak telah tumbuh subur selama lima belas generasi.",
    imageUrl: "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=800&q=80",
    type: "photo"
  }
];

// Default reviews
const DEFAULT_REVIEWS: Review[] = [];

// Read/Write helper functions
function readData<T>(fileName: string, defaultData: T): T {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), "utf8");
    return defaultData;
  }
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Error reading database file ${fileName}:`, error);
    return defaultData;
  }
}

function writeData<T>(fileName: string, data: T) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, fileName);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error(`Error writing database file ${fileName}:`, error);
  }
}

// Database module interface
export const db = {
  // Database Initializer (creates the default files on startup)
  init: () => {
    ensureDataDir();
    
    // Seed settings
    readData<WebsiteSettings>("settings.json", DEFAULT_SETTINGS);

    // Seed categories
    readData<Category[]>("categories.json", DEFAULT_CATEGORIES);

    // Seed products
    readData<Product[]>("products.json", DEFAULT_PRODUCTS);

    // Seed blogs
    readData<BlogPost[]>("blogs.json", DEFAULT_BLOGS);

    // Seed galleries
    readData<GalleryItem[]>("galleries.json", DEFAULT_GALLERIES);

    // Seed reviews
    readData<Review[]>("reviews.json", DEFAULT_REVIEWS);

    // Seed notifications
    readData<Notification[]>("notifications.json", []);

    // Seed activity logs
    readData<ActivityLog[]>("activity_logs.json", []);

    // Seed orders
    readData<Order[]>("orders.json", []);

    // Seed carts
    readData<CartItem[]>("carts.json", []);

    // Seed wishlists
    readData<WishlistItem[]>("wishlists.json", []);

    // Seed users with default admin and default regular user
    const usersFile = path.join(DATA_DIR, "users.json");
    if (!fs.existsSync(usersFile)) {
      const adminPasswordHash = bcrypt.hashSync("admin123", 10);
      const userPasswordHash = bcrypt.hashSync("user123", 10);

      const defaultUsers = [
        {
          id: "usr_admin",
          fullName: "Rahmat Mulyadi Fadillah",
          username: "rahmat_admin",
          email: "rahmat@sade.com",
          phone: "+6281234567800",
          role: UserRole.ADMIN,
          passwordHash: adminPasswordHash,
          createdAt: new Date().toISOString()
        },
        {
          id: "usr_budi",
          fullName: "Budi Santoso",
          username: "budi_buyer",
          email: "user@sade.com",
          phone: "+628789012345",
          role: UserRole.USER,
          passwordHash: userPasswordHash,
          createdAt: new Date().toISOString()
        }
      ];
      fs.writeFileSync(usersFile, JSON.stringify(defaultUsers, null, 2), "utf8");
      console.log("Database initialized with default admin (rahmat@sade.com / admin123) and user (user@sade.com / user123)");
    }
  },

  // USERS
  getUsers: (): (User & { passwordHash?: string })[] => readData("users.json", []),
  saveUsers: (users: (User & { passwordHash?: string })[]) => writeData("users.json", users),

  // CATEGORIES
  getCategories: (): Category[] => readData("categories.json", DEFAULT_CATEGORIES),
  saveCategories: (categories: Category[]) => writeData("categories.json", categories),

  // PRODUCTS
  getProducts: (): Product[] => readData("products.json", DEFAULT_PRODUCTS),
  saveProducts: (products: Product[]) => writeData("products.json", products),

  // CART
  getCart: (): CartItem[] => readData("carts.json", []),
  saveCart: (cart: CartItem[]) => writeData("carts.json", cart),

  // WISHLIST
  getWishlist: (): WishlistItem[] => readData("wishlists.json", []),
  saveWishlist: (wishlist: WishlistItem[]) => writeData("wishlists.json", wishlist),

  // ORDERS
  getOrders: (): Order[] => readData("orders.json", []),
  saveOrders: (orders: Order[]) => writeData("orders.json", orders),

  // REVIEWS
  getReviews: (): Review[] => readData("reviews.json", DEFAULT_REVIEWS),
  saveReviews: (reviews: Review[]) => writeData("reviews.json", reviews),

  // BLOGS
  getBlogs: (): BlogPost[] => readData("blogs.json", DEFAULT_BLOGS),
  saveBlogs: (blogs: BlogPost[]) => writeData("blogs.json", blogs),

  // GALLERIES
  getGalleries: (): GalleryItem[] => readData("galleries.json", DEFAULT_GALLERIES),
  saveGalleries: (galleries: GalleryItem[]) => writeData("galleries.json", galleries),

  // NOTIFICATIONS
  getNotifications: (): Notification[] => readData("notifications.json", []),
  saveNotifications: (notifications: Notification[]) => writeData("notifications.json", notifications),

  // SETTINGS
  getSettings: (): WebsiteSettings => readData("settings.json", DEFAULT_SETTINGS),
  saveSettings: (settings: WebsiteSettings) => writeData("settings.json", settings),

  // ACTIVITY LOGS
  getLogs: (): ActivityLog[] => readData("activity_logs.json", []),
  saveLogs: (logs: ActivityLog[]) => writeData("activity_logs.json", logs),

  // Log activity helper
  logActivity: (userId: string, userName: string, action: string) => {
    const logs = readData<ActivityLog[]>("activity_logs.json", []);
    const newLog: ActivityLog = {
      id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      userId,
      userName,
      action,
      timestamp: new Date().toISOString()
    };
    logs.unshift(newLog); // Newest first
    writeData("activity_logs.json", logs.slice(0, 500)); // Limit to last 500
  }
};
