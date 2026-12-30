import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Hari Vastra database...");

  // 1. Collections (modeled after samarpanentreprise.in)
  const collectionsData = [
    {
      name: "Laddoo Gopal Poshak",
      slug: "laddoo-gopal-poshak",
      description:
        "Handcrafted daily-wear and embroidered festive poshaks for Laddoo Gopal in sizes 0 no. to 8 no.",
      imageUrl: "/images/hero-poshak.jpg",
      featured: true,
      sortOrder: 1,
    },
    {
      name: "Radharani Poshak",
      slug: "radharani-poshak",
      description:
        "Graceful silk lehenga-choli sets, zari borders, and sheer chunris tailored for Radharani.",
      imageUrl: "/images/poshak-radharani.jpg",
      featured: true,
      sortOrder: 2,
    },
    {
      name: "Heavy Poshaks",
      slug: "heavy-poshaks",
      description:
        "Ornate zardosi, pearl, and kundan festive attire crafted for Janmashtami, Navratri & special seva.",
      imageUrl: "/images/hero-poshak.jpg",
      featured: true,
      sortOrder: 3,
    },
    {
      name: "Special Dresses",
      slug: "special-dresses",
      description:
        "Limited-edition seasonal & Gaur Nitai dress sets with matching pagri and patka.",
      imageUrl: "/images/poshak-radharani.jpg",
      featured: true,
      sortOrder: 4,
    },
    {
      name: "Deity Jewellery",
      slug: "deity-jewellery",
      description:
        "Gold-toned Kundan mukuts, pearl malas, earrings, and bangles for Laddoo Gopal & Radharani.",
      imageUrl: "/images/deity-jewellery.jpg",
      featured: true,
      sortOrder: 5,
    },
    {
      name: "Wooden Collection & Jhoola",
      slug: "wooden-collection",
      description:
        "Carved wooden jhoolas, sinhasans, and velvet cushions crafted for your home temple.",
      imageUrl: "/images/wooden-jhoola.jpg",
      featured: true,
      sortOrder: 6,
    },
    {
      name: "Gaur Nitai Dress",
      slug: "gaur-nitai-dress",
      description:
        "Vibrant silk dhoti-kurta and chadar sets thoughtfully stitched for Gaur Nitai seva.",
      imageUrl: "/images/hero-poshak.jpg",
      featured: false,
      sortOrder: 7,
    },
    {
      name: "New Arrivals",
      slug: "new-arrivals",
      description: "Freshly crafted devotional dresses, jewellery, and temple essentials.",
      imageUrl: "/images/poshak-radharani.jpg",
      featured: false,
      sortOrder: 8,
    },
    {
      name: "Pillow & Mattress Set",
      slug: "pillow-mattress-set",
      description:
        "Soft cotton and velvet bed sets, bolsters, and quilts for comfortable deity resting.",
      imageUrl: "/images/wooden-jhoola.jpg",
      featured: false,
      sortOrder: 9,
    },
  ];

  const colMap = new Map<string, string>();
  for (const col of collectionsData) {
    const record = await prisma.collection.upsert({
      where: { slug: col.slug },
      update: col,
      create: col,
    });
    colMap.set(col.slug, record.id);
  }

  // 2. Products with realistic variants
  const sizeLabels = ["0 no.", "1 no.", "2 no.", "3 no.", "4 no.", "5 no.", "6 no."];

  const productsData = [
    {
      title: "Emerald Zari Laddoo Gopal Poshak with Pagri",
      slug: "emerald-zari-laddoo-gopal-poshak",
      description:
        "Rich emerald green silk poshak adorned with fine gold zari work, delicate pearl edging, a matching patka stole, and a coordinating pearl pagri. Lightweight and comfortable for both daily worship and festive occasions.",
      material: "Art Silk, Zari Thread & Faux Pearls",
      careNote: "Gentle dry wipe with a soft cotton cloth. Store flat in a dry pouch.",
      images: JSON.stringify(["/images/hero-poshak.jpg", "/images/deity-jewellery.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "Bestseller",
      weightGrams: 180,
      basePrice: 349,
      compareAt: 499,
      skuPrefix: "HV-LG-EM",
      multiSize: true,
    },
    {
      title: "Mehendi Green Chunri Print Dress with Chunni",
      slug: "mehendi-green-chunri-print-dress",
      description:
        "Classic mehendi-green circular deity dress crafted with soft breathable lining and traditional golden gota patti trim. Comes with a matching sheer chunni.",
      material: "Cotton Silk Blend & Gota Patti",
      careNote: "Keep away from direct perfume or water spray.",
      images: JSON.stringify(["/images/hero-poshak.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      badge: "Popular",
      weightGrams: 150,
      basePrice: 249,
      compareAt: 349,
      skuPrefix: "HV-LG-MG",
      multiSize: true,
    },
    {
      title: "Blush Pink Silk Radharani Lehenga Choli Set",
      slug: "blush-pink-radharani-lehenga-choli",
      description:
        "Delicate blush-pink and gold silk Radharani poshak featuring hand-finished floral motifs, pearl tassels, and a netted chunri veil designed for graceful draping.",
      material: "Pure Feel Silk, Net & Pearl Border",
      careNote: "Store folded in muslin cloth to preserve zari shine.",
      images: JSON.stringify(["/images/poshak-radharani.jpg", "/images/deity-jewellery.jpg"]),
      collectionSlug: "radharani-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "New",
      weightGrams: 200,
      basePrice: 449,
      compareAt: 649,
      skuPrefix: "HV-RR-BP",
      multiSize: true,
    },
    {
      title: "Festive Rose Gold Radharani Poshak",
      slug: "festive-rose-gold-radharani-poshak",
      description:
        "Radiant rose-gold embroidered lehenga set paired with a bordered dupatta. Ideal for Janmashtami, Sharad Purnima, and temple shringar.",
      material: "Brocade Silk & Zari Lace",
      careNote: "Dry clean only if required; dust gently with soft brush.",
      images: JSON.stringify(["/images/poshak-radharani.jpg"]),
      collectionSlug: "radharani-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      badge: "Festive",
      weightGrams: 220,
      basePrice: 549,
      compareAt: 799,
      skuPrefix: "HV-RR-RG",
      multiSize: true,
    },
    {
      title: "Royal Kundan & Pearl Heavy Festival Poshak",
      slug: "royal-kundan-heavy-festival-poshak",
      description:
        "Signature heavy ceremonial dress embellished with hand-placed kundan stones, multi-layered pearl borders, and intricate gold threadwork. Includes matching pagri and patka.",
      material: "Velvet Silk Base, Kundan Stones & Pearls",
      careNote: "Store in the provided protective box.",
      images: JSON.stringify(["/images/hero-poshak.jpg", "/images/poshak-radharani.jpg"]),
      collectionSlug: "heavy-poshaks",
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: true,
      badge: "Limited",
      weightGrams: 300,
      basePrice: 799,
      compareAt: 1099,
      skuPrefix: "HV-HP-RK",
      multiSize: true,
    },
    {
      title: "Special Gaur Nitai Silk Dhoti & Chadar Set",
      slug: "gaur-nitai-silk-dhoti-chadar",
      description:
        "Auspicious matching pair attire for Gaur Nitai featuring soft pleated dhotis, embroidered kurtas, and zari-edged chadars.",
      material: "Premium Art Silk",
      careNote: "Spot clean gently.",
      images: JSON.stringify(["/images/hero-poshak.jpg"]),
      collectionSlug: "gaur-nitai-dress",
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      badge: "Pair Set",
      weightGrams: 260,
      basePrice: 649,
      compareAt: 849,
      skuPrefix: "HV-GN-SD",
      multiSize: true,
    },
    {
      title: "Complete Kundan & Pearl Deity Shringar Jewellery Set",
      slug: "kundan-pearl-deity-shringar-set",
      description:
        "Complete handcrafted shringar set containing an ornate mukut crown, layered pearl mala necklace, matching earrings, and miniature bangles suitable for Laddoo Gopal and Radharani.",
      material: "Gold-Plated Brass, Kundan & Faux Pearls",
      careNote: "Wipe dry after seva and store in an airtight zip bag.",
      images: JSON.stringify(["/images/deity-jewellery.jpg"]),
      collectionSlug: "deity-jewellery",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "Complete Set",
      weightGrams: 120,
      basePrice: 399,
      compareAt: 599,
      skuPrefix: "HV-JW-KP",
      multiSize: false,
      customVariants: [
        { label: "Small (0–2 no.)", price: 349, compareAt: 499, stock: 18 },
        { label: "Medium (3–5 no.)", price: 399, compareAt: 599, stock: 24 },
        { label: "Large (6–8 no.)", price: 499, compareAt: 699, stock: 12 },
      ],
    },
    {
      title: "Pearl Rani Haar & Mukut Combo for Radharani",
      slug: "pearl-rani-haar-mukut-combo",
      description:
        "Graceful double-layered pearl rani haar paired with a matching pearl-studded crown designed specially for Radharani shringar.",
      material: "Faux Pearls, Stone Work & Brass Base",
      careNote: "Keep away from moisture and kumkum stains.",
      images: JSON.stringify(["/images/deity-jewellery.jpg"]),
      collectionSlug: "deity-jewellery",
      isFeatured: true,
      isNewArrival: false,
      isBestSeller: false,
      badge: null,
      weightGrams: 100,
      basePrice: 299,
      compareAt: 429,
      skuPrefix: "HV-JW-RH",
      multiSize: false,
      customVariants: [
        { label: "Standard (4–6 inch)", price: 299, compareAt: 429, stock: 20 },
        { label: "Grand (7–10 inch)", price: 379, compareAt: 529, stock: 15 },
      ],
    },
    {
      title: "Hand-Carved Wooden Deity Jhoola with Brass Chains",
      slug: "carved-wooden-deity-jhoola",
      description:
        "Finely carved solid wood miniature swing (jhoola) featuring antique brass chains, tiny decorative bells, and a plush red velvet seat cushion.",
      material: "Seasoned Wood, Brass Fittings & Velvet",
      careNote: "Clean with a dry microfiber cloth.",
      images: JSON.stringify(["/images/wooden-jhoola.jpg"]),
      collectionSlug: "wooden-collection",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "Handcrafted",
      weightGrams: 1100,
      basePrice: 1299,
      compareAt: 1799,
      skuPrefix: "HV-WD-JH",
      multiSize: false,
      customVariants: [
        { label: "Small (for 0–3 no.)", price: 1099, compareAt: 1499, stock: 8 },
        { label: "Medium (for 4–6 no.)", price: 1299, compareAt: 1799, stock: 6 },
        { label: "Large (for 7–8 no.)", price: 1699, compareAt: 2299, stock: 4 },
      ],
    },
    {
      title: "Royal Carved Wooden Sinhasan with Velvet Cushion",
      slug: "royal-wooden-sinhasan",
      description:
        "Traditional carved wooden throne (sinhasan) finished with subtle antique polish and cushioned velvet seating for daily home mandir placement.",
      material: "Solid Wood & Velvet",
      careNote: "Keep away from direct sunlight and dampness.",
      images: JSON.stringify(["/images/wooden-jhoola.jpg"]),
      collectionSlug: "wooden-collection",
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: false,
      badge: null,
      weightGrams: 850,
      basePrice: 899,
      compareAt: 1299,
      skuPrefix: "HV-WD-SN",
      multiSize: false,
      customVariants: [
        { label: "Small (6 × 5 inch)", price: 799, compareAt: 1099, stock: 10 },
        { label: "Medium (9 × 7 inch)", price: 899, compareAt: 1299, stock: 9 },
        { label: "Large (12 × 9 inch)", price: 1249, compareAt: 1699, stock: 5 },
      ],
    },
    {
      title: "Soft Velvet Deity Pillow & Mattress Bed Set",
      slug: "velvet-pillow-mattress-set",
      description:
        "Plush 4-piece resting set including one quilted mattress, one soft pillow, and two matching side bolsters crafted for gentle daily seva.",
      material: "Micro Velvet & Soft Cotton Fill",
      careNote: "Hand wash gently in cool water if needed.",
      images: JSON.stringify(["/images/wooden-jhoola.jpg", "/images/poshak-radharani.jpg"]),
      collectionSlug: "pillow-mattress-set",
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      badge: "Comfort Set",
      weightGrams: 240,
      basePrice: 279,
      compareAt: 399,
      skuPrefix: "HV-PM-VS",
      multiSize: false,
      customVariants: [
        { label: "For 0–2 no.", price: 229, compareAt: 329, stock: 16 },
        { label: "For 3–5 no.", price: 279, compareAt: 399, stock: 22 },
        { label: "For 6–8 no.", price: 349, compareAt: 499, stock: 14 },
      ],
    },
    {
      title: "Janmashtami Special Peacock Theme Poshak",
      slug: "janmashtami-peacock-theme-poshak",
      description:
        "Celebratory peacock-inspired dress set combining deep teal, antique gold zari, and pearl detailing. A devotional favorite for special festivals.",
      material: "Silk Blend, Zari Embroidery & Pearls",
      careNote: "Store in dry pouch away from humidity.",
      images: JSON.stringify(["/images/hero-poshak.jpg"]),
      collectionSlug: "special-dresses",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "Special",
      weightGrams: 210,
      basePrice: 599,
      compareAt: 849,
      skuPrefix: "HV-SP-PT",
      multiSize: true,
    },
    {
      title: "Sky Blue Crochet Laddoo Gopal Poshak with Yellow & Maroon Flower Border",
      slug: "sky-blue-crochet-laddoo-gopal-poshak",
      description:
        "Vibrant hand-knitted sky blue woolen crochet poshak featuring four 3D yellow and maroon floral accents, a cheerful yellow and maroon scalloped border, and soft maroon neckline trim. Warm, cozy, and ideal for daily seva and winter festive wear.",
      material: "Soft Hand-Knitted Wool (Crochet)",
      careNote: "Hand wash gently in cold water with mild detergent. Dry flat in shade.",
      images: JSON.stringify(["/images/dresses/crochet-sky-blue-floral.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "Handmade",
      weightGrams: 150,
      basePrice: 420,
      compareAt: 649,
      skuPrefix: "HV-CR-SB",
      multiSize: false,
      customVariants: [420, 430, 445, 460, 470, 485, 495].map((price, idx) => ({
        label: sizeLabels[idx],
        price,
        compareAt: 649,
        stock: 10,
      })),
    },
    {
      title: "Layered Pink & Cream Scalloped Crochet Laddoo Gopal Poshak",
      slug: "layered-pink-cream-crochet-laddoo-gopal-poshak",
      description:
        "Delicate double-layered rose-pink woolen crochet dress finished with soft cream scalloped edging. Designed with a plush, ruffled circular flare for an adorable and comfortable fit during cool mornings and winter worship.",
      material: "Soft Hand-Knitted Wool (Crochet)",
      careNote: "Hand wash gently in cold water with mild detergent. Dry flat in shade.",
      images: JSON.stringify(["/images/dresses/crochet-pink-layered.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "New",
      weightGrams: 150,
      basePrice: 410,
      compareAt: 599,
      skuPrefix: "HV-CR-PL",
      multiSize: false,
      customVariants: [410, 420, 435, 450, 460, 475, 485].map((price, idx) => ({
        label: sizeLabels[idx],
        price,
        compareAt: 599,
        stock: 10,
      })),
    },
    {
      title: "Cream & Rose Pink Floral Crochet Laddoo Gopal Poshak",
      slug: "cream-rose-pink-floral-crochet-laddoo-gopal-poshak",
      description:
        "Soft cream hand-crocheted Laddoo Gopal poshak with a rose-pink trimmed choli and delicate pink scalloped border edged in cream. Lightweight yet warm wool yarn keeps Thakurji snug and graceful.",
      material: "Soft Hand-Knitted Wool (Crochet)",
      careNote: "Hand wash gently in cold water with mild detergent. Dry flat in shade.",
      images: JSON.stringify(["/images/dresses/crochet-cream-pink-floral.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      badge: "Handmade",
      weightGrams: 150,
      basePrice: 400,
      compareAt: 579,
      skuPrefix: "HV-CR-CP",
      multiSize: false,
      customVariants: [400, 415, 425, 440, 450, 465, 475].map((price, idx) => ({
        label: sizeLabels[idx],
        price,
        compareAt: 579,
        stock: 10,
      })),
    },
    {
      title: "Peacock Teal & Cream Swirl Crochet Laddoo Gopal Poshak",
      slug: "peacock-teal-cream-swirl-crochet-laddoo-gopal-poshak",
      description:
        "Handcrafted pinwheel-swirl woolen crochet poshak blending creamy white yarn with rich peacock-teal ribbed ridges, teal scalloped tips, a neat cream border, and a matching dori tie for effortless dressing.",
      material: "Soft Hand-Knitted Wool (Crochet)",
      careNote: "Hand wash gently in cold water with mild detergent. Dry flat in shade.",
      images: JSON.stringify(["/images/dresses/crochet-teal-cream-swirl.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "Winter Special",
      weightGrams: 150,
      basePrice: 425,
      compareAt: 649,
      skuPrefix: "HV-CR-TS",
      multiSize: false,
      customVariants: [425, 440, 450, 465, 475, 490, 500].map((price, idx) => ({
        label: sizeLabels[idx],
        price,
        compareAt: 649,
        stock: 10,
      })),
    },
    {
      title: "Forest Green & Cream Petal Crochet Laddoo Gopal Poshak",
      slug: "forest-green-cream-petal-crochet-laddoo-gopal-poshak",
      description:
        "Elegant deep forest-green hand-knitted woolen poshak layered with cream petal motifs and a refined cream scalloped outer border. Soft, durable wool makes it perfect for everyday temple shringar.",
      material: "Soft Hand-Knitted Wool (Crochet)",
      careNote: "Hand wash gently in cold water with mild detergent. Dry flat in shade.",
      images: JSON.stringify(["/images/dresses/crochet-forest-green-cream.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      badge: "New",
      weightGrams: 150,
      basePrice: 415,
      compareAt: 599,
      skuPrefix: "HV-CR-FG",
      multiSize: false,
      customVariants: [415, 425, 440, 450, 465, 480, 490].map((price, idx) => ({
        label: sizeLabels[idx],
        price,
        compareAt: 599,
        stock: 10,
      })),
    },
    {
      title: "Ivory White & Gold Stone Crochet Poshak with Matching Cap",
      slug: "ivory-white-gold-stone-crochet-poshak-with-cap",
      description:
        "Luxurious fluffy ivory-white woolen crochet poshak accented with sparkling gold stone lines and scalloped edges, paired with a matching white crochet cap (pagri) embellished with gold stones. Ideal for Ekadashi, Purnima, and festive seva.",
      material: "Soft Hand-Knitted Wool (Crochet)",
      careNote: "Hand wash gently in cold water with mild detergent. Dry flat in shade.",
      images: JSON.stringify(["/images/dresses/crochet-ivory-gold-stone.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "With Cap",
      weightGrams: 150,
      basePrice: 440,
      compareAt: 679,
      skuPrefix: "HV-CR-IG",
      multiSize: false,
      customVariants: [440, 450, 460, 470, 480, 490, 500].map((price, idx) => ({
        label: sizeLabels[idx],
        price,
        compareAt: 679,
        stock: 10,
      })),
    },
    {
      title: "Crimson Red & Ivory White Scalloped Crochet Laddoo Gopal Poshak",
      slug: "crimson-red-ivory-white-scalloped-crochet-laddoo-gopal-poshak",
      description:
        "Auspicious crimson-red and ivory-white handmade woolen crochet poshak featuring an ivory center and choli, alternating red-and-white patterned flare, and a rich crimson scalloped ring finished with a soft ivory edge.",
      material: "Soft Hand-Knitted Wool (Crochet)",
      careNote: "Hand wash gently in cold water with mild detergent. Dry flat in shade.",
      images: JSON.stringify(["/images/dresses/crochet-crimson-white-scallop.jpg"]),
      collectionSlug: "laddoo-gopal-poshak",
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      badge: "Festive",
      weightGrams: 150,
      basePrice: 420,
      compareAt: 629,
      skuPrefix: "HV-CR-CW",
      multiSize: false,
      customVariants: [420, 430, 445, 460, 470, 485, 495].map((price, idx) => ({
        label: sizeLabels[idx],
        price,
        compareAt: 629,
        stock: 10,
      })),
    },
  ];

  const createdProductIds: string[] = [];

  for (const p of productsData) {
    const collectionId = colMap.get(p.collectionSlug)!;
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        description: p.description,
        material: p.material,
        careNote: p.careNote,
        images: p.images,
        collectionId,
        isFeatured: p.isFeatured,
        isNewArrival: p.isNewArrival,
        isBestSeller: p.isBestSeller,
        badge: p.badge,
        weightGrams: p.weightGrams,
      },
      create: {
        title: p.title,
        slug: p.slug,
        description: p.description,
        material: p.material,
        careNote: p.careNote,
        images: p.images,
        collectionId,
        isFeatured: p.isFeatured,
        isNewArrival: p.isNewArrival,
        isBestSeller: p.isBestSeller,
        badge: p.badge,
        weightGrams: p.weightGrams,
      },
    });
    createdProductIds.push(product.id);

    if (p.multiSize) {
      for (let i = 0; i < sizeLabels.length; i++) {
        const sku = `${p.skuPrefix}-${i}`;
        const priceStep = i * 40;
        await prisma.productVariant.upsert({
          where: { sku },
          update: {
            label: sizeLabels[i],
            price: p.basePrice + priceStep,
            compareAtPrice: p.compareAt + priceStep,
            sortOrder: i,
          },
          create: {
            productId: product.id,
            label: sizeLabels[i],
            sku,
            price: p.basePrice + priceStep,
            compareAtPrice: p.compareAt + priceStep,
            stock: i === 6 ? 3 : 10 + i * 2,
            sortOrder: i,
          },
        });
      }
    } else if (p.customVariants) {
      for (let i = 0; i < p.customVariants.length; i++) {
        const v = p.customVariants[i];
        const sku = `${p.skuPrefix}-${i + 1}`;
        await prisma.productVariant.upsert({
          where: { sku },
          update: {
            label: v.label,
            price: v.price,
            compareAtPrice: v.compareAt,
            stock: v.stock,
            sortOrder: i,
          },
          create: {
            productId: product.id,
            label: v.label,
            sku,
            price: v.price,
            compareAtPrice: v.compareAt,
            stock: v.stock,
            sortOrder: i,
          },
        });
      }
    }
  }

  // 3. Reviews
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0 && createdProductIds.length >= 4) {
    await prisma.review.createMany({
      data: [
        {
          productId: createdProductIds[0],
          authorName: "Ananya Sharma",
          rating: 5,
          comment:
            "The emerald zari finish is gorgeous and fits my 3 no. Laddoo Gopal perfectly. Fast dispatch and neat packaging!",
          verified: true,
        },
        {
          productId: createdProductIds[0],
          authorName: "Ritu Agarwal",
          rating: 5,
          comment:
            "Very soft lining inside and the pearl pagri looks divine. Will definitely order again for Janmashtami.",
          verified: true,
        },
        {
          productId: createdProductIds[2],
          authorName: "Meera Joshi",
          rating: 5,
          comment:
            "Such graceful stitching and soft blush color. The chunri drapes beautifully.",
          verified: true,
        },
        {
          productId: createdProductIds[6],
          authorName: "Kavita Verma",
          rating: 4,
          comment:
            "Good shine and complete set at a very fair price. Packed safely in bubble wrap.",
          verified: true,
        },
        {
          productId: createdProductIds[8],
          authorName: "Sandeep Gupta",
          rating: 5,
          comment:
            "Solid wooden finish with neat brass chains. Arrived safely within 4 days.",
          verified: true,
        },
      ],
    });
  }

  // 4. Coupons
  await prisma.coupon.upsert({
    where: { code: "HARI10" },
    update: {},
    create: {
      code: "HARI10",
      discountType: "PERCENT",
      value: 10,
      minOrder: 499,
      active: true,
    },
  });
  await prisma.coupon.upsert({
    where: { code: "SEVA50" },
    update: {},
    create: {
      code: "SEVA50",
      discountType: "FLAT",
      value: 50,
      minOrder: 600,
      active: true,
    },
  });

  // 5. Sample Orders with Live Tracking timelines (so /track-order works immediately!)
  const firstProduct = await prisma.product.findFirst({
    where: { slug: "emerald-zari-laddoo-gopal-poshak" },
    include: { variants: true },
  });

  if (firstProduct && firstProduct.variants[2]) {
    const sampleOrder = await prisma.order.upsert({
      where: { orderNumber: "HV-1001" },
      update: {},
      create: {
        orderNumber: "HV-1001",
        customerName: "Priya Deshmukh",
        email: "priya.demo@harivastra.in",
        phone: "9876543210",
        addressLine1: "42, Shanti Nagar, Civil Lines",
        city: "Jaipur",
        state: "Rajasthan",
        pincode: "302006",
        subtotal: 429,
        shippingFee: 50,
        codFee: 0,
        discountAmount: 0,
        total: 479,
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        orderStatus: "SHIPPED",
        razorpayOrderId: "order_demo_1001",
        razorpayPaymentId: "pay_demo_1001",
        items: {
          create: [
            {
              productId: firstProduct.id,
              variantId: firstProduct.variants[2].id,
              title: firstProduct.title,
              variantLabel: firstProduct.variants[2].label,
              imageUrl: "/images/hero-poshak.jpg",
              unitPrice: firstProduct.variants[2].price,
              quantity: 1,
              lineTotal: firstProduct.variants[2].price,
            },
          ],
        },
        shipment: {
          create: {
            provider: "MOCK",
            courierName: "Delhivery Surface",
            awbCode: "HVAWB88421093",
            trackingUrl: "/track-order?order=HV-1001",
            estimatedDelivery: "2 Jan 2027",
            currentStatus: "IN_TRANSIT",
            events: {
              create: [
                {
                  status: "ORDER_CONFIRMED",
                  description: "Order confirmed and sent for sacred quality check & packing.",
                  location: "Hari Vastra Studio",
                  eventTime: new Date(Date.now() - 1000 * 60 * 60 * 50),
                },
                {
                  status: "PICKED_UP",
                  description: "Parcel picked up by Delhivery Surface courier executive.",
                  location: "Origin Hub",
                  eventTime: new Date(Date.now() - 1000 * 60 * 60 * 32),
                },
                {
                  status: "IN_TRANSIT",
                  description: "Shipment arrived at regional sorting facility and dispatched onward.",
                  location: "Jaipur Regional Hub",
                  eventTime: new Date(Date.now() - 1000 * 60 * 60 * 8),
                },
              ],
            },
          },
        },
      },
    });
    console.log("Seeded demo order:", sampleOrder.orderNumber);
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
