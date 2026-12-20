export type MovingService = {
  slug: string;
  name: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  intro: string[];
  tellMovers: string[];
  tips: Array<{ title: string; copy: string }>;
  faqs: Array<{ q: string; a: string }>;
  relatedResources: string[];
  quoteHref: string;
};

export const MOVING_SERVICES: MovingService[] = [
  {
    slug: "house-movers",
    name: "House moves",
    h1: "House movers in NZ: compare free quotes",
    metaTitle: "House Movers NZ | Compare Free Quotes",
    metaDescription:
      "Moving house? Describe your home and inventory once and compare free quotes from New Zealand house movers. No obligation.",
    summary: "Family homes from 2 to 5+ bedrooms, local or across the country.",
    intro: [
      "A house move is mostly about volume and access. The number of bedrooms gives a rough idea, but the furniture you are taking, the boxes, the garage and garden, and how easy each property is to reach decide how long the job takes and what it costs.",
      "Describe your home once, including an optional room-by-room inventory, and compare quotes from movers who cover your route.",
    ],
    tellMovers: [
      "Bedrooms, plus any garage, shed or outdoor furniture",
      "Large or heavy items such as a piano, spa pool, safe or gym equipment",
      "Steps, steep driveways and how close the truck can park",
      "Whether you want help with packing, dismantling or storage",
    ],
    tips: [
      { title: "Declutter before you get quotes", copy: "Every item you sell or donate first is one less item to pay to move." },
      { title: "Use an inventory", copy: "A room-by-room list means every mover prices the same job, so you can compare fairly." },
      { title: "Avoid month-end Fridays", copy: "These are the busiest days. Mid-week or mid-month dates usually give you more choice." },
    ],
    faqs: [
      { q: "How much does it cost to move a 3-bedroom house in NZ?", a: "Local 3-bedroom moves are commonly in the $700 to $1,600 range in our 2026 guide, but access, volume, travel and extras can move the total outside that range. Quotes based on your actual inventory are the only reliable number." },
      { q: "How far ahead should I book house movers?", a: "Two to four weeks is usually enough for local moves. Book earlier for month-end, summer or school holiday dates, and for long-distance moves." },
      { q: "Do I need to pack everything myself?", a: "No. Many movers offer packing as an extra. Request it with your quote so you can compare the full price." },
    ],
    relatedResources: ["nz-moving-costs-2026", "moving-house-checklist", "compare-moving-quotes"],
    quoteHref: "/quote",
  },
  {
    slug: "apartment-movers",
    name: "Apartment & flat moves",
    h1: "Apartment and flat movers: compare free quotes",
    metaTitle: "Apartment & Flat Movers NZ | Free Quotes",
    metaDescription:
      "Moving an apartment, unit or flat? Compare free quotes from NZ movers who handle lifts, stairs and building bookings. No obligation.",
    summary: "Studios, units and flats, with lifts, stairs and building rules.",
    intro: [
      "Smaller homes are not always simpler moves. Lift bookings, loading docks, stairwells, parking and building rules can all add time, and they are the details most often left out of quote requests.",
      "Tell movers about the building at both ends and compare prices for the same job.",
    ],
    tellMovers: [
      "Floor level, and whether there is a lift you can book",
      "Loading dock or parking rules and any time windows",
      "Distance from the truck to your door",
      "Items that may not fit in the lift, such as sofas, bed bases and fridges",
    ],
    tips: [
      { title: "Book the lift first", copy: "Confirm a lift booking with your building manager before you lock in the movers." },
      { title: "Measure the big pieces", copy: "Check sofas and bed bases against doorways, stairwells and lift dimensions." },
      { title: "Moving out of a flat?", copy: "Add an end-of-tenancy clean to the same request to help with your bond." },
    ],
    faqs: [
      { q: "How much does a 1-bedroom apartment move cost?", a: "Our 2026 guide gives a broad $400 to $950 range for local 1-bedroom moves. Lifts, stairs, parking and travel make a big difference, so compare quotes for your actual move." },
      { q: "Can I get a small van instead of a full truck?", a: "Many movers have smaller vehicles for studios and light loads. Describe your inventory so they can suggest the right size." },
    ],
    relatedResources: ["apartment-move-out-cleaning-guide", "compare-moving-quotes", "nz-moving-costs-2026"],
    quoteHref: "/quote",
  },
  {
    slug: "long-distance-movers",
    name: "Long-distance moves",
    h1: "Long-distance movers in NZ: compare free quotes",
    metaTitle: "Long Distance Movers NZ | Compare Free Quotes",
    metaDescription:
      "Moving to another city? Compare free quotes from NZ long-distance movers for dedicated trucks and shared loads. No obligation.",
    summary: "Intercity moves on the same island, as a dedicated truck or a shared load.",
    intro: [
      "Long-distance moves are priced on volume, distance, crew time and how the truck gets back. Some movers send a dedicated truck, while others offer space on a shared load that costs less but has wider delivery windows.",
      "Send your route and inventory once and compare both options side by side.",
    ],
    tellMovers: [
      "Full pickup and delivery addresses",
      "Your earliest and latest acceptable delivery dates",
      "Whether you need storage between properties",
      "A room-by-room inventory so volume can be priced accurately",
    ],
    tips: [
      { title: "Flexible dates save money", copy: "If you can accept a delivery window, a shared load is often cheaper." },
      { title: "Ask about handling", copy: "Find out how many times your goods will be loaded and unloaded." },
      { title: "Pack an essentials box", copy: "Keep documents, medicines, chargers and a few days of clothes with you." },
    ],
    faqs: [
      { q: "How much does a long-distance move cost in NZ?", a: "Our 2026 guide gives a broad $1,200 to $4,500+ planning range for household moves on the same island. Volume, distance and service type change this a lot." },
      { q: "What is a shared load?", a: "Your belongings travel on a truck with other customers' goods, using spare capacity. It can cost less, but pickup and delivery dates are usually less precise." },
    ],
    relatedResources: ["nz-moving-costs-2026", "compare-moving-quotes", "moving-house-checklist"],
    quoteHref: "/quote",
  },
  {
    slug: "inter-island-movers",
    name: "Inter-island moves",
    h1: "Inter-island movers: compare North to South Island quotes",
    metaTitle: "Inter-Island Movers NZ | Compare Free Quotes",
    metaDescription:
      "Moving between the North and South Island? Compare free inter-island moving quotes covering ferry, freight, storage and delivery.",
    summary: "North Island to South Island and back, across Cook Strait.",
    intro: [
      "An inter-island move is a logistics job. Your belongings may travel by truck, ferry, rail or coastal freight, pass through depots and be delivered by a different crew. Prices and timeframes vary widely between companies.",
      "Describe your move once and compare how each mover handles the crossing, storage and delivery windows.",
    ],
    tellMovers: [
      "Both addresses and the dates you need to leave and arrive",
      "A detailed inventory, including any vehicles to transport",
      "Whether you need storage while you are between homes",
      "Any items that need special handling",
    ],
    tips: [
      { title: "Start six to eight weeks out", copy: "That gives you time to reduce volume, compare quotes and lock in a service." },
      { title: "Compare like for like", copy: "Check whether ferry, fuel, depot and delivery charges are included in every quote." },
      { title: "Ask about protection", copy: "Confirm insurance or protection options for the whole journey, including storage." },
    ],
    faqs: [
      { q: "How much does it cost to move between islands?", a: "Our inter-island guide gives broad ranges from about $2,000–$4,000+ for a studio or 1-bedroom home up to $7,000–$12,000+ for a 4+ bedroom home. Your volume and service type are the biggest factors." },
      { q: "How long does an inter-island move take?", a: "Anything from a couple of days to a week or more, depending on the route, shared or dedicated service, and ferry schedules." },
    ],
    relatedResources: ["inter-island-moving-guide", "nz-moving-costs-2026", "moving-house-checklist"],
    quoteHref: "/quote",
  },
  {
    slug: "storage-moves",
    name: "Moves into storage",
    h1: "Moving into or out of storage: compare free quotes",
    metaTitle: "Storage Movers NZ | Free Moving Quotes",
    metaDescription:
      "Moving belongings into or out of a storage unit? Compare free quotes from NZ movers. Choose your unit size and get matched by route.",
    summary: "Between home and a storage unit, in either direction.",
    intro: [
      "Moving into storage between homes, while renovating or while travelling is common. Movers need to know the unit size, how they get to it and whether goods need protecting for a longer stay.",
      "Choose storage as a pickup or delivery property in the quote form and compare prices from movers covering your area.",
    ],
    tellMovers: [
      "Storage unit size and facility address",
      "Access hours and whether there is a loading bay or lift",
      "How long the goods will be stored",
      "Any items that need wrapping or extra protection",
    ],
    tips: [
      { title: "Stack smart", copy: "Ask movers to load the items you will need first at the front of the unit." },
      { title: "Check access hours", copy: "Some facilities limit truck access to set hours, which can affect the booking." },
    ],
    faqs: [
      { q: "What size storage unit do I need?", a: "As a rough guide, a small unit suits a room or two of furniture and boxes, while a full house usually needs a large or extra-large unit. Movers can help you check once they see your inventory." },
    ],
    relatedResources: ["moving-house-checklist", "nz-moving-costs-2026"],
    quoteHref: "/quote",
  },
  {
    slug: "moving-and-cleaning",
    name: "Moving + end-of-tenancy cleaning",
    h1: "Movers and end-of-tenancy cleaners in one request",
    metaTitle: "Moving & End of Tenancy Cleaning Quotes NZ",
    metaDescription:
      "Get moving quotes and move-out or move-in cleaning quotes from one request. Free, no obligation, and cleaners only see what they need.",
    summary: "Book the movers and the end-of-tenancy clean together.",
    intro: [
      "Moving out of a rental means two jobs: getting your things out and leaving the property clean for the inspection. Match 'n Move lets you request both at once, so you are not chasing two sets of quotes.",
      "Add a move-out or move-in clean to your moving request, choose the property and services, and compare quotes from both movers and cleaners.",
    ],
    tellMovers: [
      "Which property needs cleaning: the one you are leaving, the one you are moving into, or both",
      "Bedrooms, bathrooms and extras such as carpets, oven or windows",
      "Your inspection date and key return deadline",
    ],
    tips: [
      { title: "Clean after the movers", copy: "Book the clean for after the furniture is out so cleaners can reach every surface." },
      { title: "Check the tenancy checklist", copy: "Compare quotes against what your property manager expects for the final inspection." },
    ],
    faqs: [
      { q: "Is cleaning required to add to a moving request?", a: "No. Cleaning is optional and you can request moving quotes on their own." },
      { q: "Do cleaners see my full moving details?", a: "Cleaners receive the information relevant to the property they would clean, not your whole moving request." },
    ],
    relatedResources: ["end-of-tenancy-cleaning-nz-guide", "move-out-cleaning-checklist-nz", "clean-before-or-after-movers"],
    quoteHref: "/quote?cleaning=1",
  },
];

export function getMovingService(slug: string) {
  return MOVING_SERVICES.find((service) => service.slug === slug) ?? null;
}
