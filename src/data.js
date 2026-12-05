export const categories = {
  kei: "Kei",
  compacto: "Compacto",
  híbrido: "Híbrido",
  minivan: "Minivan",
  SUV: "SUV",
};
export const statuses = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};
export const leadTypes = {
  whatsapp: "WhatsApp",
  simulacao: "Simulação",
  "pre-check": "Pré-análise",
  visita: "Visita",
  compra: "Compra de carro",
  "avise-me": "Avise-me",
};
export const leadStages = {
  novo: "Novo",
  conversando: "Conversando",
  visita: "Visita",
  vendido: "Vendido",
};
export const yen = (value) => "¥" + Math.round(value).toLocaleString("pt-BR");
export const km = (value) => value.toLocaleString("pt-BR") + " km";
export const carName = (car) => car.brand + " " + car.model;
export const era = (year) =>
  year >= 2020
    ? "Reiwa " + (year - 2018)
    : year === 2019
      ? "Heisei 31 / Reiwa 1"
      : year >= 1989
        ? "Heisei " + (year - 1988)
        : "Shōwa " + (year - 1925);
export const todayInJapan = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });

export function shakenDate(car) {
  if ("shakenExpiry" in car) return car.shakenExpiry;
  if (!car.createdAt || !Number.isFinite(car.shaken)) return "";
  const date = new Date(car.createdAt);
  if (!Number.isFinite(date.getTime())) return "";
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + car.shaken);
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.toISOString().slice(0, 10);
}

export function shakenDays(car, today = todayInJapan()) {
  const expiry = shakenDate(car);
  return expiry ? (Date.parse(expiry) - Date.parse(today)) / 86400000 : null;
}

export function shakenMonths(car) {
  const days = shakenDays(car);
  return days === null ? 0 : Math.max(0, Math.ceil(days / 30.4375));
}

export function shakenLabel(car) {
  const days = shakenDays(car);
  if (days === null) return "a confirmar";
  if (days < 0) return "vencido";
  if (days === 0) return "vence hoje";
  if (days < 31) return days + (days === 1 ? " dia" : " dias");
  return shaken(shakenMonths(car));
}

const shaken = (months) =>
  months === 0
    ? "vencido"
    : months === 24
      ? "2 anos"
      : months === 12
        ? "1 ano"
        : months + (months === 1 ? " mês" : " meses");
export const annualRate = (noVisa) => (noVisa ? 9.9 : 6.9);
export const payment = (total, down = 0, months = 120, noVisa = false) => {
  const rate = annualRate(noVisa) / 1200;
  return Math.round(
    (Math.max(0, total - down) * rate) / (1 - (1 + rate) ** -months),
  );
};
export const photo = (key) => "/carros/" + key + ".webp";
export const storageKey = "hamamatsu-motors-v1";
export const testimonials = [
  [
    "Mariana S.",
    "Hamamatsu · Honda N-BOX",
    5,
    "Eu precisava de um carro pra ir pro trabalho e queria saber quanto ia ficar por mês. Mandei a simulação pelo WhatsApp e pedi pra comparar 48 e 60 parcelas. Na hora de ver o N-BOX, eu já sabia qual prazo cabia no meu orçamento.",
    "Financiamento",
  ],
  [
    "Rafael C.",
    "Iwata · Visita para ver o Honda Fit",
    4,
    "Marquei pra sábado porque saio tarde da fábrica durante a semana. Eu queria ver o Fit de perto e confirmar quando o shaken vencia. O pessoal conferiu a data no documento comigo. Tive que esperar um pouco pra fazer o teste, mas deu pra tirar as dúvidas.",
    "Visita à loja",
  ],
  [
    "Juliana A.",
    "Kosai · Avaliação de usado",
    5,
    "Mandei o ano e a quilometragem do meu Wagon R antes de ir. Na loja me explicaram em português quanto ele valia e quanto ainda faltava pagar na troca. Levei os valores pra conversar com meu marido com calma.",
    "Troca de usado",
  ],
];

export const seed = () => {
  const createdAt = "2026-12-01T00:00:00.000Z";
  const cars = [
    [
      "tanto",
      "Daihatsu",
      "Tanto",
      2016,
      98000,
      128000,
      8,
      "kei",
      12000,
      "Porta traseira deslizante, ar-condicionado",
    ],
    [
      "nbox",
      "Honda",
      "N-BOX",
      2019,
      62000,
      358000,
      24,
      "kei",
      28000,
      "Portas deslizantes, câmera de ré",
    ],
    [
      "fit",
      "Honda",
      "Fit Hybrid",
      2018,
      85000,
      398000,
      12,
      "híbrido",
      18000,
      "Câmbio automático, ar-condicionado",
    ],
    [
      "prius",
      "Toyota",
      "Prius",
      2017,
      110000,
      698000,
      12,
      "híbrido",
      18000,
      "Câmera de ré, chave presencial",
    ],
    [
      "serena",
      "Nissan",
      "Serena",
      2019,
      78000,
      858000,
      24,
      "minivan",
      28000,
      "8 lugares, portas deslizantes",
    ],
    [
      "spacia",
      "Suzuki",
      "Spacia",
      2015,
      120000,
      98000,
      3,
      "kei",
      8000,
      "Portas deslizantes, ar-condicionado",
    ],
  ].map(
    ([
      id,
      brand,
      model,
      year,
      km,
      price,
      shaken,
      category,
      fees,
      features,
    ]) => ({
      id,
      brand,
      model,
      year,
      km,
      price,
      shaken,
      category,
      fees,
      features,
      warranty: "3 meses de garantia para motor e câmbio",
      condition: "Sem histórico de reparo estrutural informado",
      status: id === "spacia" ? "vendido" : "disponivel",
      photos: id === "spacia" ? [photo(id)] : [photo(id), photo(id + "-rear")],
      createdAt,
    }),
  );
  return {
    cars,
    leads: [
      {
        id: "ex-1",
        type: "simulacao",
        carId: "nbox",
        car: "Honda N-BOX",
        name: "Mariana Silva",
        phone: "090-0000-0001",
        details: "Entrada de ¥50.000 · 48 meses",
        status: "novo",
        createdAt,
      },
      {
        id: "ex-2",
        type: "visita",
        carId: "fit",
        car: "Honda Fit Hybrid",
        name: "Rafael Costa",
        phone: "080-0000-0002",
        details: "Sábado às 14h",
        status: "visita",
        createdAt,
      },
      {
        id: "ex-3",
        type: "avise-me",
        name: "Juliana Alves",
        phone: "070-0000-0003",
        details: "Kei até ¥300.000",
        status: "conversando",
        createdAt,
      },
    ],
    testimonials,
    stats: { views: {}, simulations: 0, whatsapp: 0 },
    tourSeen: false,
    shopStyle: "parallax",
  };
};
