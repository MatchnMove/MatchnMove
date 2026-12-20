import type { NzServiceArea } from "@/lib/nz-regions";

/**
 * Local landing-page content for the cities and intercity routes people search for
 * ("movers Auckland", "Auckland to Wellington movers").
 *
 * Distances and drive times are rounded planning figures for the usual road route.
 * Price guidance re-uses the indicative ranges published in the NZ moving cost guide
 * so every page tells customers the same thing.
 */

export type CityPage = {
  slug: string;
  name: string;
  region: NzServiceArea;
  island: "North" | "South";
  /** One-line hook used in cards and meta descriptions. */
  summary: string;
  intro: string[];
  areas: string[];
  localTips: Array<{ title: string; copy: string }>;
  busySeasons: string;
  costGuideSlug?: string;
  nearby: string[];
};

export type RoutePage = {
  slug: string;
  from: string;
  to: string;
  kind: "regional" | "long-distance" | "inter-island";
  distance: string;
  driveTime: string;
  intro: string[];
  routeNotes: string[];
};

export const CITY_PAGES: CityPage[] = [
  {
    slug: "auckland",
    name: "Auckland",
    region: "Auckland",
    island: "North",
    summary: "Compare Auckland movers for apartments, villas and family homes from the North Shore to Papakura.",
    intro: [
      "Auckland is New Zealand's busiest moving market, and also its most varied. A move can mean a lift-access apartment in the CBD, a weatherboard villa with steps in Ponsonby, or a four-bedroom home in a new subdivision on the city fringe. Each one is priced very differently.",
      "Send one request with your addresses, date and inventory, and Auckland moving companies that cover your route can come back with a price for the same job, so you compare like with like.",
    ],
    areas: ["Auckland Central", "North Shore", "West Auckland", "South Auckland", "East Auckland", "Hibiscus Coast", "Waiheke Island", "Pukekohe", "Warkworth"],
    localTips: [
      { title: "Plan around motorway traffic", copy: "Travel time between depots and properties is often charged. Morning starts and mid-week dates usually avoid the worst of SH1, SH16 and SH20 congestion." },
      { title: "Book apartment lifts early", copy: "Most apartment buildings need a lift booking and sometimes a loading-dock slot. Add the building rules to your request so movers can quote the right crew." },
      { title: "Mention steps and long carries", copy: "Older villas and hillside sections often have steps or a long path from the kerb. It is one of the biggest causes of quotes changing on the day." },
      { title: "Island moves need extra lead time", copy: "Waiheke and Great Barrier moves involve vehicle ferries, so give movers flexible dates and confirm who books the crossing." },
    ],
    busySeasons: "Month-end weekends, late January to February and the December holiday period book out first in Auckland.",
    costGuideSlug: "auckland-moving-costs",
    nearby: ["hamilton", "whangarei", "tauranga"],
  },
  {
    slug: "wellington",
    name: "Wellington",
    region: "Wellington",
    island: "North",
    summary: "Find Wellington movers who know hillside access, steps and tight streets, from the CBD to Kāpiti.",
    intro: [
      "Wellington moves are shaped by geography. Hillside homes, long flights of steps, narrow streets and limited parking can turn a small move into a long day, so a good quote depends on movers understanding your access before they arrive.",
      "Describe both properties once and compare quotes from moving companies that cover Wellington City, the Hutt Valley, Porirua and Kāpiti.",
    ],
    areas: ["Wellington Central", "Kelburn", "Karori", "Miramar", "Johnsonville", "Lower Hutt", "Upper Hutt", "Porirua", "Kāpiti Coast", "Wairarapa"],
    localTips: [
      { title: "Count the steps", copy: "Tell movers how many steps there are, whether there is a handrail, and how far the truck can park from the door. Many Wellington quotes hinge on this." },
      { title: "Check parking and permits", copy: "Inner-city streets often have resident or time-limited parking. Ask whether a temporary space is needed for the truck." },
      { title: "Plan for the weather", copy: "Wind and rain are common. Ask what covers and protection your mover uses for mattresses, sofas and electronics." },
      { title: "Crossing the Strait?", copy: "If you are heading to the South Island, compare how each company handles the Cook Strait ferry and any storage in between." },
    ],
    busySeasons: "University start in February, the end of the year and month-end weekends are the busiest times for Wellington movers.",
    costGuideSlug: "wellington-moving-costs",
    nearby: ["palmerston-north", "napier-hastings", "nelson"],
  },
  {
    slug: "christchurch",
    name: "Christchurch",
    region: "Canterbury",
    island: "South",
    summary: "Compare Christchurch movers for townhouses, family homes and moves out to Rolleston, Rangiora and beyond.",
    intro: [
      "Christchurch is mostly flat and easy to drive, but the rebuild has filled the city with two- and three-storey townhouses with narrow internal stairs. On the Port Hills, steep driveways change things again. Movers need those details to price the job properly.",
      "Request quotes once and hear from Canterbury moving companies covering Christchurch, Selwyn and Waimakariri, plus longer moves south to Dunedin and Queenstown or north to the ferry.",
    ],
    areas: ["Christchurch Central", "Riccarton", "Papanui", "Merivale", "Halswell", "Sumner", "Cashmere", "Rolleston", "Lincoln", "Rangiora", "Kaiapoi"],
    localTips: [
      { title: "Townhouse stairs matter", copy: "Internal stairs in newer townhouses can be narrow and turn sharply. Measure large sofas and bed bases before moving day." },
      { title: "Say if you are on the hills", copy: "Port Hills and Banks Peninsula properties can have steep or long driveways that need a smaller truck or an extra crew member." },
      { title: "Satellite towns are common routes", copy: "Moves between the city and Rolleston, Lincoln, Rangiora or Kaiapoi are frequent. Include both full addresses so travel time can be priced." },
      { title: "Use the calmer months", copy: "If you can avoid month-end and summer weekends, you will usually have more choice of crews and dates." },
    ],
    busySeasons: "Summer, month-end weekends and the start of the university year are the busiest times in Christchurch.",
    costGuideSlug: "christchurch-moving-costs",
    nearby: ["dunedin", "queenstown", "nelson"],
  },
  {
    slug: "hamilton",
    name: "Hamilton",
    region: "Waikato",
    island: "North",
    summary: "Hamilton movers for local moves, student flats and the busy Hamilton to Auckland and Tauranga routes.",
    intro: [
      "Hamilton has grown fast, with new subdivisions in areas like Rototuna and Peacocke, and a steady flow of people moving between Hamilton, Auckland and Tauranga along the Waikato Expressway.",
      "Tell us about your move once and compare quotes from Waikato moving companies, whether you are crossing town or heading further afield.",
    ],
    areas: ["Hamilton Central", "Rototuna", "Hillcrest", "Frankton", "Flagstaff", "Chartwell", "Te Awamutu", "Cambridge", "Ngāruawāhia", "Huntly"],
    localTips: [
      { title: "Student turnover is seasonal", copy: "Flats around the University of Waikato change hands at the end and start of the academic year, so book early if your dates line up." },
      { title: "New builds can lack access", copy: "Some new subdivisions have unfinished footpaths or restricted parking. Mention it so movers bring the right equipment." },
      { title: "Expressway makes Auckland moves quicker", copy: "Many Hamilton movers also run Auckland jobs. Compare whether they price by the hour or as a fixed intercity rate." },
      { title: "Rural sections", copy: "Lifestyle blocks around Cambridge, Te Awamutu and Matamata may have long gravel driveways. Note them in your request." },
    ],
    busySeasons: "Late January to February, November and month-end weekends are the busiest times in the Waikato.",
    nearby: ["auckland", "tauranga", "rotorua"],
  },
  {
    slug: "tauranga",
    name: "Tauranga",
    region: "Bay of Plenty",
    island: "North",
    summary: "Compare Tauranga and Mount Maunganui movers for local moves, downsizing and moves from Auckland and Hamilton.",
    intro: [
      "Tauranga is one of New Zealand's most popular places to move to, from families relocating from Auckland to people downsizing near the coast at Mount Maunganui and Pāpāmoa.",
      "Get quotes from Bay of Plenty moving companies that cover your route, and compare price, timing and what is included before you book.",
    ],
    areas: ["Tauranga Central", "Mount Maunganui", "Pāpāmoa", "Bethlehem", "Ōtūmoetai", "Welcome Bay", "Te Puke", "Katikati", "Ōmokoroa"],
    localTips: [
      { title: "Allow for traffic pinch points", copy: "Harbour bridge and state highway congestion can add time. Early starts help on busy days." },
      { title: "Downsizing? Measure first", copy: "Moving from a family home to a smaller unit or retirement village often means deciding what to sell or store before you get quotes." },
      { title: "Coastal apartments", copy: "Mount Maunganui apartments may need lift bookings and have limited parking. Include body-corporate rules in your request." },
      { title: "Summer is peak season", copy: "Holiday-season demand in the Bay is high, so book as early as you can for December and January moves." },
    ],
    busySeasons: "Summer holidays, month-end weekends and school holiday periods are the busiest times in Tauranga.",
    nearby: ["hamilton", "rotorua", "auckland"],
  },
  {
    slug: "dunedin",
    name: "Dunedin",
    region: "Otago",
    island: "South",
    summary: "Dunedin movers for steep streets, student flats and family homes from Mosgiel to the peninsula.",
    intro: [
      "Dunedin has some of the steepest streets in the world, plenty of character homes with front steps, and one of the country's biggest student flat seasons. Access details make a big difference to how long a Dunedin move takes.",
      "Request quotes once and compare Otago moving companies covering Dunedin, Mosgiel and longer routes to Christchurch, Queenstown and Invercargill.",
    ],
    areas: ["Dunedin Central", "North Dunedin", "Roslyn", "Māori Hill", "St Clair", "St Kilda", "Mosgiel", "Green Island", "Port Chalmers", "Otago Peninsula"],
    localTips: [
      { title: "Steep streets change the truck", copy: "Some hill streets need a smaller truck or a shuttle vehicle. Tell movers the gradient and whether the truck can turn around." },
      { title: "Student flat changeover", copy: "Leases around the University of Otago often end together, so late-year and February dates fill quickly. Book early." },
      { title: "Older homes, more steps", copy: "Villas and bungalows often have front steps and narrow hallways. Measure large furniture first." },
      { title: "Winter conditions", copy: "Ice and frost can affect hill access in winter. Ask movers how they handle weather delays." },
    ],
    busySeasons: "November to February, especially around student lease changeovers, is the busiest time in Dunedin.",
    nearby: ["christchurch", "queenstown", "invercargill"],
  },
  {
    slug: "palmerston-north",
    name: "Palmerston North",
    region: "Manawatu-Whanganui",
    island: "North",
    summary: "Palmerston North movers for local moves, Massey student flats and routes to Wellington and Hawke's Bay.",
    intro: [
      "Palmerston North sits at the centre of the lower North Island road network, so it is a regular start or end point for moves to Wellington, Whanganui, Hawke's Bay and Taranaki.",
      "Send one request and compare quotes from Manawatū moving companies that cover your route.",
    ],
    areas: ["Palmerston North Central", "Hokowhitu", "Kelvin Grove", "Awapuni", "Milson", "Feilding", "Ashhurst", "Levin"],
    localTips: [
      { title: "Student and defence moves", copy: "Massey University and the nearby defence bases create seasonal demand. Lock in dates early around February and December." },
      { title: "Rural properties", copy: "Farm and lifestyle properties around Feilding and Ashhurst may have long driveways. Include access notes." },
      { title: "Intercity combos", copy: "Many local movers also run Wellington and Hawke's Bay routes. Ask whether they price by the hour or as a fixed run." },
    ],
    busySeasons: "February, December and month-end weekends are the busiest times in Manawatū.",
    nearby: ["wellington", "napier-hastings", "new-plymouth"],
  },
  {
    slug: "napier-hastings",
    name: "Napier & Hastings",
    region: "Hawke's Bay",
    island: "North",
    summary: "Hawke's Bay movers for Napier, Hastings and Havelock North, plus moves to Wellington and Auckland.",
    intro: [
      "Napier, Hastings and Havelock North are close together, so many Hawke's Bay moves are short hops between the twin cities. People also move here regularly from Wellington and Auckland, and those longer trips are priced quite differently.",
      "Compare quotes from Hawke's Bay moving companies for local and long-distance moves with one request.",
    ],
    areas: ["Napier", "Taradale", "Ahuriri", "Hastings", "Havelock North", "Flaxmere", "Clive", "Waipukurau"],
    localTips: [
      { title: "Twin-city moves are quick", copy: "Moves between Napier and Hastings are usually priced by the hour. Good inventory notes help movers send the right size crew." },
      { title: "Orchard and rural access", copy: "Properties on the plains and in the hills may have long or unsealed driveways. Note them in your request." },
      { title: "Long-distance timing", copy: "For Auckland or Wellington moves, ask whether the price includes travel back to the depot." },
    ],
    busySeasons: "Summer and month-end weekends are the busiest times in Hawke's Bay.",
    nearby: ["palmerston-north", "wellington", "tauranga"],
  },
  {
    slug: "nelson",
    name: "Nelson",
    region: "Nelson",
    island: "South",
    summary: "Nelson and Tasman movers for local moves and inter-island moves via Picton.",
    intro: [
      "Nelson and Richmond are popular places to relocate to, and many moves here involve the Cook Strait ferry. Local moves are straightforward, while inter-island moves need extra planning for freight, timing and storage.",
      "Request quotes once and compare Nelson and Tasman moving companies for local and long-distance routes.",
    ],
    areas: ["Nelson Central", "Stoke", "Tāhunanui", "Atawhai", "Richmond", "Motueka", "Māpua", "Brightwater"],
    localTips: [
      { title: "Hillside sections", copy: "Many Nelson homes sit on sloping sections with steps. Tell movers about access at both ends." },
      { title: "Ferry planning", copy: "For North Island moves, ask how each company books the ferry and whether your load could share space with others." },
      { title: "Tasman and Golden Bay", copy: "Moves over the Tākaka Hill or to remote spots take longer. Give movers flexible dates if you can." },
    ],
    busySeasons: "Summer holidays and month-end weekends are the busiest times in Nelson and Tasman.",
    nearby: ["christchurch", "wellington"],
  },
  {
    slug: "queenstown",
    name: "Queenstown",
    region: "Otago",
    island: "South",
    summary: "Queenstown and Wānaka movers for steep sections, winter access and moves from Christchurch and Dunedin.",
    intro: [
      "Queenstown Lakes moves often involve steep driveways, long distances from depots and changeable alpine weather. Capacity can be tight, especially in peak seasons, so it pays to compare early.",
      "Send one request and compare moving companies that cover Queenstown, Frankton, Arrowtown and Wānaka.",
    ],
    areas: ["Queenstown", "Frankton", "Kelvin Heights", "Jack's Point", "Arrowtown", "Lake Hayes", "Wānaka", "Cromwell"],
    localTips: [
      { title: "Steep and tight access", copy: "Many sections are steep or have shared driveways. Photos of the access help movers plan the right truck." },
      { title: "Winter roads", copy: "Snow and ice can affect hill roads and alpine passes. Ask how weather delays are handled." },
      { title: "Book well ahead", copy: "Local capacity is limited, so give yourself more lead time than you would in a big city." },
    ],
    busySeasons: "Ski season starts, summer and month-end weekends are the busiest times in Queenstown Lakes.",
    nearby: ["dunedin", "christchurch", "invercargill"],
  },
  {
    slug: "rotorua",
    name: "Rotorua",
    region: "Bay of Plenty",
    island: "North",
    summary: "Rotorua movers for local moves and routes to Tauranga, Hamilton, Taupō and Auckland.",
    intro: [
      "Rotorua is a central North Island hub with regular moves to and from Tauranga, Hamilton, Taupō and Auckland. Lakeside and rural properties add access considerations.",
      "Compare quotes from moving companies that cover Rotorua with one free request.",
    ],
    areas: ["Rotorua Central", "Glenholme", "Lynmore", "Ngongotahā", "Ōwhata", "Fairy Springs", "Lake Ōkāreka", "Lake Rotoiti"],
    localTips: [
      { title: "Lakeside access", copy: "Lake properties can have steep or narrow access roads. Include details and photos if you can." },
      { title: "Central routes", copy: "Many movers run Rotorua jobs from Tauranga or Hamilton depots. Ask how travel time is charged." },
    ],
    busySeasons: "Summer and month-end weekends are the busiest times around Rotorua.",
    nearby: ["tauranga", "hamilton"],
  },
  {
    slug: "new-plymouth",
    name: "New Plymouth",
    region: "Taranaki",
    island: "North",
    summary: "New Plymouth and Taranaki movers for local moves and routes to Auckland, Wellington and Palmerston North.",
    intro: [
      "New Plymouth is a few hours from every other major centre, so longer moves to Auckland, Wellington or Palmerston North are common alongside local moves around the mountain.",
      "Send one request and compare Taranaki moving companies covering your route.",
    ],
    areas: ["New Plymouth Central", "Fitzroy", "Merrilands", "Bell Block", "Waitara", "Inglewood", "Stratford", "Hāwera"],
    localTips: [
      { title: "Rural and coastal access", copy: "Rural Taranaki properties can have long driveways. Note any gates, gravel or tight turns." },
      { title: "Long-distance options", copy: "For moves out of the region, compare a dedicated truck with shared-load options if your dates are flexible." },
    ],
    busySeasons: "Summer and month-end weekends are the busiest times in Taranaki.",
    nearby: ["palmerston-north", "hamilton"],
  },
  {
    slug: "whangarei",
    name: "Whangārei",
    region: "Northland",
    island: "North",
    summary: "Whangārei and Northland movers for local moves and the busy Auckland route.",
    intro: [
      "Many Northland moves start or finish in Auckland, while local moves around Whangārei, the Bay of Islands and Kerikeri often involve rural access and longer travel between towns.",
      "Compare quotes from moving companies covering Northland with one free request.",
    ],
    areas: ["Whangārei Central", "Kamo", "Tikipunga", "Onerahi", "Ruakākā", "Kerikeri", "Paihia", "Kaitāia", "Dargaville"],
    localTips: [
      { title: "Allow for travel between towns", copy: "Ask whether quotes are depot-to-depot or door-to-door, as distances in Northland add up." },
      { title: "Rural and coastal access", copy: "Gravel roads, steep driveways and bach access are common. Include details and photos." },
    ],
    busySeasons: "Summer holidays and month-end weekends are the busiest times in Northland.",
    nearby: ["auckland"],
  },
  {
    slug: "invercargill",
    name: "Invercargill",
    region: "Southland",
    island: "South",
    summary: "Invercargill and Southland movers for local moves and routes to Dunedin, Queenstown and Christchurch.",
    intro: [
      "Invercargill is flat and easy to move around, but moves out of Southland cover long distances. Comparing how each company prices travel makes a real difference.",
      "Send one request and compare moving companies covering Invercargill and Southland.",
    ],
    areas: ["Invercargill Central", "Waikiwi", "Windsor", "Glengarry", "Otatara", "Bluff", "Gore", "Winton", "Te Anau"],
    localTips: [
      { title: "Long routes out of the region", copy: "For Dunedin, Queenstown or Christchurch moves, ask whether the price includes return travel to the depot." },
      { title: "Rural Southland", copy: "Farm properties can have long driveways and outbuildings to clear. Include them in your inventory." },
    ],
    busySeasons: "Summer and month-end weekends are the busiest times in Southland.",
    nearby: ["dunedin", "queenstown"],
  },
];

