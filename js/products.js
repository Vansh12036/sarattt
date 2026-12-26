// Edit product copy and prices here. Keep prices null until confirmed.
const LIFESTYLE = "assets/products/sarat-lifestyle.png";
const SITE = {
  company: "V.K. Trading Company",
  address: "Bhiwani Road, Jind, Haryana, India",
  // No official standalone logo was supplied; the site uses a text wordmark.
  logo: "",
  // Add the business UPI ID to enable UPI app payments and QR at checkout.
  upiId: "121vansh121-2@okhdfcbank",
  upiPayeeName: "Vansh Mittal",
  upiQrImage: "assets/upi-payment-qr.png",
  whatsappUrl: "",
  instagramUrl: ""
};
const PRODUCTS = [
  { slug: "sarat-gold-tea-1kg", name: "Sarat Gold Tea", weight: "1 kg", category: "Retail Packs", price: 388, mrp: 440,
    short: "Our family pack for everyday chai.", description: "Sarat Gold Tea in a 1 kg pack. Enjoy a rich cup of chai at home.", image: "assets/products/sarat-1kg-front.png", gallery: ["assets/products/sarat-1kg-front.png", "assets/products/sarat-1kg-ziplock.png", LIFESTYLE] },
  { slug: "sarat-gold-tea-500g", name: "Sarat Gold Tea", weight: "500 g", category: "Retail Packs", price: 205, mrp: 220,
    short: "A convenient family pack for daily chai.", description: "Sarat Gold Tea in a 500 g family pack for everyday chai at home.", image: "assets/products/sarat-500g.png", gallery: ["assets/products/sarat-500g.png", "assets/products/sarat-250g-500g-pair.png"] },
  { slug: "sarat-gold-tea-24kg-bulk", name: "Sarat Gold Tea", weight: "24 kg Bulk Pack", category: "Bulk Packs", price: 8594, mrp: 10560,
    short: "Choose 250 g, 500 g or 1 kg pouches for your 24 kg order.", description: "Choose your 24 kg bulk order as 96 × 250 g pouches, 48 × 500 g pouches or 24 × 1 kg pouches.", image: "assets/products/sarat-24kg-bulk-pack.jpeg", gallery: ["assets/products/sarat-24kg-bulk-pack.jpeg"] },
  { slug: "sarat-gold-tea-250g", name: "Sarat Gold Tea", weight: "250 g", category: "Retail Packs", price: 110, mrp: 110,
    short: "A handy pack for everyday chai.", description: "Sarat Gold Tea in a convenient 250 g pack for your everyday chai.", image: "assets/products/sarat-250g.png", gallery: ["assets/products/sarat-250g.png", "assets/products/sarat-250g-500g-pair.png"] }
];
