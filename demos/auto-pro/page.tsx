import "@fontsource-variable/manrope/wght.css";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownRight, ArrowUpRight, ArrowsHorizontal, Camera, Check, Copy, Plus,
  Receipt, ShieldCheck, Columns, Stack, Drop, Shield,
} from "@phosphor-icons/react";
import { Booking } from "../auto/Booking";
import { classes, estimate, price, services, type CarClass } from "../auto/catalog";
import hero from "./copper.webp";
import before from "./before.webp";
import after from "./after.webp";
import "./style.css";

const packages = [
  { title: "Зоны риска", ids: [3, 4], discount: 5, icon: Shield },
  { title: "Полная полировка + керамика", ids: [0, 2], discount: 10, icon: Drop },
  { title: "Максимум защита", ids: [0, 2, 3, 4], discount: 15, icon: Stack },
];

const stages = [
  ["15 минут", "Осмотр", "Под направленным светом находим дефекты лака. Фиксируем объём работ и цену в договоре."],
  ["По смете", "Работа в боксе", "Готовим поверхность и выполняем выбранные работы. Фотографии каждого этапа отправляем в Telegram."],
  ["15 минут", "Выдача", "Вместе проверяем покрытие под светом ламп. Вы получаете гарантию и памятку по уходу."],
];

const questions = [
  ["Что выбрать для защиты от сколов?", "Для бампера, зеркал и передней части капота подойдёт плёнка из пакета «Зоны риска». Керамика облегчает уход за кузовом, но от ударов камней не защищает."],
  ["Как считается скидка?", "Скидка действует при точном совпадении набора услуг с пакетом. При изменении состава смета пересчитывается автоматически. Цены и скидки на этой странице демонстрационные."],
  ["Может ли измениться цена?", "До осмотра расчёт предварительный. Мастер проверит состояние кузова и согласует итоговую смету с вами. Дополнительные работы возможны только с вашего согласия."],
  ["Что входит в гарантию?", "В договоре указываем срок и условия для каждого покрытия. При обращении мастер осмотрит автомобиль и устранит гарантийные дефекты за счёт ателье."],
];

function Comparison() {
  const [split, setSplit] = useState(48);
  return (
    <section id="effect">
      <div className="heading">
        <h2>До и после</h2>
        <p>Полировка кузова и керамика</p>
      </div>
      <div className="comparison">
        <img src={after} alt="Зеркальный блеск покрытия после полировки и керамики" />
        <img src={before} alt="Потускневший лак с мелкими царапинами" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
        <span>До</span><span>После</span>
        <div className="divider" style={{ left: split + "%" }}><i><ArrowsHorizontal /></i></div>
        <input aria-label="Сравнить покрытие до и после" type="range" min="0" max="100"
          value={split} onChange={event => setSplit(event.target.valueAsNumber)} />
      </div>
      <small>Демо-сравнение эффекта · Передвиньте разделитель</small>
    </section>
  );
}

function CopyEstimate({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => {
    if (state !== "copied") return;
    const timer = window.setTimeout(() => setState("idle"), 2200);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("manual");
    }
  }

  return <>
    <button className="outline copy" onClick={copy}><Copy /> Скопировать смету для WhatsApp/Telegram</button>
    <div role="status">{state === "copied" && <span className="toast"><Check /> Скопировано</span>}</div>
    {state === "manual" && <label>Скопируйте текст вручную
      <textarea readOnly value={text} rows={8} onFocus={e => e.currentTarget.select()} />
    </label>}
  </>;
}

