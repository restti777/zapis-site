import { useState } from "react";
import { ArrowDownRight, PaperPlaneTilt } from "@phosphor-icons/react";
import type { estimate } from "../auto/catalog";

type Props = { quote: ReturnType<typeof estimate>; text: string };

function maskPhone(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^[78]/, "").slice(0, 10);
  if (!digits) return /^[+78]$|^\+7$/.test(value) ? value : "";
  return "+7 (" + digits.slice(0, 3)
    + (digits.length > 3 ? ") " + digits.slice(3, 6) : "")
    + (digits.length > 6 ? "-" + digits.slice(6, 8) : "")
    + (digits.length > 8 ? "-" + digits.slice(8) : "");
}

export function Booking({ quote, text }: Props) {
  const [request, setRequest] = useState("");
  const [status, setStatus] = useState("Новая");
  if (!quote.items.length) return <a className="primary" href="#services">Выбрать услуги для записи</a>;
  return <div className="columns">
    <div className="selection">
      <small>Демо · Telegram владельца ателье</small>
      <h3>{request ? "Заявка · " + status : "Что увидит мастер"}</h3>
      <p className="message">{request || text}</p>
      {!request && <p>После заполнения формы здесь появятся контакт, модель и время звонка. Мастер увидит состав работ и сможет ответить одной кнопкой.</p>}
      {request && <div role="status">
        {status === "Новая" ? <>
          <button onClick={() => setStatus("Осмотр согласован")}>Подтвердить</button>
          <button onClick={() => setStatus("Отменена")}>Отменить</button>
        </> : <p>{status} · Только демонстрация</p>}
        <button onClick={() => setRequest("")}>К форме</button>
      </div>}
      <a href="#services">Изменить смету <ArrowDownRight /></a>
    </div>
    {request ? <div className="confirmation" role="status">
      <h3>Предпросмотр готов</h3>
      <p>Попробуйте ответить от лица мастера. Ничего не отправлено, автомобиль не записан.</p>
    </div> : <form autoComplete="off" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      setStatus("Новая");
      setRequest([fields.get("name") + " · " + fields.get("phone"), fields.get("model"),
        "Связаться: " + fields.get("period") + " МСК", "", text].join("\n"));
      document.getElementById("booking")?.scrollIntoView();
    }}>
      <p>Используйте тестовые данные. Выберите время звонка. Мастер согласует осмотр и проверит доступность бокса. 31 декабря и 1 января ателье закрыто.</p>
      <label>Марка и модель<input name="model" required maxLength={70} pattern=".*\S.*" /></label>
      <label>Когда удобно принять звонок
        <select name="period"><option>10:00–13:00</option><option>13:00–17:00</option><option>17:00–20:00</option></select>
      </label>
      <label>Имя<input name="name" required maxLength={50} pattern=".*\S.*" /></label>
      <label>Телефон для примера
        <input type="tel" name="phone" placeholder="+7 (000) 000-00-00" required minLength={18}
          pattern=".{18}" title="Введите 10 цифр после +7"
          onChange={event => { event.target.value = maskPhone(event.target.value); }} />
      </label>
      <label className="consent"><input type="checkbox" required />Соглашаюсь с правилами обработки тестовых данных</label>
      <details>
        <summary>Политика демо-формы</summary>
        <p>Указывайте вымышленные данные. Они используются только для предпросмотра в текущей вкладке. Страница не передаёт их в Telegram или на сервер и не сохраняет после перезагрузки.</p>
      </details>
      <button className="primary">Показать заявку в Telegram · демо <PaperPlaneTilt /></button>
    </form>}
  </div>;
}
