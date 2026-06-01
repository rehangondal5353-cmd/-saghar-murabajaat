import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

type SeedProduct = {
  name: string;
  category: string;
  featured: boolean;
  description: string;
  benefits: string;
  howToUse?: string;
  variants: { weight: string; price: number; stock: number }[];
};

const PRODUCTS: SeedProduct[] = [
  {
    name: "Muraba Amla",
    category: "muraba",
    featured: true,
    description:
      "Muraba Amla is a traditional preserve made from Indian Gooseberry, one of the richest sources of Vitamin C in nature. Prepared using authentic Unani methods with pure sugar syrup and natural spices.",
    benefits:
      "Rich in Vitamin C | Boosts immunity | Improves digestion | Good for hair and skin | Natural antioxidant",
    howToUse:
      "Take 1-2 pieces daily in the morning on an empty stomach. Can be consumed directly or with warm water or milk.",
    variants: [
      { weight: "500g", price: 780, stock: 50 },
      { weight: "1000g", price: 1500, stock: 50 },
    ],
  },
  {
    name: "Muraba Gajar",
    category: "muraba",
    featured: true,
    description:
      "Muraba Gajar is a wholesome preserve of fresh carrots cooked in natural sugar syrup. A beloved traditional treat rich in beta-carotene and essential vitamins.",
    benefits:
      "Rich in beta-carotene | Good for eyesight | Boosts immunity | Great for skin | High in fiber",
    variants: [
      { weight: "500g", price: 500, stock: 40 },
      { weight: "1000g", price: 950, stock: 40 },
    ],
  },
  {
    name: "Muraba Saib",
    category: "muraba",
    featured: false,
    description:
      "Muraba Saib is crafted from fresh apples preserved in pure sugar syrup. A heart-healthy preserve used in traditional Unani medicine to strengthen the cardiovascular system.",
    benefits:
      "Strengthens heart | Rich in antioxidants | Good for cholesterol | Improves digestion | Natural energy boost",
    variants: [
      { weight: "500g", price: 530, stock: 35 },
      { weight: "1000g", price: 1050, stock: 35 },
    ],
  },
  {
    name: "Muraba Bahi",
    category: "muraba",
    featured: false,
    description:
      "Muraba Bahi is made from the rare and nutritious Quince fruit. Known in Unani medicine for its powerful therapeutic properties for digestive and respiratory health.",
    benefits:
      "Aids digestion | Respiratory health | Urinary health | Anti-inflammatory | Rich in vitamins",
    variants: [
      { weight: "500g", price: 780, stock: 30 },
      { weight: "1000g", price: 1500, stock: 30 },
    ],
  },
  {
    name: "Muraba Hareer",
    category: "muraba",
    featured: true,
    description:
      "Muraba Hareer is one of the most prized preserves in Unani medicine, made from Chebulic Myrobalan — known as the king of medicines. Powerful digestive and respiratory tonic.",
    benefits:
      "Powerful digestive aid | Respiratory tonic | Natural detox | Anti-aging properties | Strengthens memory",
    variants: [
      { weight: "500g", price: 1030, stock: 25 },
      { weight: "1000g", price: 2050, stock: 25 },
    ],
  },
  {
    name: "Gulqand",
    category: "gulqand",
    featured: true,
    description:
      "Gulqand is a sweet preserve of fresh rose petals, one of the most cooling and soothing remedies in Unani medicine. Handcrafted from the finest rose petals with pure sugar, no additives.",
    benefits:
      "Cooling effect on body | Reduces heat | Improves digestion | Great for skin | Natural stress reliever",
    howToUse:
      "Take 1-2 teaspoons daily. Can be mixed with milk, spread on bread, or taken directly.",
    variants: [
      { weight: "500g", price: 330, stock: 60 },
      { weight: "1000g", price: 650, stock: 60 },
    ],
  },
  {
    name: "Bamboo Murabba",
    category: "muraba",
    featured: false,
    description:
      "Bamboo Murabba is a rare traditional delicacy made from tender young bamboo shoots preserved in natural sugar syrup. A unique Unani health preserve with powerful healing properties.",
    benefits:
      "Rich in silica | Good for joints | Strengthens bones | Anti-inflammatory | Digestive benefits",
    variants: [
      { weight: "500g", price: 1330, stock: 20 },
      { weight: "1000g", price: 2650, stock: 20 },
    ],
  },
  {
    name: "Mixed Achar",
    category: "achar",
    featured: false,
    description:
      "Our Mixed Achar is crafted from hand-picked seasonal vegetables blended with traditional Pakistani spices and pure mustard oil. A bold, authentic flavor that brings every meal alive.",
    benefits:
      "Probiotic properties | Aids digestion | Rich in spices | Natural preservatives only | Traditional recipe",
    howToUse:
      "Use as a condiment with any meal. Pairs perfectly with rice, roti, and curries.",
    variants: [
      { weight: "500g", price: 430, stock: 45 },
      { weight: "1000g", price: 750, stock: 45 },
    ],
  },
];

async function main() {
  console.log("🌱 Seeding Saghar Murabajaat...");

  // Admin user
  const email = (process.env.ADMIN_EMAIL ?? "admin@saghar.pk").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "change-me-please";
  const name = process.env.ADMIN_NAME ?? "Saghar Admin";
  const hashed = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { email },
    update: { password: hashed, name },
    create: { email, password: hashed, name },
  });
  console.log(`✓ Admin ready → ${email}`);

  // Products
  for (const p of PRODUCTS) {
    const slug = slugify(p.name);
    await prisma.product.upsert({
      where: { slug },
      update: {
        name: p.name,
        category: p.category,
        featured: p.featured,
        description: p.description,
        benefits: p.benefits,
        howToUse: p.howToUse ?? null,
        active: true,
      },
      create: {
        name: p.name,
        slug,
        category: p.category,
        featured: p.featured,
        description: p.description,
        benefits: p.benefits,
        howToUse: p.howToUse ?? null,
        images: [],
        active: true,
        variants: { create: p.variants },
      },
    });
    console.log(`✓ Product → ${p.name}`);
  }

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
