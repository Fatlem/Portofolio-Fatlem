/**
 * Galeri dan keunggulan tiap project (kunci = slug). Foto diambil dari website masing-masing,
 * keunggulan ditulis dari fitur yang memang ada di website atau repository-nya.
 */
const shots = (name: string, count: number, extra: string[] = []) => [...Array.from({ length: count }, (_, i) => `/images/projects/${name}${i ? `-${i + 1}` : ""}.webp`), ...extra.map((e) => `/images/projects/${e}.webp`)];

export const details: Record<string, { gallery: string[]; features: { title: string; text: string }[] }> = {
  "science-quest": {
    gallery: shots("science-quest", 4),
    features: [
      { title: "Science and math", text: "Two subjects in a single game for elementary school students." },
      { title: "Timed challenges", text: "Players have 30 seconds to answer each question while keeping an eye on their score and remaining lives." },
      { title: "Level progression", text: "Each subject has five levels. Players unlock the next one as they advance." },
      { title: "Stars and badges", text: "Players earn stars for completing levels and can track progress on their profiles." },
    ],
  },
  "peduli-sehat": {
    gallery: shots("peduli-sehat", 3, ["peduli-sehat-full"]),
    features: [
      { title: "Symptom selection", text: "The model estimates possible conditions based on the symptoms a user selects." },
      { title: "Next steps", text: "Results include suggestions for what to do before seeing a doctor." },
      { title: "Result history", text: "Users can revisit previous results and compare them over time." },
      { title: "Model limitations", text: "The results page explains how the model works and why a diagnosis requires a medical professional." },
    ],
  },
  "serenity-isles": {
    gallery: ["/images/projects/serenity-isles.png"],
    features: [
      { title: "Fishing", text: "Players can catch and collect different species of fish." },
      { title: "Photo spots", text: "Friends can pose together in the gardens or by the windmill." },
    ],
  },
  "mount-yukihana": {
    gallery: ["mount-yukihana", "mount-yukihana-2", "mount-yukihana-3", "mount-yukihana-4", "mount-yukihana-5"].map(name => "/images/projects/" + name + ".png"),
    features: [
      { title: "Server checks", text: "The server checks the order of checkpoints to prevent shortcuts." },
      { title: "Saved progress", text: "DataStore saves each player’s checkpoints and summit count." },
      { title: "Playing together", text: "Players can use emotes, synchronize dances, and carry one another." },
    ],
  },
  "filmmaker-portfolio": {
    gallery: shots("filmmaker-portfolio", 4),
    features: [
      { title: "3D filmstrip", text: "A Three.js filmstrip moves as visitors scroll." },
      { title: "Three viewing modes", text: "Visitors can switch between grid, wall, and list views and filter films by category." },
      { title: "Individual film pages", text: "Each film has a synopsis, trailer, credits, and stills." },
      { title: "Content management", text: "The filmmaker can update the site directly in Sanity CMS." },
    ],
  },
  "sirkulopi": {
    gallery: shots("sirkulopi", 5),
    features: [
      { title: "From grounds to fuel", text: "The homepage follows discarded coffee grounds from cafés to finished briquettes." },
      { title: "Product comparison", text: "A table compares the ingredients and specifications with conventional briquettes." },
      { title: "Production process", text: "Four steps explain how the team collects, processes, and distributes the product." },
      { title: "Visual identity", text: "Coffee brown and gold tie the pages together." },
    ],
  },
  "okky-bakery": {
    gallery: shots("okky-bakery", 3),
    features: [
      { title: "Menu filters", text: "Customers can browse savory snacks, pastries, traditional cakes, and sweets." },
      { title: "Shopping cart", text: "Customers review the total before sending their order via WhatsApp." },
      { title: "Visiting the bakery", text: "The address, opening hours, and Google Maps directions appear together." },
    ],
  },
  "tangi-coffee-kuningan": {
    gallery: shots("tangi-coffee", 3),
    features: [
      { title: "Quick orders", text: "Each menu item opens WhatsApp with the item name already filled in." },
      { title: "Customer reviews", text: "Visitors can read ratings and comments directly on the page." },
      { title: "Directions", text: "Mobile visitors can open Google Maps, call the café, or check closing times." },
    ],
  },
  "arah-coffee-setiabudi": {
    gallery: shots("arah-coffee", 4),
    features: [
      { title: "Menu highlights", text: "Photos, prices, and short descriptions introduce popular items." },
      { title: "Ordering options", text: "Visitors can see dine-in, takeaway, and delivery options at a glance." },
      { title: "Plan a visit", text: "The map sits alongside the address, hours, contact details, and price range." },
    ],
  },
  "wekidi": {
    gallery: shots("wekidi", 4),
    features: [
      { title: "Character illustrations", text: "Each page features a different cartoon illustration." },
      { title: "Photo menu", text: "Eight food and drink options include photos and prices." },
      { title: "Sign-up guidance", text: "Users can reveal their password and check the requirements below the field." },
    ],
  },
  "dicostory": {
    gallery: shots("dicostory", 3),
    features: [
      { title: "Story map", text: "Leaflet and OpenStreetMap plot each story on an interactive map." },
      { title: "Camera capture", text: "People can take a photo and tag their location while writing a story." },
      { title: "Mobile installation", text: "The progressive web app supports installation and push notifications." },
      { title: "Accessibility", text: "Skip links, form labels, and image descriptions support keyboard and screen reader users." },
    ],
  },
  "elsplitstruk": {
    gallery: shots("elsplitstruk", 5),
    features: [
      { title: "Receipt scanning", text: "The app reads items and prices from a photo. Users can also enter them manually." },
      { title: "Bill splitting", text: "Friends and saved groups can split a single receipt." },
      { title: "Spending reports", text: "The dashboard breaks down spending by day, month, and category." },
      { title: "No account required", text: "Expense records stay on the user’s device." },
    ],
  },
  "elbooth-studio": {
    gallery: shots("elbooth-studio", 4),
    features: [
      { title: "17 frame themes", text: "Themes range from analog film and magazine covers to wedding designs." },
      { title: "6 layouts and 8 filters", text: "Choose a strip, grid, instant print, or collage and adjust brightness, contrast, and saturation." },
      { title: "Sticker editor", text: "Users can move, rotate, and resize stickers or assemble custom emoji." },
      { title: "HD downloads", text: "Users can save a strip as a high-resolution PNG and reopen the app offline." },
    ],
  },
  "tabunganku": {
    gallery: shots("tabunganku", 4),
    features: [
      { title: "Monthly budgeting", text: "The app calculates monthly savings from a salary, target, and deadline, then allocates the rest across spending categories." },
      { title: "Budget alerts", text: "Category bars turn yellow near a limit and red when spending exceeds it." },
      { title: "Six-month overview", text: "Charts show income, expenses, and category breakdowns together." },
      { title: "Privacy", text: "Users can hide amounts with a tap. Records stay on the device." },
    ],
  },
  "aetherchat": {
    gallery: shots("aetherchat", 2),
    features: [
      { title: "Real-time messaging", text: "Firestore keeps conversations in sync." },
      { title: "Friends and public rooms", text: "People can add friends by username or join the Aether community room." },
      { title: "Custom profiles", text: "New members can choose an avatar or upload a photo." },
    ],
  },
  "elcode": {
    gallery: shots("elcode", 4),
    features: [
      { title: "Service search", text: "Clients can sort services and filter by category, programming language, and price." },
      { title: "Pricing", text: "Each listing includes a price range and estimated delivery time." },
      { title: "WhatsApp inquiries", text: "The contact form turns project details into a message ready to send." },
    ],
  },
};
