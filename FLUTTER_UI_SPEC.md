# LEGACY STORE — Flutter UI & Design System Specification

> **Copy-Paste Prompt for Antigravity (Flutter):**
> *"Read `FLUTTER_UI_SPEC.md` and build the **LEGACY STORE** mobile app in Flutter using this exact luxury minimalist UI, color palette, typography, component structure, and backend API endpoints. Match the web storefront's clean white/obsidian/gold aesthetic, smooth animations, and responsive layouts."*

---

## 1. Visual Identity & Design System (`ThemeData`)

### Color Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `obsidian` | `#0A0A0A` | Primary buttons, active pills, dark hero sections, app bar accents |
| `pureWhite` | `#FFFFFF` | Cards, drawers, modals, primary backgrounds |
| `offWhite` | `#FAFAFA` | Scaffold background |
| `neutralBorder` | `#E5E5E5` | Card borders, dividers, input borders |
| `imperialGold` | `#F59E0B` | VIP badges, promo pills, hot drop accents |
| `crimsonRose` | `#E11D48` | Active wishlist heart (`HeartFilled`), discount badges (`-20%`), delete/error |
| `emeraldGreen` | `#10B981` | In-stock indicators, success toasts, delivered status |
| `royalIndigo` | `#4F46E5` | Info accents, analytics/admin highlights |

### Typography (`google_fonts`)
- **Display / Headings**: `Playfair Display` (Bold / Black, uppercase, tight letter-spacing)
- **Body / UI**: `Inter` (Regular / Medium / SemiBold)
- **Prices, Badges & Codes**: `JetBrains Mono` (Bold, uppercase, `letterSpacing: 1.2`)

### Shapes & Elevation
- **Cards**: `BorderRadius.circular(16)` with `1px` `#E5E5E5` border and soft shadow (`BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 16, offset: Offset(0, 6))`)
- **Primary Buttons**: `BorderRadius.circular(12)`, height `48`, `#0A0A0A` background, `#FFFFFF` bold uppercase text
- **Pills / Badges**: `BorderRadius.circular(999)`

---

## 2. Screen-by-Screen UI Blueprint

### A. Home Screen (`HomePage`)
1. **Top Announcement Bar**: Full-width `#0A0A0A` strip with centered white uppercase text: `"FREE WORLDWIDE EXPRESS SHIPPING ON ORDERS OVER $200 | LEGACY STORE"`.
2. **AppBar**:
   - Left: Hamburger Menu (`Drawer`)
   - Center: `LEGACY` serif logo
   - Right: Search icon, Wishlist icon (with badge), Shopping Bag icon (with item count badge)
3. **Hero Section**: Full-bleed dark `#0F1316` banner with editorial photography, bold uppercase headline, and pill-shaped `"LET'S TALK"` / `"EXPLORE"` CTA button.
4. **Category Horizontal Bar**: Scrollable pill chips (`All`, `Shirts`, `T-Shirts`, `Footwear`, `Outerwear`, `Accessories`).
5. **Featured Products Grid**: 2-column `GridView` using `ProductCard` (`3:4` aspect ratio image, top-left `NEW` / `-20%` / `HOT` badge, top-right circular Wishlist heart button `#E11D48` when active, product title, price, and quick `Add to Bag` / `Buy Now`).

### B. Shop & Filter Screen (`ShopPage`)
- Top Search Bar (`Search products...`)
- Horizontal Category Filter Chips + Filter Bottom Sheet (`Price RangeSlider`, `Sizes`, `Colors`, `Sort By: Latest / Price Low-High / Price High-Low`)
- 2-Column Product Grid with empty-state reset button.

### C. Product Detail Screen (`ProductDetailPage`)
- Swipeable `PageView` image gallery with thumbnail strip below.
- Category tag + Product Title (Serif Bold) + Price & Strikethrough Original Price.
- **Color Swatches** (tapping switches the gallery image to that color's mapped image from `color_images`).
- **Size Selector Pills** (`S`, `M`, `L`, `XL`).
- **Quantity Stepper** (`- 1 +`) + `"In Stock & Ready to Ship"` green pulse dot.
- **Bottom Action Bar**:
  - Square Wishlist Heart Button (`#E11D48` when saved)
  - `ADD TO BAG` (White button, `#0A0A0A` border)
  - `BUY NOW` (Solid `#0A0A0A` button with gold accent)

### D. Shopping Bag & Wishlist Bottom Sheets / Drawers
- **Empty State**: Clean centered icon + message + `"DISCOVER COLLECTION"` / `"EXPLORE COLLECTIONS"` button that closes the sheet and navigates to `ShopPage`.
- **Shopping Bag**:
  - Item list with thumbnail, size/color tags, quantity stepper, and remove button.
  - **Promo Code Input** + **Available Active Promo Pills** fetched from `GET /api/promotions` (tapping a pill auto-applies `LUXE10`, `WELCOME20`, `VIP15`, `FREESHIP`, etc.).
  - **Summary Box**: Subtotal, Discount, Estimated Shipping, Total.
  - Full-width `"PROCEED TO CHECKOUT"` button.

### E. Checkout & Bakong KHQR Screen
- Shipping Form (`Full Name`, `Email`, `Phone`, `Shipping Address`).
- Delivery Method (`Standard` vs `Express`).
- Payment Method Selector:
  - **Bakong KHQR** (renders QR code from `POST /api/bakong/generate-khqr` + polls `POST /api/bakong/check-status`)
  - **Credit / Debit Card**
  - **Cash on Delivery**

### F. User Account & Order History (`UserAccountPage`)
- Profile Header Card (Circular gold-rimmed avatar uploaded to Cloudinary, Name, Email, Phone, `Edit Profile` & `Sign Out` buttons).
- 4 Stat Cards (`Purchases`, `Total Value`, `Deliveries`, `Wishlist`).
- Order History List with status pills (`Order Confirmed`, `Preparing`, `Courier En Route`, `Delivered`).

---

## 3. Backend API & Failover Configuration

- **Primary Base URL**: `https://legacy-store-z3u6.onrender.com/api`
- **Fallback Base URL**: `https://legacy-store.onrender.com/api` (auto-failover on `502`/`503`/timeout)
- **Media CDN**: Cloudinary (`cloudName: f2fikysb`, `uploadPreset: legacy_store`)

### Key Endpoints
- `GET /products`, `GET /products/{id}`, `GET /products/{id}/reviews`, `POST /products/{id}/reviews`
- `GET /categories`
- `GET /promotions`, `POST /promotions/validate` (`{ "code": "LUXE10" }`)
- `POST /login`, `POST /register`, `PUT /users/{id}`
- `GET /orders?email=...`, `POST /orders`
- `POST /bakong/generate-khqr`, `POST /bakong/check-status`
