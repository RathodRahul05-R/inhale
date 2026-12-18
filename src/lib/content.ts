export type BotanicalKey = "peppermint" | "eucalyptus" | "lemongrass" | "plai" | "borneol" | "basil";
export type BenefitKey = "stress" | "nose" | "refresh" | "headache" | "herbal";

export const botanicals: {
  key: BotanicalKey;
  name: string;
  thai: string;
  text: string;
  x: string;
  y: string;
}[] = [
  { key: "peppermint", name: "Peppermint", thai: "สะระแหน่", text: "Cooling menthol that opens the airways in one slow breath.", x: "15%", y: "24%" },
  { key: "eucalyptus", name: "Eucalyptus", thai: "ยูคาลิปตัส", text: "Bright, clean vapour that clears a blocked nose.", x: "30%", y: "58%" },
  { key: "lemongrass", name: "Lemongrass", thai: "ตะไคร้", text: "Citrus-fresh Thai grass that lifts a tired mind.", x: "12%", y: "72%" },
  { key: "plai", name: "Plai Root", thai: "ไพล", text: "Thai ginger, long used to ease tension and aches.", x: "85%", y: "24%" },
  { key: "borneol", name: "Borneol", thai: "พิมเสน", text: "Crystal resin that sharpens focus and refreshes.", x: "70%", y: "58%" },
  { key: "basil", name: "Holy Basil", thai: "กะเพรา", text: "A calming herb prized in Thai remedies for balance.", x: "88%", y: "72%" },
];

/** The five cards that bloom around the jar on the home page (positions from the reference video). */
export const homeCards: { key: string; name: string; text: string; photo: string; x: string; y: string }[] = [
  { key: "peppermint", name: "Peppermint", text: "Cooling leaves that open the airways in one slow breath.", photo: "/herb-peppermint.jpg", x: "19%", y: "27%" },
  { key: "clove", name: "Clove (Lawang)", text: "Warm, spicy buds long used in Thai remedies for a clear head.", photo: "/herb-clove.jpg", x: "30%", y: "58%" },
  { key: "turmeric", name: "Turmeric", text: "Golden root with an earthy warmth that soothes and grounds.", photo: "/herb-turmeric.jpg", x: "57%", y: "62%" },
  { key: "menthol", name: "Menthol", text: "Pure crystals for an instant, icy rush of fresh air.", photo: "/herb-menthol.jpg", x: "78%", y: "14%" },
  { key: "basil", name: "Holy Basil", text: "A calming herb prized in Thai remedies for balance.", photo: "/herb-basil.jpg", x: "80%", y: "44%" },
];

/** The four zigzag benefit rows beside the hand. */
export const homeBenefits: { key: BenefitKey; title: string; text: string; media: "icon" | "photo"; photo?: string; photoAlt?: string; side: "left" | "right"; indent: string }[] = [
  { key: "nose", title: "Clears Nose", text: "Menthol and eucalyptus open a blocked nose in seconds.", media: "photo", photo: "/benefit-nose.jpg", photoAlt: "A woman with a blocked nose holding a tissue", side: "left", indent: "3rem" },
  { key: "stress", title: "Stress Relief", text: "Three slow breaths and the noise of the day settles.", media: "photo", photo: "/benefit-stress.jpg", photoAlt: "A woman breathing slowly with her hand on her chest", side: "right", indent: "0rem" },
  { key: "herbal", title: "100% Herbal", text: "No synthetic fragrance. Only plants from the Thai garden.", media: "photo", photo: "/benefit-herbs.jpg", photoAlt: "Thai herbs, roots and spices around a mortar", side: "left", indent: "1.5rem" },
  { key: "headache", title: "Relieves Headache", text: "Plai and borneol ease the tight feeling at your temples.", media: "photo", photo: "/benefit-headache.jpg", photoAlt: "A woman pressing her temples during a headache", side: "right", indent: "5rem" },
];