export const ROUTE_PAGES: RoutePage[] = [
  {
    slug: "auckland-to-wellington",
    from: "Auckland",
    to: "Wellington",
    kind: "long-distance",
    distance: "about 640 km",
    driveTime: "around 8 hours of driving",
    intro: [
      "Auckland to Wellington is one of the most common long-distance moves in New Zealand. It is a full day on the road for a truck, so most moves are priced as a dedicated run or as space on a shared load heading south.",
      "Send your addresses, dates and inventory once, and compare quotes from movers who run this route regularly.",
    ],
    routeNotes: [
      "A dedicated truck usually means pickup one day and delivery the next. A shared load can cost less but comes with a wider delivery window.",
      "Check whether the quote includes the truck's return trip or fuel surcharges.",
      "If you need storage between leaving Auckland and getting the keys in Wellington, ask for it to be priced in the same quote.",
    ],
  },
  {
    slug: "auckland-to-christchurch",
    from: "Auckland",
    to: "Christchurch",
    kind: "inter-island",
    distance: "about 1,070 km including the Cook Strait crossing",
    driveTime: "usually 2 to 4 days door to door",
    intro: [
      "Moving from Auckland to Christchurch means crossing Cook Strait, so your belongings travel by road and ferry, or by rail or coastal freight. Prices and timing vary more on this route than almost any other.",
      "Describe your move once and compare inter-island quotes side by side, including how each company handles the ferry, storage and delivery windows.",
    ],
    routeNotes: [
      "Ask whether your load is dedicated, containerised or shared with other customers. It affects cost, handling and timing.",
      "Confirm whether ferry, fuel and depot charges are included in the total.",
      "Keep essentials, documents and medicines with you, as delivery may be a few days after pickup.",
    ],
  },
  {
    slug: "wellington-to-christchurch",
    from: "Wellington",
    to: "Christchurch",
    kind: "inter-island",
    distance: "about 440 km including the ferry",
    driveTime: "usually 1 to 3 days door to door",
    intro: [
      "Wellington to Christchurch is the shortest of the main inter-island moves. Your belongings cross Cook Strait to Picton and then travel down the east coast to Canterbury.",
      "Get quotes from movers that run this route and compare how each one handles the ferry, timing and storage.",
    ],
    routeNotes: [
      "Ferry schedules and weather can shift timing, so ask what happens if a sailing is delayed.",
      "Shared loads can reduce cost if your dates are flexible.",
      "Confirm insurance or protection options for the ferry leg as well as the road legs.",
    ],
  },
  {
    slug: "auckland-to-hamilton",
    from: "Auckland",
    to: "Hamilton",
    kind: "regional",
    distance: "about 125 km",
    driveTime: "around 1.5 hours on the Waikato Expressway",
    intro: [
      "Auckland to Hamilton is a popular move for people looking for more space and better value without going far. With the expressway, many movers can load and deliver on the same day.",
      "Request quotes once and compare movers from both Auckland and the Waikato.",
    ],
    routeNotes: [
      "Same-day moves are often priced by the hour including travel. Ask how travel time is counted.",
      "Leaving Auckland early helps avoid motorway congestion.",
      "Some movers offer a fixed price for this route once they have your inventory.",
    ],
  },
  {
    slug: "auckland-to-tauranga",
    from: "Auckland",
    to: "Tauranga",
    kind: "regional",
    distance: "about 205 km",
    driveTime: "around 2.5 to 3 hours",
    intro: [
      "Auckland to Tauranga is one of the country's most popular relocation routes. It is usually done in a day, but traffic at both ends can stretch the timing.",
      "Compare quotes from Auckland and Bay of Plenty movers with one free request.",
    ],
    routeNotes: [
      "Ask whether the price is hourly including travel or a fixed route price.",
      "Early starts help on both the Southern Motorway and the approach to Tauranga.",
      "If you are moving into a new build, confirm handover dates before locking in the move.",
    ],
  },
  {
    slug: "hamilton-to-tauranga",
    from: "Hamilton",
    to: "Tauranga",
    kind: "regional",
    distance: "about 105 km",
    driveTime: "around 1.5 hours",
    intro: [
      "Hamilton to Tauranga is a short regional move that most movers complete in a single day.",
      "Send one request and compare Waikato and Bay of Plenty movers.",
    ],
    routeNotes: [
      "These moves are often priced by the hour including travel, so a detailed inventory helps keep the time down.",
      "Ask whether the crew is coming from a Hamilton or a Tauranga depot, as it affects travel time.",
    ],
  },
  {
    slug: "auckland-to-whangarei",
    from: "Auckland",
    to: "Whangārei",
    kind: "regional",
    distance: "about 160 km",
    driveTime: "around 2 to 2.5 hours",
    intro: [
      "Moves between Auckland and Northland are common, and most can be done in a day.",
      "Compare quotes from movers covering both Auckland and Northland with one free request.",
    ],
    routeNotes: [
      "Holiday traffic and roadworks on State Highway 1 north of Auckland can add time. Check NZTA road conditions before moving day.",
      "Rural Northland addresses may need extra access details.",
    ],
  },
  {
    slug: "christchurch-to-dunedin",
    from: "Christchurch",
    to: "Dunedin",
    kind: "long-distance",
    distance: "about 360 km",
    driveTime: "around 4.5 hours",
    intro: [
      "Christchurch to Dunedin is a long day for a truck, so some movers do it as a single-day run while others spread it over two days.",
      "Compare quotes from Canterbury and Otago moving companies with one request.",
    ],
    routeNotes: [
      "Dunedin hill access can need a smaller truck. Tell movers about the delivery address in detail.",
      "Ask whether the quote is a fixed price or hourly plus travel.",
    ],
  },
  {
    slug: "christchurch-to-queenstown",
    from: "Christchurch",
    to: "Queenstown",
    kind: "long-distance",
    distance: "about 480 km",
    driveTime: "around 6 hours",
    intro: [
      "Christchurch to Queenstown crosses inland Canterbury and the Lindis Pass, so weather and road conditions matter, especially in winter.",
      "Send one request and compare movers who run this route.",
    ],
    routeNotes: [
      "Alpine pass conditions can delay deliveries in winter. Ask how delays are handled.",
      "Queenstown sections are often steep. Include access details and photos.",
      "Shared loads can be cheaper if your dates are flexible.",
    ],
  },
  {
    slug: "dunedin-to-queenstown",
    from: "Dunedin",
    to: "Queenstown",
    kind: "regional",
    distance: "about 280 km",
    driveTime: "around 3.5 hours",
    intro: [
      "Dunedin to Queenstown runs through Central Otago and is usually done in a day.",
      "Compare quotes from Otago moving companies with one free request.",
    ],
    routeNotes: [
      "Winter ice and snow can affect inland roads.",
      "Steep Queenstown access may need a smaller truck at the delivery end.",
    ],
  },
  {
    slug: "wellington-to-palmerston-north",
    from: "Wellington",
    to: "Palmerston North",
    kind: "regional",
    distance: "about 140 km",
    driveTime: "around 2 hours",
    intro: [
      "Wellington to Palmerston North is a common move for students, families and defence households, and it is usually done in a day.",
      "Send one request and compare Wellington and Manawatū movers.",
    ],
    routeNotes: [
      "Ask whether travel time is charged from the depot, and from which end.",
      "Wellington pickup access, such as steps and parking, often affects the total more than the drive.",
    ],
  },
  {
    slug: "wellington-to-napier",
    from: "Wellington",
    to: "Napier",
    kind: "long-distance",
    distance: "about 320 km",
    driveTime: "around 4 hours",
    intro: [
      "Wellington to Hawke's Bay is a popular relocation, and most movers can complete it in one long day.",
      "Compare quotes from movers that cover both regions with one free request.",
    ],
    routeNotes: [
      "Compare a fixed route price with hourly rates plus travel.",
      "Shared loads can be an option if your dates are flexible.",
    ],
  },
  {
    slug: "auckland-to-queenstown",
    from: "Auckland",
    to: "Queenstown",
    kind: "inter-island",
    distance: "about 1,500 km including the Cook Strait crossing",
    driveTime: "usually several days door to door",
    intro: [
      "Auckland to Queenstown is one of the longest household moves in New Zealand. Your belongings cross Cook Strait and travel the length of the South Island, so planning and choosing the right type of service matter.",
      "Describe your move once and compare quotes for dedicated and shared-load options.",
    ],
    routeNotes: [
      "Ask how many times your belongings will be handled or transferred.",
      "Confirm delivery windows, storage options and what happens if weather delays the ferry or alpine roads.",
      "Steep Queenstown access may need a smaller truck for the final delivery.",
    ],
  },
  {
    slug: "christchurch-to-nelson",
    from: "Christchurch",
    to: "Nelson",
    kind: "long-distance",
    distance: "about 415 km",
    driveTime: "around 5 to 5.5 hours",
    intro: [
      "Christchurch to Nelson crosses the Southern Alps via the Lewis Pass, so movers usually plan it as a full-day run.",
      "Compare quotes from Canterbury and Nelson movers with one request.",
    ],
    routeNotes: [
      "Alpine road conditions can affect timing in winter.",
      "Ask whether the price is fixed or hourly plus travel.",
    ],
  },
  {
    slug: "wellington-to-nelson",
    from: "Wellington",
    to: "Nelson",
    kind: "inter-island",
    distance: "Cook Strait crossing plus about 110 km from Picton",
    driveTime: "usually 1 to 2 days door to door",
    intro: [
      "Wellington to Nelson is a short inter-island move: across Cook Strait to Picton, then over the hill to Nelson.",
      "Compare quotes from movers that run this route, including shared-load options.",
    ],
    routeNotes: [
      "Ask how the ferry is booked and whether it is included in the price.",
      "Weather can delay sailings, so ask what happens to your delivery date if it does.",
    ],
  },
];

