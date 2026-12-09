import type { Area } from "../types";

// Approximate neighbourhood centres. Good enough for map pins.
export const areas: Area[] = [
  { slug: "besant-nagar", name: "Besant Nagar", lat: 13.0002, lng: 80.2668, zone: "South" },
  { slug: "adyar", name: "Adyar", lat: 13.0067, lng: 80.257, zone: "South" },
  { slug: "mylapore", name: "Mylapore", lat: 13.0339, lng: 80.2619, zone: "Central" },
  { slug: "marina", name: "Marina Beach", lat: 13.05, lng: 80.2824, zone: "Central" },
  { slug: "t-nagar", name: "T. Nagar", lat: 13.0418, lng: 80.2341, zone: "Central" },
  { slug: "nungambakkam", name: "Nungambakkam", lat: 13.0594, lng: 80.2425, zone: "Central" },
  { slug: "chetpet", name: "Chetpet", lat: 13.071, lng: 80.241, zone: "Central" },
  { slug: "anna-nagar", name: "Anna Nagar", lat: 13.085, lng: 80.2101, zone: "West" },
  { slug: "kilpauk", name: "Kilpauk", lat: 13.0827, lng: 80.2423, zone: "Central" },
  { slug: "mogappair", name: "Mogappair", lat: 13.0837, lng: 80.1757, zone: "West" },
  { slug: "porur", name: "Porur", lat: 13.0382, lng: 80.1565, zone: "West" },
  { slug: "guindy", name: "Guindy", lat: 13.0067, lng: 80.2206, zone: "South" },
  { slug: "velachery", name: "Velachery", lat: 12.9815, lng: 80.218, zone: "South" },
  { slug: "tambaram", name: "Tambaram", lat: 12.9249, lng: 80.1, zone: "South" },
  { slug: "thiruvanmiyur", name: "Thiruvanmiyur", lat: 12.983, lng: 80.2594, zone: "South" },
  { slug: "neelankarai", name: "Neelankarai", lat: 12.9497, lng: 80.2592, zone: "ECR & OMR" },
  { slug: "sholinganallur", name: "Sholinganallur", lat: 12.901, lng: 80.2279, zone: "ECR & OMR" },
  { slug: "perungudi", name: "Perungudi", lat: 12.9654, lng: 80.2461, zone: "ECR & OMR" },
  { slug: "muttukadu", name: "Muttukadu (ECR)", lat: 12.815, lng: 80.248, zone: "ECR & OMR" },
  { slug: "kovalam", name: "Kovalam (ECR)", lat: 12.789, lng: 80.2546, zone: "ECR & OMR" },
  { slug: "medavakkam", name: "Medavakkam", lat: 12.9171, lng: 80.1923, zone: "South" },
  { slug: "ambattur", name: "Ambattur", lat: 13.1143, lng: 80.1548, zone: "North" },
  { slug: "kolathur", name: "Kolathur", lat: 13.1236, lng: 80.2124, zone: "North" },
  { slug: "tiruvottiyur", name: "Tiruvottiyur", lat: 13.1643, lng: 80.3001, zone: "North" },
];

export const areaBySlug = Object.fromEntries(areas.map((a) => [a.slug, a]));