export const benefits:{ key: BenefitKey; title: string; text: string }[] = [
  { key: "stress", title: "Stress Relief", text: "Three slow breaths and the noise of the day settles." },
  { key: "nose", title: "Clears Nose", text: "Menthol and eucalyptus open a blocked nose in seconds." },
  { key: "refresh", title: "Instant Refresh", text: "A cool lift for long drives, flights and late nights." },
  { key: "headache", title: "Relieves Headache", text: "Plai and borneol ease the tight feeling at your temples." },
  { key: "herbal", title: "100% Herbal", text: "No synthetic fragrance. Only plants from the Thai garden." },
];

export type Scent = { id: string; name: string; note: string; cap: string; body: string; swatch: string };

export const scents: Scent[] = [
  { id: "original", name: "Original", note: "Peppermint · Camphor · Borneol", cap: "#3aa82a", body: "#57c335", swatch: "#4cb82e" },
  { id: "cool", name: "Extra Cool", note: "Menthol · Eucalyptus · Mint", cap: "#13907f", body: "#35bba3", swatch: "#1fa38f" },
  { id: "lemongrass", name: "Lemongrass", note: "Lemongrass · Kaffir Lime · Plai", cap: "#a7b913", body: "#c6d42a", swatch: "#b8c91e" },
  { id: "calm", name: "Night Calm", note: "Holy Basil · Lavender · Plai", cap: "#3b6fb0", body: "#5b8fd0", swatch: "#4a7fc2" },
];

export const packs = [
  { id: "single", name: "Single Jar", count: 1, price: 179, note: "Pocket-size, lasts about 3 months" },
  { id: "duo", name: "Duo Pack", count: 2, price: 350, note: "One for the bag, one for the desk" },
  { id: "family", name: "Family Pack", count: 3, price: 500, note: "Mix any three scents" },
  { id: "gift", name: "Gift Box", count: 4, price: 600, note: "All four scents in a keepsake box" },
];

export const stories = [
  {
    id: "flight",
    tag: "Travel",
    title: "Fourteen hours, one small jar",
    who: "Ananya, cabin crew · Mumbai",
    quote: "Recycled cabin air gives me a headache by hour six. Now I keep INHALE in my apron pocket. Two breaths in the galley and I feel human again.",
    color: "#cfe7df",
  },
  {
    id: "exams",
    tag: "Focus",
    title: "Exam week, without the fog",
    who: "Kittipong, medical student · Bangkok",
    quote: "My grandmother always had a ya dom in her hand. This is the same feeling, just greener. I open it before every paper.",
    color: "#f3ecb4",
  },
  {
    id: "trek",
    tag: "Outdoors",
    title: "Above the clouds in Chiang Mai",
    who: "Meera & Josh, trekkers · Pune",
    quote: "Doi Inthanon at sunrise, a cold nose and thin air. Peppermint and eucalyptus did more for us than any coffee.",
    color: "#d7e6f3",
  },
  {
    id: "night",
    tag: "Night shift",
    title: "3 a.m. on the ward",
    who: "Sunita, ICU nurse · Bengaluru",
    quote: "Night shifts are long and the lights never change. One slow inhale and I can feel my shoulders drop.",
    color: "#e4dcf2",
  },
];

export const reviews = [
  { name: "Rahul K.", text: "The cat on the label got me. The scent kept me. Cleared my nose in the Delhi winter.", stars: 5 },
  { name: "Priya S.", text: "Smells like a Bangkok market in the best way. Lemongrass is my favourite.", stars: 5 },
  { name: "Arjun M.", text: "I get tension headaches on long drives. This sits in my cup holder now.", stars: 5 },
  { name: "Nok T.", text: "Just like the ones from home, but prettier. My whole office wants one.", stars: 4 },
  { name: "Divya R.", text: "Night Calm before bed is a ritual now. Gentle and clean.", stars: 5 },
  { name: "Sam P.", text: "Tiny, strong and lasts ages. Bought the gift box for my parents.", stars: 5 },
];

/**
 * Shipping is free on every order (the owner's choice). To charge small orders later, set SHIPPING_FEE
 * and it is added to orders under FREE_SHIPPING_OVER, and the bag shows "add ₹X for free shipping".
 */
export const SHIPPING_FEE = 0;
export const FREE_SHIPPING_OVER = 499;
export const shippingFor = (subtotal: number) => (SHIPPING_FEE > 0 && subtotal < FREE_SHIPPING_OVER ? SHIPPING_FEE : 0);