export function getCityPage(slug: string) {
  return CITY_PAGES.find((city) => city.slug === slug) ?? null;
}

export function getRoutePage(slug: string) {
  return ROUTE_PAGES.find((route) => route.slug === slug) ?? null;
}

export function getCityByName(name: string) {
  return CITY_PAGES.find((city) => city.name === name) ?? null;
}

/** Routes that start or finish in the given city, for internal linking. */
export function getRoutesForCity(city: CityPage) {
  const names = city.name.split(" & ");
  return ROUTE_PAGES.filter((route) =>
    names.some((name) => route.from === name || route.to === name || route.to.startsWith(name)),
  );
}

export const ROUTE_KIND_LABEL: Record<RoutePage["kind"], string> = {
  regional: "Regional move",
  "long-distance": "Long-distance move",
  "inter-island": "Inter-island move",
};

/** Indicative ranges, matching the NZ moving costs guide. */
export const LOCAL_COST_ROWS: string[][] = [
  ["Studio or small move", "$300–$750"],
  ["1-bedroom home", "$400–$950"],
  ["2-bedroom home", "$550–$1,300"],
  ["3-bedroom home", "$700–$1,600"],
  ["4+ bedroom home", "$1,100–$2,800+"],
];

export const INTER_ISLAND_COST_ROWS: string[][] = [
  ["Boxes or a few furniture items", "$800–$2,500+"],
  ["Studio or 1-bedroom", "$2,000–$4,000+"],
  ["2-bedroom home", "$3,500–$6,500+"],
  ["3-bedroom home", "$5,000–$8,500+"],
  ["4+ bedroom home", "$7,000–$12,000+"],
];

export const LONG_DISTANCE_COST_ROWS: string[][] = [
  ["Household move on the same island", "$1,200–$4,500+"],
  ["3-bedroom local move, for comparison", "$700–$1,600"],
];
