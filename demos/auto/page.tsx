import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/oswald/wght.css";
import { ArrowDown, ArrowUpRight, Camera, Check, Copy, Plus, Receipt, ShieldCheck } from "@phosphor-icons/react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { classes, estimate, price, services, type CarClass } from "./catalog";
import { CONFIG } from "../../config";
import { Booking } from "./Booking";
import "./style.css";

const steps = [
  ["Осмотр", "15 минут", "Вместе отметим повреждения и согласуем состав работ, цену и время выдачи."],
  ["Работа в боксе", "По расчёту", "Подготовим автомобиль, выполним выбранные работы и покажем этапы на фото."],
  ["Выдача", "15 минут", "Осмотрим результат под студийным светом и объясним, как ухаживать за покрытием."],
];

const questions = [
  ["Когда станет известна точная цена?", "На осмотре мастер проверит состояние лака и салона. До начала работ вы получите смету и сможете убрать лишние позиции."],
  ["Можно ли выбрать несколько услуг?", "Да. Калькулятор складывает стоимость и часы по каждой позиции. Если этапы можно совместить, мастер уточнит срок на осмотре."],
  ["Нужно ли мыть автомобиль перед визитом?", "Нет. Подготовку поверхности перед полировкой, оклейкой и нанесением керамики берём на себя. Комплексную мойку выбирайте, если нужна и уборка салона."],
  ["Как действует гарантия?", "Перед началом работ мастер укажет в заказ-наряде, что покрывает гарантия по каждой услуге, на какой срок и как обратиться за проверкой."],
  ["Выбор времени бронирует бокс?", "Нет. Мастер должен подтвердить время осмотра. На этой демостранице заявка остаётся только на экране."],
];

function CopyQuote({ text }: { text: string }) {
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <>
      <button type="button" className="outline copy" onClick={copy}>
        {status === "copied" ? <><Check /> Расчёт скопирован</> : <><Copy /> Скопировать расчёт</>}
      </button>
      {status === "manual" && (
        <label className="manual">
          <small>Браузер не разрешил копирование. Выделите текст и скопируйте вручную.</small>
          <textarea readOnly rows={6} value={text} onFocus={event => event.currentTarget.select()} />
        </label>
      )}
    </>
  );
}

function App() {
  const [car, setCar] = useState<CarClass>("Седан");
  const [selected, setSelected] = useState([0]);
  const column = classes.indexOf(car);
  const quote = estimate(car, selected);
  const duration = quote.hours ? "от " + quote.hours + " ч" : "По расчёту";
  const copyText = [
    "Контур · Предварительный расчёт",
    "Авто: " + quote.car,
    "Услуги: " + quote.items.map(item => item.title).join(", "),
    "Время работы: " + duration,
    "Ориентировочная цена: " + price(quote.amount),
    "Точную стоимость и срок мастер подтвердит после осмотра.",
  ].join("\n");

  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" href="#top">
            <svg aria-hidden="true" viewBox="0 0 56 32" width="48" height="32" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M1 27 19 5h24L25 27H1ZM13 27 31 5m5 22L54 5"/>
            </svg>Контур
          </a>
          <nav aria-label="На странице">
            <a href="#services">Услуги и цены</a><a href="#process">Как работаем</a><a href="#faq">Вопросы</a>
          </nav>
          <a className="outline" href="#booking">Записаться <ArrowUpRight /></a>
        </div>
      </header>
      <main>
        <div className="hero">
          <div className="intro">
            <p className="label">Детейлинг-ателье · Москва</p>
            <h1>Детейлинг<br />кузова и салона</h1>
            <p>Восстановим блеск лака, защитим кузов от сколов и очистим салон. Согласуем смету до начала работ.</p>
            <a className="primary" href="#services">Рассчитать стоимость <ArrowDown /></a>
          </div>
          <img src={import.meta.env.BASE_URL + "atelier.webp"} alt="Отражения студийного света на полированном графитовом кузове" fetchPriority="high" />
        </div>
        <section className="wrap" id="services">
          <h2>Услуги и цены</h2>
          <div className="columns">
            <div>
              <fieldset className="classes">
                <legend>Класс автомобиля</legend>
                {classes.map(value => (
                  <label key={value}>
                    <input type="radio" name="class" checked={value === car} onChange={() => setCar(value)} />
                    {value}
                  </label>
                ))}
              </fieldset>
              {services.map((item, i) => (
                <label key={item.title} className="service">
                  <input type="checkbox" checked={selected.includes(i)}
                    onChange={e => setSelected(e.target.checked ? [...selected, i] : selected.filter(n => n !== i))} />
                  <span className="tick"><Check weight="bold" /></span>
                  <span><b>{item.title}</b><small>{item.detail}</small></span>
                  <span className="cost">{price(item.prices[column])}<small>{item.hours[column]} ч</small></span>
                </label>
              ))}
            </div>
            <aside aria-live="polite" aria-atomic="true">
              <h3>Ваш расчёт</h3>
              <p>{car} · Услуг выбрано: {quote.items.length}</p>
              <strong className="total">{quote.amount ? price(quote.amount) : "0 ₽"}</strong>
              <div className="line">Работа в боксе <b>{quote.hours ? duration : "—"}</b></div>
              <small>{quote.amount ? "Цена и время ориентировочные. Мастер уточнит их после осмотра." : "Выберите хотя бы одну услугу для записи."}</small>
              {quote.amount > 0 && <a className="primary" href="#booking">Выбрать время <ArrowDown /></a>}
              {quote.amount > 0 && <CopyQuote key={copyText} text={copyText} />}
            </aside>
          </div>
        </section>
        <section className="wrap" id="process">
          <h2>Как проходит работа</h2>
          <div className="three">
            {steps.map(([title, time, body], i) => (
              <article key={title}>
                <span className="phase">0{i + 1} / {i === 1 ? duration : time}</span>
                <h3>{title}</h3><p>{body}</p>
              </article>
            ))}
          </div>
          <div className="three benefits">
            <article><ShieldCheck /><h3>Гарантия</h3><p>Фиксируем условия по каждой работе в заказ-наряде.</p></article>
            <article><Camera /><h3>Фотоотчёт в Telegram</h3><p>Покажем состояние машины до, во время и после работ.</p></article>
            <article><Receipt /><h3>Без скрытых доплат</h3><p>Любое изменение сметы сначала согласуем с вами.</p></article>
          </div>
        </section>
        <section id="booking" className="wrap">
          <h2>Запись на осмотр</h2>
          <Booking quote={quote} />
        </section>
        <section className="wrap columns" id="faq">
          <h2>Частые вопросы</h2>
          <div>{questions.map(([question, answer]) => (
            <details key={question} name="faq">
              <summary>{question}<Plus /></summary><p>{answer}</p>
            </details>
          ))}</div>
        </section>
      </main>
      <footer className="wrap">
        <div>
          <a href={import.meta.env.BASE_URL + "../../"}>Re Studio <ArrowUpRight /></a>
          <small>«Контур» — демо-витрина вымышленного ателье. Цены, сроки и условия приведены для примера. Заявки не отправляются и не сохраняются.</small>
        </div>
        <a className="primary studio" href={CONFIG.telegram}>
          Собрать такой же под ваш детейлинг за 48 ч <ArrowUpRight />
        </a>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
