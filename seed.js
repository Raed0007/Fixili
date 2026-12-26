// All fixtures are fictional. The same password keeps classroom sign-in quick.
function seed() {
  const users = [
    ["t1", "Mohamed", "Ben Salah", "24123001", "Tunis", "plumber"],
    ["t2", "Aymen", "Jebali", "52123002", "Sousse", "electrician"],
    ["t3", "Rim", "Mejri", "95123003", "Ariana", "cleaner"],
    ["t4", "Walid", "Trabelsi", "44123004", "Sfax", "painter"],
    ["c1", "Client", "Test 1", "20123005", "La Marsa, Tunis"],
    ["c2", "Client", "Test 2", "55123006", "Sousse"],
    ["a", "Fixili", "Admin", "99123007", "Tunis"],
  ].map(([id, first, last, phone, address, service]) => ({
    id,
    first,
    last,
    phone,
    address,
    service,
    role: service ? "technician" : id === "a" ? "admin" : "client",
    pwd: "fixili",
    saved: [],
  }));
  const offers = [
    [
      12,
      ["Tunis", "La Marsa", "Ariana"],
      "sat",
      "08:00–18:00",
      "leak",
      35,
      "tap",
      50,
      20,
      10,
    ],
    [
      8,
      ["Sousse", "Monastir"],
      "week",
      "08:30–17:30",
      "socket",
      25,
      "light",
      40,
      15,
      8,
    ],
    [
      6,
      ["Ariana", "Tunis"],
      "flex",
      "09:00–17:00",
      "clean",
      45,
      "deep",
      90,
      10,
      5,
    ],
    [
      15,
      ["Sfax", "Mahdia"],
      "sat",
      "07:30–16:30",
      "wall",
      60,
      "room",
      180,
      25,
      15,
    ],
  ].map(([years, areas, schedule, hours, k, p, k2, p2, km, fee], i) => ({
    id: "o" + i,
    tech: users[i].id,
    service: users[i].service,
    years,
    areas,
    schedule,
    hours,
    km,
    fee,
    jobs: [
      { key: k, price: p },
      { key: k2, price: p2 },
    ],
    photos: ["pics", "work"].map((n) => "public/uploads/" + n + i + ".webp"),
  }));
  const reviews = [
    [5, 5, 5, 4, 5],
    [5, 4, 5, 4],
    [5, 5, 5],
    [5, 4, 5, 5],
  ].flatMap((values, i) =>
    values.map((value, j) => ({
      tech: users[i].id,
      client: j % 2 ? "c1" : "c2",
      value,
      key: "r" + (((i + j) % 6) + 1),
    })),
  );
  return expandCatalog({
    users,
    offers,
    reviews,
    requests: [],
    reports: [],
    session: null,
  });
}

