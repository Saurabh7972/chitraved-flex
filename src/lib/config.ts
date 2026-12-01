export const BUSINESS_CONFIG = {
  name: process.env.NEXT_PUBLIC_BUSINESS_NAME || "Chitraved Flex Printing",
  tagline: "Printing Shop & Outdoor Signage Studio",
  city: "Ahilyanagar / Ahmednagar",
  shortLocality: "Nalegaon, Ahilyanagar, Maharashtra, 414001",
  fullAddress:
    "Shop no. 9, Patwardhan Chowk, Near Old Court Dada Chowdhary School, B.K. Complex, Nalegaon, Chitale Road, Ahilyanagar, Maharashtra 414001",
  hoursLabel: "Mon - Sat: 9:30 AM - 8:30 PM",
  hoursDetail: "Monday to Saturday, 9:30 AM to 8:30 PM (Sunday by appointment)",
  phoneDisplay: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "+91 93268 12797",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919326812797").replace(/\D/g, ""),
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "chitravedflex@gmail.com",
  googleMapsUrl:
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL ||
    "https://www.google.com/maps/search/?api=1&query=Chitraved+Flex+Printing+Patwardhan+Chowk+Ahilyanagar+414001",
  googleSearchReviewsUrl:
    "https://www.google.com/search?q=Chitraved+Flex+Printing+Ahilyanagar+reviews",
};
