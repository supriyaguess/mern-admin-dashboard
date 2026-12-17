// Product catalogue for the demo store. Prices are in rupees.
export const CATALOG = [
  // clothing
  ["Cotton Crew T-Shirt", "clothing", 499, "Soft combed-cotton tee, regular fit."],
  ["Slim Fit Chinos", "clothing", 1499, "Stretch cotton chinos with a tapered leg."],
  ["Linen Casual Shirt", "clothing", 1299, "Breathable linen shirt for summer."],
  ["Denim Jacket", "clothing", 2499, "Mid-weight denim jacket with button front."],
  ["Hooded Sweatshirt", "clothing", 1199, "Fleece-lined hoodie with kangaroo pocket."],
  ["Printed Kurta", "clothing", 899, "Straight-cut cotton kurta with block print."],
  ["Running Shorts", "clothing", 599, "Quick-dry shorts with zip pocket."],
  ["Wool Blend Sweater", "clothing", 1899, "Lightweight sweater, crew neck."],
  ["Formal Trousers", "clothing", 1399, "Wrinkle-resistant trousers for the office."],
  ["Cotton Night Suit", "clothing", 799, "Two-piece lounge set."],
  // accessories
  ["Leather Wallet", "accessories", 699, "Bi-fold wallet with six card slots."],
  ["Canvas Backpack", "accessories", 1599, "20L backpack with laptop sleeve."],
  ["Analog Wrist Watch", "accessories", 1999, "Stainless steel case, leather strap."],
  ["Polarised Sunglasses", "accessories", 899, "UV400 lenses, lightweight frame."],
  ["Woven Belt", "accessories", 349, "Adjustable woven belt."],
  ["Silk Scarf", "accessories", 599, "Printed silk-blend scarf."],
  ["Phone Sling Bag", "accessories", 449, "Compact crossbody bag."],
  ["Beanie Cap", "accessories", 249, "Ribbed knit beanie."],
  // shoes
  ["Everyday Sneakers", "shoes", 1999, "Cushioned sneakers for daily wear."],
  ["Running Shoes", "shoes", 3499, "Breathable mesh upper, responsive sole."],
  ["Leather Loafers", "shoes", 2799, "Slip-on loafers in full-grain leather."],
  ["Canvas Slip-Ons", "shoes", 999, "Casual slip-ons with rubber sole."],
  ["Trail Boots", "shoes", 4999, "Waterproof boots with grippy outsole."],
  ["Sports Sandals", "shoes", 1299, "Adjustable straps, contoured footbed."],
  ["Formal Oxfords", "shoes", 3299, "Lace-up oxfords, leather lining."],
  // home
  ["Cotton Bedsheet Set", "home", 1299, "Double bedsheet with two pillow covers."],
  ["Ceramic Dinner Plates (4)", "home", 899, "Matte glaze, dishwasher safe."],
  ["Scented Soy Candle", "home", 399, "Hand-poured, 40 hour burn time."],
  ["Throw Blanket", "home", 1099, "Soft knit throw, 130 x 170 cm."],
  ["Steel Water Bottle", "home", 549, "Insulated, keeps drinks cold for 24 hours."],
  ["Wall Clock", "home", 749, "Silent sweep movement."],
  ["Bath Towel Pair", "home", 999, "500 GSM cotton towels."],
  // beauty
  ["Vitamin C Face Serum", "beauty", 599, "30 ml brightening serum."],
  ["Herbal Shampoo", "beauty", 299, "Sulphate-free, 250 ml."],
  ["Sunscreen SPF 50", "beauty", 449, "Lightweight, no white cast."],
  ["Beard Grooming Kit", "beauty", 799, "Oil, balm and comb."],
  ["Hydrating Face Wash", "beauty", 249, "Gentle gel cleanser."],
  ["Matte Lipstick", "beauty", 399, "Long-wear, 12 shades."],
  ["Body Lotion", "beauty", 349, "Shea butter, 400 ml."],
  ["Perfume Spray", "beauty", 999, "Woody floral, 100 ml."],
];

// share of orders that end up refunded, by category
export const REFUND_RATE = { clothing: 0.1, shoes: 0.11, accessories: 0.03, home: 0.04, beauty: 0.02 };
