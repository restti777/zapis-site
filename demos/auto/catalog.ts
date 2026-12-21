export const classes = ["Седан", "Кроссовер", "Внедорожник"] as const;
export type CarClass = (typeof classes)[number];

// Цены по классам и базовые сроки — ориентиры из https://dako.services/.
// Часы для конкретных классов служат примером расчёта, а не расписанием боксов.
export const services = [
  { title: "Полировка кузова", detail: "Подбор абразива и коррекция мелких царапин на лаке.",
    prices: [15000, 18000, 22000], hours: [12, 14, 16] },
  { title: "Химчистка салона", detail: "Очистка обивки, потолка и ковролина с сушкой.",
    prices: [12000, 15000, 18000], hours: [15, 17, 19] },
  { title: "Керамическое покрытие", detail: "Подготовка кузова, два слоя керамики и выдержка.",
    prices: [25000, 30000, 35000], hours: [24, 26, 28] },
  { title: "Оклейка зон риска плёнкой", detail: "Защита бампера, зеркал и передней части капота.",
    prices: [45000, 50000, 60000], hours: [48, 50, 52] },
  { title: "Комплексная мойка", detail: "Мойка кузова, дисков и стёкол, уборка салона.",
    prices: [2500, 3000, 3500], hours: [3, 4, 5] },
] as const;

export const price = (amount: number) => "от " + amount.toLocaleString("ru-RU") + " ₽";

export function estimate(car: CarClass, selected: number[]) {
  const column = classes.indexOf(car);
  const items = services.filter((_, i) => selected.includes(i));
  const amount = items.reduce((sum, item) => sum + item.prices[column], 0);
  const hours = items.reduce((sum, item) => sum + item.hours[column], 0);
  return { car, items, amount, hours };
}
