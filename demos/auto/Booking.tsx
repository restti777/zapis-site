import { useState } from "react";
import { ArrowUpRight, CheckCircle } from "@phosphor-icons/react";
import { type estimate, price } from "./catalog";

function dates() {
  const format = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow", weekday: "short", day: "numeric", month: "long",
  });
  return Array.from({ length: 28 }, (_, i) => format.format(Date.now() + (i + 1) * 86400000));
}

export function Booking({ quote }: { quote: ReturnType<typeof estimate> }) {
  const [days] = useState(dates);
  const [preview, setPreview] = useState("");
  const empty = !quote.items.length;
  return (
    <div className="columns">
      <div className="selection">
        <h3>{quote.car}</h3>
        {quote.items.map(item => <p key={item.title}>{item.title}</p>)}
        {empty ? <p>Для записи выберите услугу.</p> : (
          <strong>{price(quote.amount)} · от {quote.hours} ч</strong>
        )}
        <a href="#services">{empty ? "Выбрать услуги" : "Изменить расчёт"} <ArrowUpRight /></a>
      </div>
      {preview ? (
        <div className="confirmation" role="status">
          <CheckCircle size={36} />
          <h3>Демо завершено</h3>
          <p>Вы выбрали осмотр на {preview} по Москве. Данные не отправлены, время не забронировано.</p>
          <button type="button" className="outline" onClick={() => setPreview("")}>Заполнить заново</button>
        </div>
      ) : (
        <form autoComplete="off" onSubmit={event => {
          event.preventDefault();
          if (empty) return;
          const fields = new FormData(event.currentTarget);
          setPreview(fields.get("date") + ", " + fields.get("time"));
          document.getElementById("booking")?.scrollIntoView();
        }}>
          <p>Демо без отправки данных. Укажите тестовое имя и телефон. В реальной студии время подтвердит мастер.</p>
          <label>Марка и модель автомобиля
            <input name="car" required maxLength={70} pattern=".*\S.*" placeholder="Например, тестовое купе" />
          </label>
          <label>Дата приезда
            <select name="date">{days.map(day => <option key={day}>{day}</option>)}</select>
          </label>
          <fieldset className="slots">
            <legend>Время осмотра по Москве</legend>
            {["10:00", "12:00", "14:00", "16:00", "17:00", "18:00"].map(time => (
              <label key={time}><input type="radio" name="time" value={time} required />{time}</label>
            ))}
          </fieldset>
          <div className="contact">
            <label>Имя
              <input name="name" required maxLength={50} pattern=".*\S.*" />
            </label>
            <label>Телефон
              <input type="tel" name="phone" required maxLength={24} pattern="(?=(?:\D*\d){10,15}\D*$)[+0-9 \(\)\-]{10,24}" title="Укажите номер из 10–15 цифр" />
            </label>
          </div>
          <button className="primary" disabled={empty}>Оставить заявку · демо <ArrowUpRight /></button>
        </form>
      )}
    </div>
  );
}
