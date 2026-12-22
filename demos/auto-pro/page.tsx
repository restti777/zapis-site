import "@fontsource-variable/manrope/wght.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownRight, ArrowUpRight, ArrowsHorizontal, Camera, Check, Copy, Plus,
  Receipt, ShieldCheck, Stack, Drop, Shield,
} from "@phosphor-icons/react";
import { Booking } from "./Booking";
import bay from "./bay.webp";
import { classes, estimate, price, services, type CarClass } from "../auto/catalog";
import hero from "./copper.webp";

import after from "./after.webp";
import "./style.css";

const packages = [
  { title: "Зоны риска", ids: [3, 4], discount: 5, icon: Shield },
  { title: "Полная полировка + керамика", ids: [0, 2], discount: 10, icon: Drop },
  { title: "Максимум защита", ids: [0, 2, 3, 4], discount: 15, icon: Stack },
];

const stages = [
  ["15 минут", "Осмотр", "Под направленным светом находим дефекты лака. Фиксируем объём работ и цену в договоре."],
  ["По числу смен", "Работа в боксе", "Готовим поверхность и выполняем выбранные работы. Фотографии каждого этапа отправляем в Telegram."],
  ["15 минут", "Выдача", "Вместе проверяем покрытие под светом ламп. Вы получаете гарантию и памятку по уходу."],
];

