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

const empty = { model: "", name: "", phone: "", period: "10:00–13:00", consent: false };

export function Booking({ quote, text }: Props) {
  const [fields, setFields] = useState(empty);
  const [attempted, setAttempted] = useState(false);
  const [request, setRequest] = useState(false);
  const invalid = {
    model: !fields.model.trim(),
    name: !fields.name.trim(),
    phone: fields.phone.length !== 18,
    consent: !fields.consent,
  };
  const message = [
    (fields.name.trim() || "Имя не указано") + " · " + (fields.phone || "Телефон не указан"),
    fields.model.trim() || "Модель не указана",
    "Связаться: " + fields.period + " МСК", "", text,
  ].join("\n");
  const [status, setStatus] = useState("Новая");
  if (!quote.items.length) return <a className="primary" href="#services">Выбрать услуги для записи</a>;
  return <div className="columns">
    <div className="selection">
      <small>Демо · Telegram владельца ателье</small>
      <h3>{request ? "Заявка · " + status : "Что увидит мастер"}</h3>
      <p className="message">{message}</p>
      {!request && <p>Данные обновляются по мере заполнения формы. В Telegram ничего не отправляется.</p>}
      {request && <div role="status">
        {status === "Новая" ? <>
          <button onClick={() => setStatus("Осмотр согласован")}>Подтвердить</button>
          <button onClick={() => setStatus("Отменена")}>Отменить</button>
        </> : <p>{status} · Только демонстрация</p>}
        <button onClick={() => {
          setRequest(false);
          setFields(empty);
          setAttempted(false);
        }}>К форме</button>
      </div>}
      <a href="#services">Изменить смету <ArrowDownRight /></a>
    </div>
    {request ? <div className="confirmation" role="status">
      <h3>Предпросмотр готов</h3>
      <p>Попробуйте ответить от лица мастера. Ничего не отправлено, автомобиль не записан.</p>
    </div> : <form noValidate autoComplete="off" onSubmit={event => {
      event.preventDefault();
      setAttempted(true);
      const firstError = Object.entries(invalid).find(([, failed]) => failed)?.[0];
      if (firstError) {
        event.currentTarget.querySelector<HTMLInputElement>(`[name="${firstError}"]`)?.focus();
        return;
      }
      setStatus("Новая");
      setRequest(true);
      document.getElementById("booking")?.scrollIntoView();
    }}>
      <p>Используйте тестовые данные. Выберите время звонка. Мастер согласует осмотр и проверит доступность бокса. 31 декабря и 1 января ателье закрыто.</p>
      <label>Марка и модель
        <input name="model" required maxLength={70} value={fields.model}
          onChange={e => setFields({ ...fields, model: e.target.value })}
          aria-invalid={attempted && invalid.model} aria-describedby="model-error" />
        {attempted && invalid.model && <small className="error" id="model-error">Укажите марку и модель автомобиля.</small>}
      </label>
      <label>Когда удобно принять звонок
        <select name="period" value={fields.period} onChange={e => setFields({ ...fields, period: e.target.value })}>
          <option>{empty.period}</option><option>13:00–17:00</option><option>17:00–20:00</option>
        </select>
      </label>
      <label>Имя
        <input name="name" required maxLength={50} value={fields.name}
          onChange={e => setFields({ ...fields, name: e.target.value })}
          aria-invalid={attempted && invalid.name} aria-describedby="name-error" />
        {attempted && invalid.name && <small className="error" id="name-error">Укажите, как к вам обращаться.</small>}
      </label>
      <label>Телефон для примера
        <input type="tel" name="phone" placeholder="+7 (000) 000-00-00" required minLength={18}
          pattern=".{18}" value={fields.phone} onChange={e => setFields({ ...fields, phone: maskPhone(e.target.value) })}
          aria-invalid={attempted && invalid.phone} aria-describedby="phone-error" />
        {attempted && invalid.phone && <small className="error" id="phone-error">Введите 10 цифр после +7.</small>}
      </label>
      <div>
        <label className="consent">
          <input type="checkbox" name="consent" required checked={fields.consent}
            onChange={e => setFields({ ...fields, consent: e.target.checked })}
            aria-invalid={attempted && invalid.consent} aria-describedby="consent-error" />
          Соглашаюсь с правилами обработки тестовых данных
        </label>
        {attempted && invalid.consent && <small className="error" id="consent-error">Подтвердите согласие, чтобы продолжить.</small>}
      </div>
      <details>
        <summary>Политика демо-формы</summary>
        <p>Указывайте вымышленные данные. Они используются только для предпросмотра в текущей вкладке. Страница не передаёт их в Telegram или на сервер и не сохраняет после перезагрузки.</p>
      </details>
      <button className="primary">Показать заявку в Telegram · демо <PaperPlaneTilt /></button>
    </form>}
  </div>;
}
