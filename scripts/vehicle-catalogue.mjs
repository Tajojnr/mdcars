const raw = {
  "suvs-crossovers": "Toyota|RAV4|35,Toyota|Highlander|48,Honda|CR-V|32,Honda|Pilot|45,Hyundai|Tucson|30,Hyundai|Santa Fe|38,Kia|Sportage|29,Kia|Sorento|40,Nissan|Rogue|28,Mazda|CX-5|31,Ford|Explorer|52,Lexus|RX 350|60,Mercedes-Benz|GLE 450|95,BMW|X5|90,Audi|Q7|85,Volkswagen|Tiguan|33,Mitsubishi|Outlander|27,Chevrolet|Equinox|26,Volvo|XC60|55,Subaru|Forester|30",
  "sedans": "Toyota|Camry|28,Toyota|Corolla|22,Honda|Accord|27,Honda|Civic|23,Hyundai|Sonata|24,Hyundai|Elantra|20,Kia|K5|26,Kia|Optima|18,Nissan|Altima|21,Nissan|Sentra|17,Mazda|6|24,Ford|Fusion|16,Volkswagen|Passat|22,Volkswagen|Jetta|18,Chevrolet|Malibu|17,Lexus|ES 350|45,Toyota|Avalon|35,Subaru|Legacy|25,Peugeot|508|28,Mitsubishi|Lancer|12",
  "luxury-executive": "Mercedes-Benz|S 580|220,Mercedes-Benz|E 350|85,BMW|740i|150,BMW|530i|80,Audi|A8|140,Audi|A6|75,Lexus|LS 500|130,Lexus|GS 350|50,Genesis|G90|120,Bentley|Flying Spur|380,Rolls-Royce|Ghost|650,Maserati|Quattroporte|160,Jaguar|XJ|70,Porsche|Panamera|180,Mercedes-Maybach|S 580|450,Cadillac|CT6|70,Volvo|S90|65,Land Rover|Range Rover Vogue|200,Lincoln|Continental|60,Infiniti|Q70|45",
  "sports-performance": "Ford|Mustang GT|95,Chevrolet|Camaro SS|85,Dodge|Challenger|90,BMW|M3|160,BMW|M4|175,Mercedes-AMG|C63|170,Audi|RS5|150,Audi|S4|85,Porsche|911 Carrera|330,Porsche|Cayman|160,Nissan|GT-R|220,Toyota|GR Supra|140,Toyota|GR86|70,Subaru|WRX STI|65,Honda|Civic Type R|75,Mazda|MX-5|55,Lexus|RC F|140,Jaguar|F-Type|130,Chevrolet|Corvette|210,Alfa Romeo|Giulia Quadrifoglio|150",
  "pickup-trucks": "Toyota|Hilux|55,Toyota|Tacoma|60,Toyota|Tundra|95,Ford|Ranger|58,Ford|F-150|110,Nissan|Navara|48,Nissan|Frontier|50,Mitsubishi|L200|45,Isuzu|D-Max|46,Chevrolet|Silverado|100,Chevrolet|Colorado|62,GMC|Sierra|105,Ram|1500|108,Mazda|BT-50|44,Volkswagen|Amarok|65,Jeep|Gladiator|85,Honda|Ridgeline|58,Hyundai|Santa Cruz|52,Ford|Maverick|45,Ford|F-250|130",
  "buses-vans": "Toyota|HiAce|42,Toyota|Sienna|38,Toyota|Coaster|75,Honda|Odyssey|35,Hyundai|H-1|36,Hyundai|County|55,Kia|Carnival|40,Nissan|Urvan|32,Ford|Transit|45,Mercedes-Benz|Sprinter|80,Mercedes-Benz|V-Class|90,Volkswagen|Transporter|50,Volkswagen|Caravelle|55,Peugeot|Boxer|40,Peugeot|Traveller|42,Chrysler|Pacifica|36,Dodge|Grand Caravan|22,Mitsubishi|L300|28,Isuzu|NPR|48,Toyota|Alphard|70",
  "hatchbacks": "Toyota|Yaris|15,Toyota|Aqua|14,Honda|Fit|13,Honda|Civic Hatchback|22,Hyundai|i10|12,Hyundai|i20|15,Hyundai|Veloster|20,Kia|Rio|13,Kia|Picanto|11,Mazda|3 Hatchback|21,Volkswagen|Golf GTI|35,Volkswagen|Polo|16,Ford|Fiesta|12,Ford|Focus|16,Nissan|Note|13,Suzuki|Swift|14,Peugeot|208|18,Mini|Cooper|30,Audi|A3 Sportback|38,Mercedes-Benz|A 200|42",
  "supercars-exotics": "Ferrari|488 GTB|520,Ferrari|F8 Tributo|640,Ferrari|Roma|560,Lamborghini|Huracan|580,Lamborghini|Urus|650,Lamborghini|Aventador|900,McLaren|720S|600,McLaren|GT|450,Aston Martin|Vantage|400,Aston Martin|DB11|420,Bentley|Continental GT|380,Rolls-Royce|Wraith|500,Porsche|911 Turbo S|450,Mercedes-AMG|GT R|420,Audi|R8|350,Nissan|GT-R Nismo|380,Ford|GT|800,Maserati|MC20|500,Chevrolet|Corvette Z06|300,Lotus|Evora|200",
  "electric-hybrid": "Tesla|Model 3|55,Tesla|Model Y|70,Tesla|Model S|110,Tesla|Model X|130,Toyota|Prius|30,Toyota|Camry Hybrid|38,Toyota|RAV4 Hybrid|45,Lexus|RX 450h|70,Lexus|UX 250h|45,Honda|CR-V Hybrid|42,Hyundai|Ioniq 5|60,Kia|EV6|65,Kia|Niro|32,Nissan|Leaf|22,BMW|i4|95,BMW|i7|220,Mercedes-Benz|EQE|120,Audi|e-tron GT|190,Porsche|Taycan|200,Ford|Mustang Mach-E|75",
  "off-road-4x4": "Toyota|Land Cruiser 200|95,Toyota|Land Cruiser Prado|70,Toyota|4Runner|62,Toyota|FJ Cruiser|50,Lexus|GX 460|75,Lexus|LX 570|130,Jeep|Wrangler|80,Jeep|Grand Cherokee|75,Land Rover|Defender|140,Land Rover|Discovery|90,Land Rover|Range Rover Sport|160,Mercedes-Benz|G 63 AMG|400,Mercedes-Benz|G 550|300,Ford|Bronco|90,Nissan|Patrol|85,Nissan|Xterra|40,Mitsubishi|Pajero|45,Suzuki|Jimny|38,Chevrolet|Tahoe|85,Toyota|Land Cruiser 70 Series|80"
};

export const catalogue = Object.fromEntries(
  Object.entries(raw).map(([slug, s]) => [
    slug,
    s.split(",").map((x) => { const [make, model, m] = x.split("|"); return [make, model, Number(m)]; }),
  ])
);

export const categoryFallback = {
  "suvs-crossovers": "suv car", "sedans": "sedan car", "luxury-executive": "luxury car",
  "sports-performance": "sports car", "pickup-trucks": "pickup truck", "buses-vans": "minibus van",
  "hatchbacks": "hatchback car", "supercars-exotics": "supercar", "electric-hybrid": "electric car",
  "off-road-4x4": "off road suv",
};
