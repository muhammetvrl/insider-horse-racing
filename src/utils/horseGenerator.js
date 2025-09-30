const TURKISH_HORSE_NAMES = [
  "Anadolu Star",
  "Ankara Express",
  "Aslan Pençesi",
  "Ateş Böceği",
  "Aygır Sultan",
  "Bahar Dalı",
  "Başbuğ",
  "Beyaz Şimşek",
  "Bozkurt",
  "Büyük Aşk",
  "Ceylan Gözlü",
  "Çelik Pençe",
  "Çiçek Abbas",
  "Dağ Kartalı",
  "Deli Yürek",
  "Doğu Rüzgarı",
  "Doru Aygır",
  "Efe Yıldızı",
  "Ejder Nefesi",
  "Esen Poyraz",
  "Fatih Sultan",
  "Fırtına",
  "Gazi Mustafa",
  "Gök Tanrı",
  "Gökbörü",
  "Gül Bahçesi",
  "Gümüş Ok",
  "Hakan Bey",
  "Hızır İlyas",
  "İmparator",
  "İstanbul Şahini",
  "Kaplan Gözü",
  "Kara Murat",
  "Kızıl Elma",
  "Lale Devri",
  "Levend Oğlu",
  "Mavi Rüzgar",
  "Mehter Marşı",
  "Narin Sultan",
  "Oğuz Han",
  "Pars Yıldızı",
  "Poyraz",
  "Reis Efendi",
  "Rüzgar Gülü",
  "Savaş Atı",
  "Selçuk Atı",
  "Şahin Bey",
  "Turan Yıldızı",
  "Türk Bayrağı",
  "Ulu Çınar",
  "Umut Işığı",
  "Vatan Aşkı",
  "Vezir Parmağı",
  "Yavuz Sultan",
  "Yıldırım Han",
  "Zafer Atı",
  "Zümrüt Yeşil",
  "Altın Çağ",
  "Beyaz Kartal",
  "Cesur Yürek",
  "Destan Yazarı",
  "Ertuğrul Gazi",
  "Fatma Ana",
  "Hürriyet",
  "İnci Tanesi",
  "Jandarma",
  "Kadir Gecesi",
  "Lodos Fırtınası",
  "Mert Delikanlı",
  "Nefes Kesen",
  "Okyanus Dalgası",
  "Poyraz Yeli",
  "Rüstem Paşa",
  "Sancak Beyliği",
  "Tuğrul Bey",
  "Ulu Hakan",
  "Veli Efendi",
  "Yeniçeri Ağası",
  "Zaferin Oğlu",
  "Aşk Şarkısı",
  "Ceylan Boylu",
  "Fidan Dalı",
  "Hızır Aleyhisselam",
  "İpek Böceği",
  "Karanfil Dalı",
  "Mavi Gökyüzü",
  "Nergis Çiçeği",
  "Oya İşlemesi",
  "Papatya Tarlası",
  "Reyhan Dalı",
  "Sümbül Bahçesi",
  "Tül Perde",
  "Usta Eller",
  "Vişne Çiçeği",
  "Yasemin Dalı",
  "Zambak Bahçesi",
  "Altın Bilezik",
  "Boncuk Mavi",
  "Çiğdem Tarlası",
  "Dut Ağacı",
  "Elmas Yüzük",
  "Fındık Kurdu",
  "Gece Kuşu",
  "Havva Ana",
  "İpek Yolu",
  "Jale Tanesi",
  "Kelebek Kanatları",
  "Lale Güzeli",
  "Menekşe Dalı",
  "Nur Yüzlü",
  "Orkide Çiçeği",
  "Pembe Gül",
  "Rüya Gibi",
  "Sıcak Yürek",
  "Tatlı Rüzgar",
  "Uysal Kedi",
  "Vefa Örneği",
  "Yıldız Tozu",
  "Zeytin Dalı",
  "Altın Kalpli",
];

const HORSE_COLORS = [
  "#1E90FF", // Dodger Blue
  "#32CD32", // Lime Green
  "#FFD700", // Gold
  "#FF4500", // Orange Red
  "#6A5ACD", // Slate Blue
  "#00CED1", // Dark Turquoise
  "#FF69B4", // Hot Pink
  "#4682B4", // Steel Blue
  "#9ACD32", // Yellow Green
  "#20B2AA", // Light Sea Green
  "#9932CC", // Dark Orchid
  "#FF6347", // Tomato
  "#00FF7F", // Spring Green
  "#4169E1", // Royal Blue
  "#ADFF2F", // Green Yellow
  "#FF00FF", // Magenta
  "#48D1CC", // Medium Turquoise
  "#C71585", // Medium Violet Red
  "#7B68EE", // Medium Slate Blue
  "#98FB98", // Pale Green
];

function generateRandomHorseName() {
  return TURKISH_HORSE_NAMES[
    Math.floor(Math.random() * TURKISH_HORSE_NAMES.length)
  ];
}

function generateRandomHorseColor() {
  return HORSE_COLORS[Math.floor(Math.random() * HORSE_COLORS.length)];
}

function generateRandomCondition() {
  return Math.floor(Math.random() * 55) + 40;
}

export function generateRandomHorse(id) {
  return {
    id,
    name: generateRandomHorseName(),
    condition: generateRandomCondition(),
    color: generateRandomHorseColor(),
  };
}

export function generateHorseList(count = 20) {
  const horses = [];
  const usedNames = new Set();

  for (let i = 1; i <= count; i++) {
    let horse = generateRandomHorse(i);
    while (usedNames.has(horse.name)) {
      horse = generateRandomHorse(i);
    }
    usedNames.add(horse.name);
    horses.push(horse);
  }

  return horses;
}
