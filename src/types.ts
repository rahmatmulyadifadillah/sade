/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = "ADMIN",
  USER = "USER",
}

export enum OrderStatus {
  PENDING_PAYMENT = "PENDING_PAYMENT",
  AWAITING_VERIFICATION = "AWAITING_VERIFICATION",
  PAID = "PAID",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  REJECTED = "REJECTED",
}

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  passwordHash?: string; // Kept secure on backend
}

export interface Address {
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  daysToWeave?: number;
  price: number;
  discount: number; // Percentage, e.g. 10 for 10%
  stock: number;
  description: string;
  motifStory: string;
  artisanName: string;
  artisanAvatar: string;
  artisanExperience: string; // e.g., "25 Years weaving"
  images: string[];
  rating: number;
  reviewsCount: number;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isLimitedEdition: boolean;
  isFlashSale?: boolean;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  customOptions?: CustomWovenOptions;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
}

export interface CustomWovenOptions {
  motif: string;
  color: string;
  size: string; // e.g. "200x100 cm"
  notes?: string;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  shippingAddress: Address;
  shippingCourier: string; // JNE, J&T, etc.
  shippingCost: number;
  trackingNumber?: string;
  paymentProofUrl?: string;
  paymentVerifiedAt?: string;
  paymentRejectReason?: string;
  rewardPointsEarned: number;
  couponCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  customOptions?: CustomWovenOptions;
}

export interface PaymentProof {
  orderId: string;
  uploadedAt: string;
  proofUrl: string;
  senderName: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl: string;
  category: string;
  author: string;
  readTime: string;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  type: "photo" | "video";
  videoUrl?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface WebsiteSettings {
  storeName: string;
  whatsappNumber: string;
  instagramUsername: string;
  facebookUrl: string;
  tiktokUsername: string;
  supportEmail: string;
  paymentBankName: string;
  paymentAccountNo: string;
  paymentAccountHolder: string; // Rahmat Mulyadi Fadillah
  addressDetails: string;
  flashSaleActive?: boolean;
  flashSaleEndsAt?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
}
