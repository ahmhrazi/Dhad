/**
 * Canonical Yemeni Heritage visual identity for all current and future lessons.
 * Every new lesson illustration, scene, and cultural example should follow these rules.
 */
export const YEMENI_HERITAGE_STYLE = {
  id: 'yemeni-heritage-editorial-v1',
  nameAr: 'التراث والهوية اليمنية الأصيلة',
  nameEn: 'Authentic Yemeni Heritage Editorial',
  promptPrefix:
    "Flat editorial children's Arabic textbook illustration depicting authentic Yemeni heritage and daily life in Yemen, crisp clean ink outlines, warm cohesive storybook palette of terracotta brick (#C85337), cream plaster (#FAF3DF), sage/forest green (#2F5D46), mustard saffron gold (#D9A81F), and deep teal (#2A9D8F), strictly NO text, NO letters, NO Arabic writing, NO speech bubbles, NO artificial borders or frames.",
  signatureMotifs: [
    "Old Sana'a mud-brick and stone tower houses with white gypsum geometric friezes",
    'Colorful semicircular stained-glass Qamariya arched windows',
    'Ornate carved wooden doors with brass knockers and potted green basil (rayhan)',
    'Traditional Yemeni attire: white thobes with woven shawls/maawis, modest dark dresses with colorful floral scarves, embroidered silver filigree',
    'Haraz and terraced green mountain landscapes, clay pottery, and hammered brass trays',
    'Authentic Yemeni cultural items: Mocha coffee (bun), jambiya belt, handwoven baskets, floor-cushion majlis rooms',
  ],
  aspectRatios: {
    greetingScenes: '3:2' as const,
    wordCards: '1:1' as const,
  },
} as const;