// Upgrade old browser data once. Stable IDs keep favourites and bookings intact.
function expandCatalog(db) {
  if (db.catalogVersion >= 4) return db;
  const trades = [
    [
      "plumber",
      "Karim Hammami|Slim Mansour|Fathi Kacem|Aziz Mabrouk|Hatem Gharbi|Bilel Ayari|Mahdi Cherif|Riadh Abidi|Yassine Ben Ali",
      "leak",
      35,
      "tap",
      50,
      [70, 75],
    ],
    [
      "electrician",
      "Oussama Dridi|Sami Chaabane|Firas Bouazizi|Khalil Ben Salem|Nizar Souissi|Adel Brahmi|Amine Bouslama|Anis Chebbi|Marwen Guesmi",
      "socket",
      25,
      "light",
      40,
      [71, 76],
    ],
    [
      "cleaner",
      "Hela Ben Amor|Ines Saidi|Sana Gharbi|Nour Toumi|Sarra Zidi|Olfa Jouini|Leila Khelifi|Hanen Hajri|Meriem Ben Ahmed",
      "clean",
      45,
      "deep",
      85,
      [72, 77, 85],
    ],
    [
      "painter",
      "Ahmed Nasri|Lotfi Hamdi|Ilyes Mejri|Sofiene Belhaj|Rayen Jaziri|Hamza Rekik|Wassim Debbabi|Kais Haddad|Malek Chouchane",
      "wall",
      55,
      "room",
      160,
      [73, 78, 89],
    ],
    [
      "mechanic",
      "Houssem Karray|Nabil Jlassi|Foued Bouzid|Skander Mami|Ridha Ben Youssef|Seif Oueslati|Tarek Guizani|Moez Laabidi|Montassar Kefi|Ala Khemiri",
      "oilChange",
      30,
      "brakes",
      65,
      [66, 67, 82],
    ],
    [
      "handyman",
      "Rami Gara|Moncef Ben Romdhane|Youssef Baccouche|Hakim Amri|Ali Sassi|Hedi Zoghlami|Ghazi Bouchoucha|Saber Hajji|Omar Mbarek|Chokri Ben Said",
      "shelf",
      25,
      "assembly",
      55,
      [68, 79, 84, 86],
    ],
    [
      "babysitter",
      "Emna Belkacem|Maissa Triki|Farah Helali|Rania Chatti|Amal Ben Aissa|Marwa Khalfallah|Yosra Ferchichi|Aya Kallel|Dorra Jebali|Chaima Hamza",
      "hourCare",
      12,
      "eveningCare",
      45,
      [69, 74, 83],
    ],
  ];
  const regions = [
    "Tunis,Ariana,La Marsa",
    "Sousse,Monastir",
    "Sfax,Sakiet Ezzit",
    "Nabeul,Hammamet",
    "Bizerte,Menzel Bourguiba",
    "Ariana,Tunis,La Soukra",
    "Monastir,Mahdia",
    "Gabès,Matmata",
    "La Marsa,Carthage,Tunis",
    "Ben Arous,Radès",
  ];
  const times = [
    "08:00–17:00",
    "09:00–18:30",
    "07:30–16:00",
    "08:30–17:30",
    "10:00–19:00",
  ];
  const additions = [];
  let i = 0;
  trades.forEach(([service, names, key, base, key2, base2, work], s) => {
    names.split("|").forEach((full, j) => {
      const [first, ...rest] = full.split(" "),
        id = "pro" + i;
      const areas = regions[(3 * j + s * 3 + 1) % 10].split(",");
      let number = Number("2459"[i % 4] + "770" + String(1000 + 97 * i));
      while (db.users.some((u) => u.phone === String(number))) number++;
      db.users.push({
        id,
        first,
        last: rest.join(" "),
        phone: String(number),
        address: areas[0],
        service,
        role: "technician",
        pwd: "fixili",
        saved: [],
      });
      const shift = (j * 7 + s) % 10;
      additions.push({
        id: "listing" + i,
        tech: id,
        service,
        areas,
        years: 2 + ((j * 5 + s * 3) % (s === 6 ? 9 : 16)),
        schedule: ["sat", "week", "flex"][(s + j) % 3],
        hours:
          s === 6
            ? ["14:00–20:00", "09:00–17:00", "16:00–22:00"][j % 3]
            : times[shift % 5],
        km: 10 + 5 * ((s + j) % 5),
        fee: 5 + ((i * 7) % 11),
        jobs: [
          { key, price: base + (shift - 3) * (s === 6 ? 1 : 2) },
          {
            key: key2,
            price: base2 + (((shift * 3) % 10) - 2) * (s === 3 ? 10 : 4),
          },
        ],
        photos: [i, work[j % work.length]].map(
          (n) => "public/uploads/demo" + n + ".webp",
        ),
      });
      const count = 3 + ((j + s) % 4);
      for (let k = 0; k < count; k++) {
        db.reviews.push({
          client: k % 2 ? "c1" : "c2",
          tech: id,
          value: k < shift % 3 ? 4 : 5,
          key: k === 0 ? "feedback" + s : "r" + (1 + ((i + k) % 6)),
        });
      }
      i++;
    });
  });
  // The original four offers lead the feed. Rotate through all seven trades.
  const order = [
    "mechanic",
    "handyman",
    "babysitter",
    "plumber",
    "electrician",
    "cleaner",
    "painter",
  ];
  while (additions.length)
    for (const service of order) {
      const index = additions.findIndex((o) => o.service === service);
      if (index >= 0) db.offers.push(additions.splice(index, 1)[0]);
    }
  db.catalogVersion = 4;
  return db;
}
