import { useState, type RefObject } from "react";
import { HStack } from "@astryxdesign/core/Layout";
import { X } from "@phosphor-icons/react";
import { services, price } from "./catalog";

type Props = {
  dialog: RefObject<HTMLDialogElement | null>;
  selected: number;
  select: (index: number) => void;
};

function dates() {
  const format = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow", weekday: "short", day: "numeric", month: "long",
  });
  return Array.from({ length: 28 }, (_, i) => format.format(Date.now() + (i + 1) * 86400000));
}

export function Booking({ dialog, selected, select }: Props) {
  const [days, setDays] = useState(dates);
  const [preview, setPreview] = useState<FormData>();
  const [title, amount] = services[selected];
  const close = () => dialog.current?.close();
  return (
    <dialog ref={dialog} aria-labelledby="request" onClose={() => {
      dialog.current?.querySelector("form")?.reset();
      setPreview(undefined);
      setDays(dates());
    }}>
      <HStack hAlign="between" vAlign="center">
        <h3 id="request">{preview ? "Предпросмотр заявки" : "Осмотр автомобиля"}</h3>
        <button aria-label="Закрыть" onClick={close}><X size={24} /></button>
      </HStack>
      {preview ? (
        <div className="summary" role="status">
          <strong>{title} · {price(amount)}</strong>
          <p>{String(preview.get("car"))}</p>
          <p>{String(preview.get("date"))}, {String(preview.get("time"))} по Москве</p>
          <p>{String(preview.get("name"))} · {String(preview.get("phone"))}</p>
          <p>Это демо. Заявка не отправлена, время не забронировано.</p>
          <button className="primary" onClick={close}>Готово</button>
        </div>
      ) : (
        <form autoComplete="off" onSubmit={(event) => {
          event.preventDefault();
          setPreview(new FormData(event.currentTarget));
          dialog.current?.scrollTo(0, 0);
        }}>
          <small>Демо. Используйте тестовые данные. Форма ничего не отправляет.</small>
          <label>Услуга
            <select value={selected} onChange={(event) => select(Number(event.target.value))}>
              {services.map(([name], i) => <option key={name} value={i}>{name}</option>)}
            </select>
          </label>
          <strong>{price(amount)} · точная цена после осмотра</strong>
          <label>Марка и модель автомобиля
            <input name="car" required maxLength={70} pattern=".*\S.*" placeholder="Например, тестовое купе" />
          </label>
          <label>Дата приезда
            <select name="date">{days.map(day => <option key={day}>{day}</option>)}</select>
          </label>
          <label>Желаемое время (Москва)
            <select name="time">
              {Array.from({ length: 9 }, (_, i) => <option key={i}>{10 + i}:00</option>)}
            </select>
          </label>
          <label>Имя
            <input name="name" required maxLength={50} pattern=".*\S.*" />
          </label>
          <label>Телефон
            <input type="tel" name="phone" required maxLength={24} pattern="(?=(?:\D*\d){10,15}\D*$)[+0-9 \(\)\-]{10,24}" title="Укажите номер из 10–15 цифр" />
          </label>
          <button className="primary" type="submit">Показать заявку</button>
        </form>
      )}
    </dialog>
  );
}
