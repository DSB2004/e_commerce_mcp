import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client"; // Match your generator output path.
import { config } from "../src/config";

const databaseUrl = config.databaseUrl;
if (!databaseUrl) throw new Error("DATABASE_URL is missing");
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

type Family = {
  name: string;
  description: string;
  keywords: string[];
  variants: [string, number][]; // Variant name and selling price in INR (rupees).
};

const catalog: Record<string, Family[]> = {
  home: [
    {
      name: "Smart LED TV",
      description: "Smart television for streaming and home entertainment.",
      keywords: ["television", "tv", "streaming", "display"],
      variants: [
        ["32-inch HD", 11999],
        ["43-inch Full HD", 19999],
        ["50-inch 4K", 29999],
        ["55-inch 4K", 37999],
        ["65-inch QLED 4K", 59999],
      ],
    },
    {
      name: "Air Purifier",
      description: "Indoor air purifier for filtering airborne particles.",
      keywords: ["air filter", "air purifier", "dust", "hepa"],
      variants: [
        ["Compact HEPA", 4499],
        ["Bedroom HEPA", 6999],
        ["Living Room HEPA", 9999],
        ["Smart Wi-Fi", 13999],
        ["Large Room HEPA", 18999],
      ],
    },
    {
      name: "Vacuum Cleaner",
      description: "Electric vacuum for everyday household cleaning.",
      keywords: ["vacuum", "cleaning", "floor", "dust"],
      variants: [
        ["Handheld 600W", 1999],
        ["Canister 1200W", 4499],
        ["Wet and Dry 15L", 5999],
        ["Cordless Stick", 8999],
        ["Robot with Dock", 19999],
      ],
    },
    {
      name: "Washing Machine",
      description: "Washing appliance for household laundry.",
      keywords: ["laundry", "washer", "washing machine"],
      variants: [
        ["6kg Semi Automatic", 8999],
        ["7kg Top Load", 14999],
        ["8kg Top Load", 18999],
        ["7kg Front Load", 25999],
        ["9kg Front Load", 36999],
      ],
    },
    {
      name: "Air Conditioner",
      description:
        "Room cooling appliance with adjustable temperature settings.",
      keywords: ["ac", "air conditioner", "cooling", "inverter"],
      variants: [
        ["1 Ton Window", 24999],
        ["1 Ton Split Inverter", 29999],
        ["1.5 Ton Split Inverter", 35999],
        ["1.5 Ton 5 Star Inverter", 42999],
        ["2 Ton Split Inverter", 49999],
      ],
    },
    {
      name: "Electric Fan",
      description: "Electric fan for indoor air circulation.",
      keywords: ["fan", "cooling", "air circulation"],
      variants: [
        ["400mm Table", 1499],
        ["1200mm Ceiling", 1999],
        ["400mm Pedestal", 2499],
        ["BLDC Ceiling", 3499],
        ["Remote Tower", 4999],
      ],
    },
    {
      name: "Water Heater",
      description: "Electric water heating appliance for bathroom use.",
      keywords: ["geyser", "water heater", "bathroom"],
      variants: [
        ["3L Instant", 2499],
        ["6L Instant", 3499],
        ["10L Storage", 4999],
        ["15L Storage", 6499],
        ["25L Storage", 8999],
      ],
    },
    {
      name: "Home Security Camera",
      description: "Camera for monitoring residential spaces.",
      keywords: ["cctv", "camera", "security", "surveillance"],
      variants: [
        ["1080p Indoor", 1499],
        ["2K Pan Tilt", 2299],
        ["1080p Outdoor", 2999],
        ["2K Video Doorbell", 4499],
        ["4K Outdoor Wi-Fi", 6999],
      ],
    },
    {
      name: "Smart Light",
      description: "Energy-efficient lighting for household spaces.",
      keywords: ["led", "bulb", "lighting", "smart home"],
      variants: [
        ["9W Wi-Fi Bulb", 499],
        ["12W RGB Bulb", 799],
        ["5m RGB Strip", 1299],
        ["24W Ceiling Panel", 1799],
        ["Smart Floor Lamp", 3499],
      ],
    },
    {
      name: "Home Audio Speaker",
      description:
        "Speaker system for listening to music and television audio.",
      keywords: ["speaker", "audio", "soundbar", "music"],
      variants: [
        ["20W Bluetooth", 1499],
        ["40W Stereo", 2999],
        ["80W Soundbar", 5999],
        ["120W Soundbar with Subwoofer", 9999],
        ["5.1 Home Theatre", 17999],
      ],
    },
  ],
  kitchen: [
    {
      name: "Air Fryer",
      description:
        "Countertop appliance for hot-air cooking and crisping food.",
      keywords: ["air fryer", "cooking", "frying"],
      variants: [
        ["2L Manual", 2499],
        ["3.5L Digital", 3999],
        ["5L Digital", 5499],
        ["6.5L Window", 7499],
        ["9L Dual Basket", 11999],
      ],
    },
    {
      name: "Mixer Grinder",
      description:
        "Kitchen appliance for blending, grinding and preparing ingredients.",
      keywords: ["mixer", "grinder", "blender", "spices"],
      variants: [
        ["500W 2 Jar", 1799],
        ["750W 3 Jar", 2799],
        ["1000W 3 Jar", 3999],
        ["750W Juicer Mixer", 4499],
        ["1200W Heavy Duty", 6999],
      ],
    },
    {
      name: "Microwave Oven",
      description: "Countertop oven for reheating and preparing food.",
      keywords: ["microwave", "oven", "heating", "cooking"],
      variants: [
        ["20L Solo", 5499],
        ["23L Grill", 7499],
        ["25L Convection", 10999],
        ["28L Convection", 13999],
        ["32L Convection", 17999],
      ],
    },
    {
      name: "Electric Kettle",
      description:
        "Electric kettle for boiling water for beverages and cooking.",
      keywords: ["kettle", "water", "tea", "boiler"],
      variants: [
        ["0.5L Travel", 699],
        ["1L Stainless Steel", 899],
        ["1.5L Glass", 1199],
        ["1.8L Double Wall", 1599],
        ["1.7L Temperature Control", 2499],
      ],
    },
    {
      name: "Induction Cooktop",
      description:
        "Electric induction cooking surface with adjustable heat settings.",
      keywords: ["induction", "cooktop", "stove", "cooking"],
      variants: [
        ["1200W Compact", 1599],
        ["1600W Digital", 2299],
        ["1800W Touch", 2999],
        ["2000W Preset", 3599],
        ["Dual Zone 3500W", 8999],
      ],
    },
    {
      name: "Refrigerator",
      description:
        "Kitchen refrigeration appliance for storing food and drinks.",
      keywords: ["fridge", "refrigerator", "freezer", "cooling"],
      variants: [
        ["90L Mini", 8999],
        ["190L Single Door", 13999],
        ["260L Double Door", 24999],
        ["340L Frost Free", 35999],
        ["500L Side by Side", 64999],
      ],
    },
    {
      name: "Coffee Maker",
      description: "Electric appliance for preparing coffee at home.",
      keywords: ["coffee", "espresso", "beverage", "brewing"],
      variants: [
        ["2 Cup Drip", 1299],
        ["6 Cup Drip", 2199],
        ["12 Cup Programmable", 3499],
        ["15 Bar Espresso", 8999],
        ["Automatic Espresso with Grinder", 24999],
      ],
    },
    {
      name: "Electric Rice Cooker",
      description: "Countertop cooker for rice and everyday meal preparation.",
      keywords: ["rice cooker", "steamer", "cooking"],
      variants: [
        ["0.6L Mini", 1299],
        ["1L Classic", 1799],
        ["1.8L Keep Warm", 2499],
        ["2.8L Family", 3499],
        ["5L Digital Multi Cooker", 5999],
      ],
    },
    {
      name: "Water Purifier",
      description: "Kitchen water filtration appliance for drinking water.",
      keywords: ["water purifier", "ro", "uv", "filter"],
      variants: [
        ["UV Wall Mount", 3999],
        ["6L RO", 7499],
        ["8L RO UV", 9999],
        ["10L RO UV UF", 13999],
        ["RO Under Sink", 17999],
      ],
    },
    {
      name: "Electric Food Processor",
      description:
        "Electric food preparation appliance for chopping and mixing.",
      keywords: ["food processor", "chopper", "food preparation"],
      variants: [
        ["300W Mini Chopper", 1199],
        ["500W Compact", 2499],
        ["750W Multi Blade", 4999],
        ["1000W with Dough Attachment", 7999],
        ["1200W Stand Mixer Processor", 12999],
      ],
    },
  ],
  personal: [
    {
      name: "Wireless Earbuds",
      description: "Compact wireless earphones for music and calls.",
      keywords: ["earbuds", "tws", "bluetooth", "earphones"],
      variants: [
        ["Basic Bluetooth", 799],
        ["Low Latency Gaming", 1299],
        ["ENC Calling", 1799],
        ["Active Noise Cancelling", 2999],
        ["ANC Wireless Charging", 5499],
      ],
    },
    {
      name: "Headphones",
      description:
        "Personal audio headphones for music, calls and entertainment.",
      keywords: ["headphones", "headset", "audio", "music"],
      variants: [
        ["Wired On Ear", 699],
        ["Wired Over Ear", 1499],
        ["Bluetooth Foldable", 2499],
        ["Wireless ANC", 4999],
        ["Studio Monitor Wired", 7999],
      ],
    },
    {
      name: "Smartwatch",
      description: "Wearable device for notifications and activity tracking.",
      keywords: ["smart watch", "wearable", "fitness", "watch"],
      variants: [
        ["1.4-inch LCD", 1499],
        ["1.8-inch Calling", 2499],
        ["1.43-inch AMOLED", 3999],
        ["GPS Sport", 6999],
        ["AMOLED GPS Premium", 10999],
      ],
    },
    {
      name: "Power Bank",
      description:
        "Portable battery for charging compatible electronic devices.",
      keywords: ["powerbank", "power bank", "portable charger", "battery"],
      variants: [
        ["5000mAh Slim", 699],
        ["10000mAh 18W", 1199],
        ["10000mAh Magnetic 20W", 2199],
        ["20000mAh 22.5W", 1999],
        ["25000mAh 65W", 4999],
      ],
    },
    {
      name: "Electric Trimmer",
      description: "Rechargeable grooming tool for trimming hair or beard.",
      keywords: ["trimmer", "grooming", "beard", "hair"],
      variants: [
        ["Corded Basic", 699],
        ["USB Rechargeable", 999],
        ["Water Resistant Beard", 1599],
        ["Multi Groom Kit", 2499],
        ["Professional Hair Clipper", 3999],
      ],
    },
    {
      name: "Hair Dryer",
      description: "Electric styling appliance for drying hair.",
      keywords: ["hair dryer", "grooming", "styling", "blow dryer"],
      variants: [
        ["1000W Travel", 699],
        ["1200W Foldable", 999],
        ["1600W Cool Shot", 1499],
        ["2000W Ionic", 2499],
        ["High Speed Brushless", 5999],
      ],
    },
    {
      name: "Electric Toothbrush",
      description: "Powered toothbrush for everyday oral care.",
      keywords: ["toothbrush", "oral care", "dental", "sonic"],
      variants: [
        ["Battery Operated", 499],
        ["Rechargeable Rotary", 999],
        ["Sonic 3 Mode", 1699],
        ["Sonic 5 Mode with Timer", 2499],
        ["Travel Case Premium", 3999],
      ],
    },
    {
      name: "Mobile Charger",
      description: "Wall adapter for charging compatible phones and tablets.",
      keywords: ["charger", "usb c", "adapter", "fast charging"],
      variants: [
        ["10W USB A", 299],
        ["20W USB C PD", 699],
        ["33W Dual Port", 999],
        ["65W GaN", 1999],
        ["100W GaN Multi Port", 3499],
      ],
    },
    {
      name: "Portable Bluetooth Speaker",
      description: "Battery powered speaker for portable music playback.",
      keywords: ["speaker", "bluetooth", "portable", "music"],
      variants: [
        ["3W Pocket", 499],
        ["5W Clip On", 899],
        ["10W Splash Resistant", 1499],
        ["20W Outdoor", 2499],
        ["40W Party", 4999],
      ],
    },
    {
      name: "Tablet",
      description:
        "Touchscreen portable device for browsing, reading and entertainment.",
      keywords: ["tablet", "android", "touchscreen", "mobile"],
      variants: [
        ["8-inch 3GB 32GB", 6999],
        ["10-inch 4GB 64GB", 10999],
        ["10-inch 6GB 128GB", 15999],
        ["11-inch 8GB 128GB", 22999],
        ["12-inch 8GB 256GB", 32999],
      ],
    },
  ],
  office: [
    {
      name: "Computer Monitor",
      description: "External display for desktop and laptop workstations.",
      keywords: ["monitor", "display", "screen", "pc"],
      variants: [
        ["22-inch Full HD", 5999],
        ["24-inch IPS Full HD", 8499],
        ["27-inch QHD", 14999],
        ["27-inch 4K IPS", 22999],
        ["34-inch Ultrawide QHD", 32999],
      ],
    },
    {
      name: "Computer Keyboard",
      description: "Keyboard for everyday computer typing and productivity.",
      keywords: ["keyboard", "pc peripheral", "typing", "computer"],
      variants: [
        ["Wired Full Size", 399],
        ["Wireless Compact", 999],
        ["Bluetooth Multi Device", 1799],
        ["Mechanical TKL", 2999],
        ["Low Profile Wireless Mechanical", 5999],
      ],
    },
    {
      name: "Computer Mouse",
      description: "Pointing device for desktop and laptop computers.",
      keywords: ["mouse", "pc peripheral", "computer", "wireless"],
      variants: [
        ["Wired Optical", 299],
        ["Wireless 2.4GHz", 599],
        ["Silent Bluetooth", 999],
        ["Ergonomic Vertical", 1499],
        ["Multi Device Precision", 2999],
      ],
    },
    {
      name: "Printer",
      description: "Printer for office and home document printing.",
      keywords: ["printer", "printing", "document", "office"],
      variants: [
        ["Inkjet Single Function", 3499],
        ["Inkjet All in One", 5499],
        ["Monochrome Laser", 8999],
        ["Colour Ink Tank", 13999],
        ["Duplex Laser All in One", 22999],
      ],
    },
    {
      name: "USB Hub and Dock",
      description:
        "Connectivity accessory for expanding compatible computer ports.",
      keywords: ["usb hub", "docking station", "usb c", "adapter", "hdmi"],
      variants: [
        ["4 Port USB A Hub", 599],
        ["5 in 1 USB C Hub", 1299],
        ["7 in 1 USB C Hub", 2299],
        ["10 in 1 USB C Dock", 4499],
        ["Dual Display Thunderbolt Dock", 14999],
      ],
    },
    {
      name: "External Storage Drive",
      description: "Portable storage device for files and backups.",
      keywords: ["storage", "ssd", "hdd", "external drive", "backup"],
      variants: [
        ["1TB Portable HDD", 4499],
        ["2TB Portable HDD", 6499],
        ["500GB Portable SSD", 4299],
        ["1TB Portable SSD", 7499],
        ["2TB Portable SSD", 12999],
      ],
    },
    {
      name: "Webcam",
      description: "Computer camera for video meetings and remote work.",
      keywords: ["webcam", "video call", "camera", "meeting"],
      variants: [
        ["720p USB", 699],
        ["1080p Fixed Focus", 1499],
        ["1080p Autofocus", 2499],
        ["2K with Microphone", 3999],
        ["4K Conference", 7999],
      ],
    },
    {
      name: "Wi-Fi Router",
      description:
        "Network router for home and small office internet connectivity.",
      keywords: ["router", "wifi", "network", "internet"],
      variants: [
        ["N300 Single Band", 899],
        ["AC1200 Dual Band", 1799],
        ["AX1800 Wi-Fi 6", 3499],
        ["AX3000 Wi-Fi 6", 5999],
        ["AX3000 Mesh 2 Pack", 10999],
      ],
    },
    {
      name: "UPS Power Backup",
      description:
        "Uninterruptible power supply for compatible office equipment.",
      keywords: ["ups", "power backup", "battery", "computer"],
      variants: [
        ["600VA", 2499],
        ["800VA", 3499],
        ["1000VA", 4999],
        ["1500VA", 7999],
        ["2000VA", 13999],
      ],
    },
    {
      name: "Office Laptop",
      description:
        "Portable computer for productivity, browsing and office applications.",
      keywords: ["laptop", "notebook", "computer", "productivity"],
      variants: [
        ["14-inch 8GB 256GB SSD", 29999],
        ["15.6-inch 8GB 512GB SSD", 36999],
        ["14-inch 16GB 512GB SSD", 49999],
        ["15.6-inch 16GB 1TB SSD", 61999],
        ["14-inch 32GB 1TB SSD", 84999],
      ],
    },
  ],
};