const questions = [
  ["Что выбрать для защиты от сколов?", "Для бампера, зеркал и передней части капота подойдёт плёнка из пакета «Зоны риска». Керамика облегчает уход за кузовом, но от ударов камней не защищает."],
  ["Как считается скидка?", "Скидка действует при точном совпадении набора услуг с пакетом. При изменении состава смета пересчитывается автоматически. Цены и скидки на этой странице демонстрационные."],
  ["Может ли измениться цена?", "До осмотра расчёт предварительный. Мастер проверит состояние кузова и согласует итоговую смету с вами. Дополнительные работы возможны только с вашего согласия."],
  ["Какой срок гарантии?", "В демо-договоре — 12 месяцев на нанесение керамики и 24 месяца на монтаж плёнки. Если покрытие отслоилось из-за ошибки нанесения, устраняем дефект бесплатно. Сколы от камней и повреждения после ДТП не входят."],
  ["Нужна ли предоплата?", "Осмотр без предоплаты. Для оклейки после согласования сметы берём 20% стоимости плёнки в счёт заказа. Остаток — при выдаче. В демо оплаты нет."],
  ["Какие материалы и бренды используете?", "В примере — полиуретановая плёнка и двухслойное керамическое покрытие. Перед началом работ мастер показывает упаковку и фиксирует бренд, серию и партию материала в заказ-наряде. У вымышленного ателье нет подтверждённых поставщиков."],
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
        <div className="untreated" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <img src={after} alt="Имитация потускневшего лака до обработки" />
          <svg aria-hidden="true" width="100%" height="100%">
            <pattern id="marks" width="290" height="210" patternUnits="userSpaceOnUse">
              <path d="M12 95 Q67 17 157 12 M44 65 Q86 24 126 22 M115 184 Q140 125 218 88 M111 201 Q160 109 268 81 M55 146 Q118 104 135 49 M189 55 Q210 71 239 70" fill="none" stroke="white" strokeWidth=".6" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#marks)" />
          </svg>
        </div>
        <span>До</span><span>После</span>
        <div className="divider" style={{ left: split + "%" }}><i><ArrowsHorizontal /></i></div>
        <input aria-label="Сравнить покрытие до и после" type="range" min="0" max="100"
          value={split} onChange={event => setSplit(event.target.valueAsNumber)} />
      </div>
      <small>Демо-сравнение на одном снимке · Слева имитация матового лака, справа глянец</small>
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

function factor(value: number) {
  return (Number.isInteger(value * 100) ? "×" : "≈ ×") + value.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
}

function roundedTotal(amount: number, discount = 0) {
  const discounted = amount * (100 - discount) / 100;
  return Math.round(discounted / 1000) * 1000;
}

function shifts(hours: number) {
  const count = Math.ceil(hours / 10);
  return "≈ " + count + (count === 1 ? " смена" : count < 5 ? " смены" : " смен");
}

function duration(hours: number) {
  return shifts(hours) + " · " + hours + " ч";
}

function CaseStudy() {
  const example = packages[1];
  const base = estimate("Седан", example.ids);
  return <section className="story columns">
    <img src={bay} alt="Иллюстрация бокса с медным седаном под контрольным светом" loading="lazy" />
    <div>
      <em>Демо-кейс · Седан</em>
      <h2>{example.title}</h2>
      <p>Задача — убрать круговые следы моек и облегчить уход за кузовом. Проверяем толщину лака, подбираем пасту на тестовом участке и после полировки наносим два слоя керамики.</p>
      <h3>{price(roundedTotal(base.amount, example.discount))}</h3>
      <p>Коррекция — это полировка мелких царапин на лаке, а выдержка — время, за которое покрытие затвердевает.</p>
      <p>{duration(base.hours)} с выдержкой покрытия. Скидка пакета {example.discount}% учтена.</p>
      <p>В Telegram — три серии фото под одним светом. До работ, после полировки и перед выдачей. Гарантия на нанесение керамики — 12 месяцев.</p>
      <small>Иллюстрация бокса и пример расчёта. Реальный заказ здесь не показан.</small>
    </div>
  </section>;
}

function Calculator() {
  const [car, setCar] = useState<CarClass>("Седан");
  const [selected, setSelected] = useState(packages[1].ids);
  const column = classes.indexOf(car);
  const active = packages.find(p => p.ids.length === selected.length && p.ids.every(id => selected.includes(id)));
  const base = estimate(car, selected);
  // В Pro оклеиваем только передние зоны риска, без полной оклейки кузова.
  const film = services[3];
  const hours = base.hours - (base.items.includes(film) ? film.hours[column] - [16, 18, 20][column] : 0);
  const quote = { ...base, hours, amount: roundedTotal(base.amount, active?.discount) };
  const title = active?.title ?? "Свой набор";
  const benefit = active ? `Скидка ${active.discount}%` : "Без скидки";
  const text = [
    "Контур Pro · Ориентировочная смета",
    `Авто: ${car}`, `Пакет: ${title}`,
    ...quote.items.map(s => "• " + s.title + " — " + price(s.prices[column])),
    benefit, `Срок: ${duration(quote.hours)}`, "Итого: " + price(quote.amount),
    "Итог округлён до тысячи рублей. Смету согласуем после осмотра.",
  ].join("\n");

  return <>
    <section id="services">
      <div className="heading">
        <h2>Рассчитать стоимость</h2>
        {!!selected.length && <a className="outline" href="#booking">К записи <ArrowDownRight /></a>}
      </div>
      <div className="classes">{classes.map(c =>
        <button key={c} aria-pressed={car === c} onClick={() => setCar(c)}>{c}</button>
      )}</div>
      <p className="rates">К седану · {classes.map((c, i) => {
        const rates = services.map(s => s.prices[i] / s.prices[0]);
        return c + " " + factor(Math.min(...rates)) + (i ? "–" + factor(Math.max(...rates)) : "");
      }).join(" · ")}. Коэффициенты зависят от услуги и округлены для сравнения. В смете уже учтён класс авто.</p>
      <div className="packs">{packages.map(({ title, ids, discount, icon: Icon }) =>
        <button key={title} aria-pressed={title === active?.title} onClick={() => setSelected(ids)}>
          <Icon /><b>{title}<small>{price(roundedTotal(estimate(car, ids).amount, discount))} с учётом скидки</small></b><em>−{discount}%</em>
        </button>
      )}</div>
      <div className="columns">
        <div>
          <a className="subtotal" href="#estimate">
            {selected.length ? price(quote.amount) + " · " + shifts(quote.hours) : "Нет услуг"}
            <span>К смете ↓</span>
          </a>
          <h3>Состав пакета</h3>
          <p>Измените набор услуг или выберите готовый пакет со скидкой.</p>
          {services.map((s, i) => <label className="service" key={s.title}>
            <input type="checkbox" checked={selected.includes(i)}
              onChange={e => setSelected(e.target.checked ? [...selected, i] : selected.filter(id => id !== i))} />
            <b>{s.title}</b><span>{price(s.prices[column])}</span>
            <small>{s.detail} {factor(s.prices[column] / s.prices[0])} к седану.</small>
          </label>)}
        </div>
        <aside id="estimate">
          <div aria-live="polite">
            <small>Ориентировочная смета · {car}</small>
            <h3>{title}</h3>
            {selected.length ? <>
              {active && <p>До скидки {price(base.amount)}</p>}
              <p>{benefit}</p>
              <strong>{price(quote.amount)}</strong>
              <p>{duration(quote.hours)}</p>
            </> : <p>Выберите хотя бы одну услугу</p>}
          </div>
          {!!selected.length && <>
            <a className="primary" href="#booking">Запросить осмотр <ArrowDownRight /></a>
            <CopyEstimate key={text} text={text} />
          </>}
          <small>Итог округлён до тысячи рублей. Одна смена — до 10 ч в боксе. Складываем часы работ и выдержки, округляем вверх до целых смен. Цену и дату выдачи уточнит мастер.</small>
        </aside>
      </div>
    </section>
    <section id="booking">
      <h2>Запись на осмотр</h2>
      {selected.length > 0 && <p>{title} · {benefit}</p>}
      <Booking key={text} quote={quote} text={text} />
    </section>
  </>;
}

function App() {
  useLayoutEffect(() => {
    const hash = location.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    target.scrollIntoView({ behavior: "instant" });
    const initialY = window.scrollY;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled && location.hash === hash && window.scrollY === initialY) target.scrollIntoView({ behavior: "instant" });
    });
    return () => { cancelled = true; };
  }, []);

  const message = encodeURIComponent("Здравствуйте! Хочу согласовать время осмотра автомобиля.");
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add("reveal");
        observer.unobserve(entry.target);
      }
    });
    main.current?.querySelectorAll("section:not(:target) h2").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return <>
    <header>
      <a className="logo" href="#top"><i />КОНТУР <sup>PRO</sup></a>
      <nav><a href="#effect">До и после</a><a href="#services">Пакеты</a><a href="#process">Этапы</a><a href="#contacts">Контакты</a><a href="#faq">Вопросы</a></nav>
      <a className="outline" href="#booking">Записаться <ArrowUpRight /></a>
    </header>
    <main ref={main}>
      <div className="hero">
        <img src={hero} fetchPriority="high" alt="Бронзовое спортивное купе с зеркальным блеском кузова, вид сзади в три четверти" />
        <div className="intro">
          <div className="demo">Демо-витрина · Данные вымышлены</div>
          <div className="eyebrow">Москва · район Сокол</div>
          <h1>Детейлинг<br />и защита<span>от 36 000 ₽ · около 4 смен</span></h1>
          <p>Полировка и керамика для седана.</p>
          <div className="actions">
            <a className="primary" href="#services">Рассчитать за 30 секунд <ArrowDownRight /></a>
            <a href="#effect"><ArrowsHorizontal /> До и после</a>
          </div>
        </div>
      </div>
      <div className="trust">
        <div><Camera />Фотоотчёт в Telegram</div>
        <div><Receipt />Согласуем смету после осмотра</div>
        <div><ShieldCheck />Договор и гарантия</div>
      </div>
      <Comparison />
      <CaseStudy />
      <Calculator />
      <section id="process">
        <h2>Как проходит работа</h2>
        <div className="stages">{stages.map(([time, name, detail], i) =>
          <div key={name}><em>0{i + 1} / {time}</em><h3>{name}</h3><p>{detail}</p></div>
        )}</div>
      </section>
      <section id="contacts">
        <h2>Контакты ателье</h2>
        <p>Демо · Адрес и номер вымышлены. В мессенджере выберите получателя сообщения.</p>
        <div className="stages">
          <div><h3>Москва, Сокол</h3>Проезд Мастеров, 0 · бокс 04</div>
          <div><h3><a href="tel:+70000000000">+7 (000) 000-00-00</a></h3>Ежедневно с 10:00 до 20:00, кроме 31 декабря и 1 января</div>
          <div className="messengers">
            <a href={`https://t.me/share/url?url=${encodeURIComponent(location.href.split("#")[0])}&text=${message}`}>Telegram <ArrowUpRight /></a>
            <a href={`https://wa.me/?text=${message}`}>WhatsApp <ArrowUpRight /></a>
          </div>
        </div>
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
      <div>
        <p>Запустим сайт и Telegram-бота записи за 48 часов после получения материалов и предоплаты 50%. От вас нужны список услуг с ценами, фото и контакты.</p>
        <a className="primary" href={import.meta.env.BASE_URL + "../../offer/"}>Заказать такой же сайт под ваш бизнес за 48 ч <ArrowUpRight /></a>
      </div>
    </footer>
  </>;
}

createRoot(document.getElementById("root")!).render(<App />);
