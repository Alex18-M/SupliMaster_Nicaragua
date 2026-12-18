const P = [
  [
    "AUT-001",
    "Auto",
    "Lisen",
    "Soporte magnético con succión para auto · Negro",
    "A608",
    500,
  ],
  [
    "AUT-002",
    "Auto",
    "Lisen",
    "Cargador inalámbrico magnético 25W Qi2.2 con ventilador · Negro",
    "W116",
    1500,
  ],
  [
    "AUT-003",
    "Auto",
    "Lisen",
    "Cargador de auto con cables retráctiles 4 en 1 · Negro",
    "B104",
    650,
  ],
  [
    "AUT-004",
    "Auto",
    "Phoenicia",
    "Soporte magnético para teléfono",
    "PN-S01",
    350,
    "s",
  ],
  [
    "AUT-005",
    "Auto",
    "Phoenicia",
    "Soporte magnético para teléfono",
    "PN-S02",
    290,
    "s",
  ],
  [
    "CRG-001",
    "Cargadores",
    "Lisen",
    "Estación de carga inalámbrica 3 en 1 Qi2.2 25W · Negro",
    "W121",
    2300,
  ],
  [
    "CRG-002",
    "Cargadores",
    "Genérico",
    "Desconectador de carga inteligente USB-C 140W con apagado automático · Plata",
    "X01",
    450,
  ],
  [
    "CRG-003",
    "Cargadores",
    "Phoenicia",
    "Cargador de pared 65W 2×USB-C + USB-A",
    "PNC-A20",
    850,
    "s",
  ],
  [
    "PWB-001",
    "Power banks",
    "Lisen",
    "Power bank magnética ultradelgada 5000mAh Qi2 · Plata",
    "P601",
    1200,
  ],
  [
    "PWB-002",
    "Power banks",
    "Lisen",
    "Power bank magnética ultradelgada 5000mAh Qi2 · Blanco",
    "P601",
    1200,
  ],
  [
    "PWB-003",
    "Power banks",
    "Lisen",
    "Power bank magnética ultradelgada 10000mAh Qi2 · Plata",
    "P601 Pro",
    2200,
  ],
  [
    "PWB-004",
    "Power banks",
    "Lisen",
    "Power bank inalámbrica Qi2.2 25W 10000mAh · Blanco",
    "P604",
    2500,
  ],
  [
    "PWB-005",
    "Power banks",
    "Lisen",
    "Power bank inalámbrica Qi2.2 25W 10000mAh · Negro",
    "P604",
    2500,
  ],
  [
    "PWB-006",
    "Power banks",
    "Lisen",
    "Power bank CardMag 10000mAh con cables integrados 3 en 1 · Gris",
    "P302+",
    1500,
  ],
  [
    "PWB-007",
    "Power banks",
    "Phoenicia",
    "Power bank 20000mAh 22.5W con cables",
    "PNC-P02",
    1100,
    "s",
  ],
  [
    "CAB-001",
    "Cables",
    "Lisen",
    "Cable 4 en 1 240W USB-A/C a C/Lightning, 1 m · Gris",
    "L110",
    380,
  ],
  [
    "CAB-002",
    "Cables",
    "Lisen",
    "Cable 4 en 1 240W USB-A/C a C/Lightning, 2 m · Gris",
    "L110",
    450,
  ],
  [
    "CAB-003",
    "Cables",
    "Lisen",
    "Cable 4 en 1 240W USB-A/C a C/Lightning, 3 m · Gris",
    "L110",
    550,
  ],
  [
    "CAB-004",
    "Cables",
    "Lisen",
    "Cable espiral USB-A a USB-C 1.5 m para auto · Gris",
    "L114",
    350,
  ],
  [
    "CAB-005",
    "Cables",
    "Lisen",
    "Cable USB-C a USB-C trenzado 60W, 1 m · Negro",
    "60W",
    220,
  ],
  [
    "CAB-006",
    "Cables",
    "Lisen",
    "Cable USB-C a USB-C trenzado 60W, 2 m · Negro",
    "60W",
    250,
  ],
  [
    "CAB-007",
    "Cables",
    "Lisen",
    "Cable USB-C a USB-C trenzado 60W, 3 m · Negro",
    "60W",
    300,
  ],
  [
    "CAB-008",
    "Cables",
    "Phoenicia",
    "Cable USB-A a USB-C 3A trenzado",
    "PNC-C07",
    160,
    "s",
  ],
  [
    "CAB-009",
    "Cables",
    "Phoenicia",
    "Cable USB-A a USB-C carga rápida 65W",
    "PNC-C09",
    180,
    "s",
  ],
  ["CAB-010", "Cables", "Phoenicia", "Cable 4 en 1 66W", "PNC-C10", 230, "s"],
  [
    "WEA-001",
    "Wearables",
    "Vitro",
    "Pulsera inteligente sin pantalla con ECG · Negro",
    "Vitro",
    3000,
  ],
  [
    "WEA-002",
    "Wearables",
    "Vitro",
    "Pulsera inteligente sin pantalla con ECG · Plata",
    "Vitro",
    3000,
  ],
  [
    "WEA-003",
    "Wearables",
    "Vitro",
    "Pulsera inteligente sin pantalla con ECG · Dorado",
    "Vitro",
    3000,
    "l",
  ],
  [
    "MOT-001",
    "Moto",
    "Genérico",
    "Auricular intercomunicador Bluetooth para moto · Negro",
    "Y20 Max",
    800,
    "s",
  ],
  [
    "AUD-001",
    "Audio",
    "Phoenicia",
    "Parlante Bluetooth magnético con soporte para teléfono",
    "MagBOOM",
    600,
    "s",
  ],
  [
    "AUD-002",
    "Audio",
    "Phoenicia",
    "Audífonos inalámbricos TWS gamer",
    "PNC-T01",
    750,
    "s",
  ],
];
const money = (n) => "C$" + n.toLocaleString("en-US");
/*
  CATEGORÍAS Y SUBCATEGORÍAS
  - Categoría: grupo grande que aparece como panel en el catálogo.
  - Subcategoría: el "tipo" del producto (2.º campo de cada fila de P). Los filtros de cada
    panel se generan solos con los tipos que tenga esa categoría.
  Para agregar una categoría: añade un objeto aquí y usa sus "tipos" en los productos.
  Para agregar una subcategoría: usa un tipo nuevo en el 2.º campo de un producto
  (y, si quieres otro nombre en pantalla, ponlo en ETIQUETA_TIPO).
  Si un producto debe ir en otra categoría que la de su tipo, agrega su SKU en "skus".
*/
const CATEGORIAS = [
  {
    nombre: "Cargadores y power banks",
    descripcion:
      "Power banks magnéticos, estación 3 en 1, cargadores de pared, cables 4 en 1, trenzados y rápidos, parlante y audífonos.",
    tipos: ["Power banks", "Cargadores", "Cables", "Audio"],
    colores: ["#0b3a8c", "#e8f0ff"], // [fondo, texto]
  },
  {
    nombre: "Accesorios para vehículos",
    descripcion:
      "Soportes magnéticos, cargadores y cable espiral para el carro, e intercomunicador para moto.",
    tipos: ["Auto", "Moto"],
    skus: ["CAB-004"],
    colores: ["#0f4d3a", "#d9f5e6"],
  },
  {
    nombre: "Salud",
    descripcion:
      "Pulsera inteligente Vitro con ECG, sin pantalla, en negro, plata y dorado.",
    tipos: ["Wearables"],
    colores: ["#efe6d0", "#16171b"],
  },
];
/* Nombre en pantalla de cada tipo (si no aparece aquí se muestra tal cual) */
const ETIQUETA_TIPO = { Auto: "Para el auto", Wearables: "Pulseras" };

const CGN = CATEGORIAS.map((c) => c.nombre);
const CG = (p) =>
  (
    CATEGORIAS.find((c) => (c.skus || []).includes(p[0])) ||
    CATEGORIAS.find((c) => c.tipos.includes(p[1])) ||
    CATEGORIAS[0]
  ).nombre;
const G = (p) => CGN.indexOf(CG(p));
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