function Calculator() {
  const [car, setCar] = useState<CarClass>("Седан");
  const [selected, setSelected] = useState(packages[1].ids);
  const column = classes.indexOf(car);
  const active = packages.find(p => p.ids.length === selected.length && p.ids.every(id => selected.includes(id)));
  const base = estimate(car, selected);
  const saving = Math.round(base.amount * (active?.discount ?? 0) / 100);
  const quote = { ...base, amount: base.amount - saving };
  const title = active?.title ?? "Свой набор";
  const benefit = saving ? `Скидка ${active?.discount}% · ${saving.toLocaleString("ru-RU")} ₽` : "Без скидки";
  const text = [
    "Контур Pro · Предварительная смета",
    `Авто: ${car}`, `Пакет: ${title}`,
    ...quote.items.map(s => "• " + s.title + " — " + price(s.prices[column])),
    benefit, `Срок: от ${quote.hours} ч`, "Итого: " + price(quote.amount),
    "Точную стоимость и срок согласуем на осмотре.",
  ].join("\n");

  return <>
    <section id="services">
      <h2>Рассчитать стоимость</h2>
      <div className="classes">{classes.map(c =>
        <button key={c} aria-pressed={car === c} onClick={() => setCar(c)}>{c}</button>
      )}</div>
      <div className="packs">{packages.map(({ title, ids, discount, icon: Icon }) =>
        <button key={title} aria-pressed={title === active?.title} onClick={() => setSelected(ids)}>
          <Icon /><b>{title}</b><em>−{discount}%</em>
        </button>
      )}</div>
      <div className="columns">
        <div>
          <a className="subtotal" href="#estimate">
            {selected.length ? price(quote.amount) + " · от " + quote.hours + " ч" : "Нет услуг"}
            <span>К смете ↓</span>
          </a>
          <h3>Состав пакета</h3>
          <p>Измените набор услуг или выберите готовый пакет со скидкой.</p>
          {services.map((s, i) => <label className="service" key={s.title}>
            <input type="checkbox" checked={selected.includes(i)}
              onChange={e => setSelected(e.target.checked ? [...selected, i] : selected.filter(id => id !== i))} />
            <b>{s.title}</b><span>{price(s.prices[column])}</span>
            <small>{s.detail}</small>
          </label>)}
        </div>
        <aside id="estimate">
          <div aria-live="polite">
            <small>Смета · {car}</small>
            <h3>{title}</h3>
            {selected.length ? <>
              <p>{benefit}</p>
              <strong>{price(quote.amount)}</strong>
              <p>Время работы · от {quote.hours} ч</p>
            </> : <p>Выберите хотя бы одну услугу</p>}
          </div>
          {!!selected.length && <>
            <a className="primary" href="#booking">Выбрать время <ArrowDownRight /></a>
            <CopyEstimate key={text} text={text} />
          </>}
          <small>Демо-расчёт. Итоговую цену и срок согласуем после осмотра.</small>
        </aside>
      </div>
    </section>
    <section id="booking">
      <h2>Запись на осмотр</h2>
      <p>{title} · {benefit}</p>
      <Booking quote={quote} />
    </section>
  </>;
}

function App() {
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add("reveal");
        observer.unobserve(entry.target);
      }
    });
    main.current?.querySelectorAll("h2").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return <>
    <header>
      <a className="logo" href="#top"><i />КОНТУР <sup>PRO</sup></a>
      <nav><a href="#effect">До и после</a><a href="#services">Пакеты</a><a href="#process">Этапы</a><a href="#faq">Вопросы</a></nav>
      <a className="outline" href="#booking">Записаться <ArrowUpRight /></a>
    </header>
    <main ref={main}>
      <div className="hero">
        <img src={hero} fetchPriority="high" alt="Бронзовое спортивное купе с зеркальным блеском кузова, вид сзади в три четверти" />
        <div className="intro">
          <div className="eyebrow">Детейлинг-ателье · Москва</div>
          <h1>Детейлинг<br />и защита</h1>
          <p>Полировка, керамика и оклейка плёнкой.<br />Подберите уход для вашего автомобиля.</p>
          <div className="actions">
            <a className="primary" href="#services">Рассчитать стоимость <ArrowDownRight /></a>
            <a href="#effect"><Columns /> До и после</a>
          </div>
        </div>
      </div>
      <div className="trust">
        <div><Camera />Фотоотчёт в Telegram</div>
        <div><Receipt />Без скрытых доплат</div>
        <div><ShieldCheck />Договор и гарантия</div>
      </div>
      <Comparison />
      <Calculator />
      <section id="process">
        <h2>Как проходит работа</h2>
        <div className="stages">{stages.map(([time, name, detail], i) =>
          <div key={name}><em>0{i + 1} / {time}</em><h3>{name}</h3><p>{detail}</p></div>
        )}</div>
      </section>
      <section id="faq">
        <h2>Вопросы и ответы</h2>
        {questions.map(([q, a]) => <details key={q}>
          <summary>{q}<Plus /></summary><p>{a}</p>
        </details>)}
      </section>
    </main>
    <footer>
      <p>«Контур Pro» — демо-витрина вымышленного ателье. Цены, скидки и условия приведены для примера. Заявки не отправляются и не сохраняются.</p>
      <a className="primary" href={import.meta.env.BASE_URL + "../../offer/"}>Заказать такой же сайт под ваш бизнес за 48 ч <ArrowUpRight /></a>
    </footer>
  </>;
}

createRoot(document.getElementById("root")!).render(<App />);
