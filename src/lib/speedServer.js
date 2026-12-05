// Which Cloudflare data center answered the speed test. Cloudflare's trace page on the speed test host
// lists it (as an airport code) along with the address the request came from. The test already talks
// to that host, so asking tells Cloudflare nothing new, needs no browser permission and stores nothing.
export const TRACE_URL = "https://speed.cloudflare.com/cdn-cgi/trace";

// Cloudflare names its data centers after the nearest airport. Codes not listed here are shown as is.
const CITY_BY_CODE = {
  // North America
  ATL: "Atlanta", BOS: "Boston", BUF: "Buffalo", CLT: "Charlotte", CMH: "Columbus", DEN: "Denver",
  DFW: "Dallas", DTW: "Detroit", EWR: "Newark", HNL: "Honolulu", IAD: "Ashburn", IAH: "Houston",
  IND: "Indianapolis", JAX: "Jacksonville", LAS: "Las Vegas", LAX: "Los Angeles", MCI: "Kansas City",
  MEM: "Memphis", MIA: "Miami", MSP: "Minneapolis", OMA: "Omaha", ORD: "Chicago", PDX: "Portland",
  PHL: "Philadelphia", PHX: "Phoenix", PIT: "Pittsburgh", RIC: "Richmond", SAN: "San Diego",
  SEA: "Seattle", SJC: "San Jose", SLC: "Salt Lake City", SMF: "Sacramento", STL: "St. Louis",
  TPA: "Tampa", YUL: "Montréal", YVR: "Vancouver", YWG: "Winnipeg", YYC: "Calgary", YYZ: "Toronto",
  MEX: "Mexico City", QRO: "Querétaro", GDL: "Guadalajara",
  // South America
  BOG: "Bogotá", EZE: "Buenos Aires", GRU: "São Paulo", GIG: "Rio de Janeiro", LIM: "Lima",
  SCL: "Santiago", UIO: "Quito", MDE: "Medellín",
  // Europe
  AMS: "Amsterdam", ARN: "Stockholm", ATH: "Athens", BCN: "Barcelona", BRU: "Brussels",
  BUD: "Budapest", CDG: "Paris", CPH: "Copenhagen", DUB: "Dublin", DUS: "Düsseldorf",
  FRA: "Frankfurt", HAM: "Hamburg", HEL: "Helsinki", IST: "Istanbul", KBP: "Kyiv", LHR: "London",
  LIS: "Lisbon", MAD: "Madrid", MAN: "Manchester", MRS: "Marseille", MUC: "Munich", MXP: "Milan",
  OSL: "Oslo", OTP: "Bucharest", PRG: "Prague", SOF: "Sofia", TXL: "Berlin", BER: "Berlin",
  VIE: "Vienna", WAW: "Warsaw", ZRH: "Zurich", EDI: "Edinburgh", FCO: "Rome", RIX: "Riga",
  TLL: "Tallinn", VNO: "Vilnius", BEG: "Belgrade", ZAG: "Zagreb", LJU: "Ljubljana",
  // Middle East and Africa
  DXB: "Dubai", DOH: "Doha", TLV: "Tel Aviv", AMM: "Amman", RUH: "Riyadh", JED: "Jeddah",
  BAH: "Bahrain", KWI: "Kuwait City", MCT: "Muscat", CAI: "Cairo", JNB: "Johannesburg",
  CPT: "Cape Town", DUR: "Durban", LOS: "Lagos", NBO: "Nairobi", ACC: "Accra", CMN: "Casablanca",
  // Asia and Oceania
  BKK: "Bangkok", BLR: "Bengaluru", BOM: "Mumbai", CCU: "Kolkata", CGK: "Jakarta", DEL: "New Delhi",
  HKG: "Hong Kong", HYD: "Hyderabad", ICN: "Seoul", KHI: "Karachi", KIX: "Osaka", KUL: "Kuala Lumpur",
  MAA: "Chennai", MNL: "Manila", NRT: "Tokyo", SGN: "Ho Chi Minh City", HAN: "Hanoi", SIN: "Singapore",
  TPE: "Taipei", DAC: "Dhaka", CMB: "Colombo", KTM: "Kathmandu", LHE: "Lahore", ISB: "Islamabad",
  AKL: "Auckland", BNE: "Brisbane", MEL: "Melbourne", PER: "Perth", SYD: "Sydney", ADL: "Adelaide",
};

const IATA_CODE = /^[A-Z]{3}$/;
const IP_CHARACTERS = /^[0-9a-fA-F.:]{3,45}$/;

/**
 * Reads the fields the speed test shows from Cloudflare's trace text ("key=value" per line).
 * Anything malformed is dropped, so the page never shows unexpected text.
 * @param {string} text
 * @returns {{ code: string | null, ip: string | null, ipVersion: 4 | 6 | null }}
 */
export function parseTrace(text) {
  const fields = Object.fromEntries(
    String(text ?? "")
      .split("\n")
      .map((line) => line.trim().split("="))
      .filter((parts) => parts.length === 2)
  );
  const code = IATA_CODE.test(fields.colo ?? "") ? fields.colo : null;
  const ip = IP_CHARACTERS.test(fields.ip ?? "") ? fields.ip : null;
  const ipVersion = ip ? (ip.includes(":") ? 6 : 4) : null;
  return { code, ip, ipVersion };
}

/**
 * "San Jose (SJC)" for a known code, the bare code otherwise, or null without one.
 * @param {string | null} code
 * @returns {string | null}
 */
export function serverName(code) {
  if (!code) return null;
  const city = CITY_BY_CODE[code];
  return city ? `${city} (${code})` : code;
}