const discounts = [10, 15, 20, 25, 30];
let index = 0;
const products = Object.entries(catalog).flatMap(([category, families]) =>
  families.flatMap(({ name, description, keywords, variants }) =>
    variants.map(([variant, rupees]) => {
      const i = index++;
      const fullName = `${name} - ${variant}`;
      const discount = discounts[i % discounts.length]!;
      const mrpRupees =
        Math.ceil(rupees / (1 - discount / 100) / 100) * 100 - 1;
      return {
        // Stable prefixed UUID-shaped IDs make re-running the seed safe.
        id: `product_00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
        name: fullName,
        description: `${description} Variant: ${variant}.`,
        keywords: [
          ...new Set([
            "electronics",
            category,
            `${category} electronics`,
            name.toLowerCase(),
            ...keywords,
            ...variant.toLowerCase().split(/\s+/),
            ...fullName
              .toLowerCase()
              .split(/\s+/)
              .filter((word) => word !== "-"),
          ]),
        ],
        price: rupees * 100,
        mrp: Math.max(rupees, mrpRupees) * 100,
        in_stock: i % 11 !== 0,
        is_live: true,
      };
    }),
  ),
);

async function main() {
  if (products.length !== 200)
    throw new Error(`Expected 200 products, got ${products.length}`);
  // Existing products are never deleted or overwritten; repeated runs skip seed IDs.
  const result = await prisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });
  console.log(`Inserted ${result.count} of ${products.length} seed products.`);
  console.log(
    `Catalog breakdown: ${Object.entries(catalog)
      .map(
        ([category, families]) =>
          `${category}: ${families.reduce((count, family) => count + family.variants.length, 0)}`,
      )
      .join(", ")}`,
  );
}

main()
  .catch((error) => {
    console.error("Product seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
