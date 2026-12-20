import { useState, useRef, useImperativeHandle } from "react";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { PaperPlaneTilt, X, ArrowRight } from "@phosphor-icons/react";
import { Grid } from "@astryxdesign/core/Grid";
import { name, address, landmark } from "./catalog";
const dates = Array.from({ length: 28 }, (_, i) => {
  const day = new Date();
  day.setDate(day.getDate() + 1 + i);
  return day.toLocaleDateString("ru-RU", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});
const times = Array.from({ length: 9 }, (_, i) => `${i + 10}:00`);
export function Booking({
  launch,
  choices,
  selected,
  change,
  masters = [],
}: {
  launch: React.RefObject<((person?: string) => void) | null>;
  choices: string[];
  selected: number;
  change: (i: number) => void;
  masters?: string[];
}) {
  const session = !masters.length,
    dialog = useRef<HTMLDialogElement>(null);
  const [bot, setBot] = useState(false),
    [step, next] = useState(0),
    [date, setDate] = useState(dates[0]),
    [time, setTime] = useState("15:00"),
    [master, setMaster] = useState("Любой мастер"),
    [client, setClient] = useState(""),
    [tel, setTel] = useState(""),
    [note, setNote] = useState("");
  const visit =
    choices[selected] + (session ? "" : ` · ${master} · ${date}, ${time}`);
  function open(mode: boolean) {
    setBot(mode);
    next(mode ? 0 : 1);
    dialog.current?.showModal();
  }
  useImperativeHandle(launch, () => (person?: string) => {
    setMaster(person ?? "Любой мастер");
    open(true);
  });
  const choice = (
    <label>
      {session ? "Занятие" : "Услуга"}
      <select value={selected} onChange={(e) => change(Number(e.target.value))}>
        {choices.map((v, i) => (
          <option key={v} value={i}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <section id="booking">
        <VStack gap={4}>
          <h2>Запись {session ? "на занятие" : "онлайн"}</h2>
          <p>
            Попробуйте запись с тестовыми данными. Форма работает только в этом окне, без отправки и сохранения.
          </p>
          <button className="primary" onClick={() => open(true)}>
            <PaperPlaneTilt size={22} />
            Записаться в Telegram-боте
          </button>
        </VStack>
        <VStack gap={4} className="entry">
          {choice}
          <button className="quiet" onClick={() => open(false)}>
            Заполнить форму <ArrowRight />
          </button>
        </VStack>
      </section>
      <dialog
        ref={dialog}
        aria-label="Запись"
        onClose={() => {
          next(0);setMaster("Любой мастер");setClient("");
          setTel("");
          setNote("");
        }}
      >
        <HStack hAlign="between" vAlign="center">
          <b>{bot ? `Telegram · ${name}` : "Заявка на запись"}</b>
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <X size={24} />
          </button>
        </HStack>
        <form
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            next(step + 1); dialog.current?.scrollTo(0,0);
          }}
        >
          {step === 0 && (
            <>
              <p className="bubble">Здравствуйте! Что выбираем?</p>
              {choice}
            </>
          )}
          {step === 1 && (
            <>
              {bot ? (
                <>
                  <p className="reply">{choices[selected]}</p>
                  <p className="bubble">
                    {session
                      ? "Проверьте выбранное занятие."
                      : "К какому мастеру и когда хотите прийти?"}
                  </p>
                </>
              ) : (
                choice
              )}
              {!session && (
                <>
                  <label>
                    Мастер
                    <select
                      value={master}
                      onChange={(e) => setMaster(e.target.value)}
                    >
                      {["Любой мастер", ...masters].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Дата
                    <select
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    >
                      {dates.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Время
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                    >
                      {times.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </>
          )}
          {step === 2 && (
            <>
              <p className="reply">{visit}</p>
              <p className="bubble">Используйте тестовое имя и телефон.</p>
              <label>
                Ваше имя
                <input
                  required
                  pattern=".*\S.*"
                  maxLength={50}
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                />
              </label>
              <label>
                Телефон
                <input
                  type="tel"
                  required
                  pattern="(?=(?:\D*\d){10,15}\D*$)[+0-9 \(\)\-]{10,24}"
                  value={tel}
                  onChange={(e) => setTel(e.target.value)}
                />
              </label>
              <label>
                Комментарий (необязательно)
                <input
                  value={note}
                  maxLength={180}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="quiet"
                onClick={() => {
                  setClient("Алексей");
                  setTel("+7 000 000-00-00");
                }}
              >
                Подставить тестовые данные
              </button>
            </>
          )}
          {step === 3 ? (
            <>
              <h3>Предпросмотр заявки</h3>
              <p className="bubble">
                {visit}
                <br />
                {client} · {tel}
                <br />
                {note}
              </p>
              <p>
                Это предпросмотр. Данные не отправлены, время не забронировано.
              </p>
              <button
                type="button"
                className="primary"
                onClick={() => dialog.current?.close()}
              >
                Готово
              </button>
            </>
          ) : (
            <>
              <button className="primary" type="submit">
                {step === 2 ? "Показать заявку" : "Далее"} <ArrowRight />
              </button>
              {step > Number(!bot) && (
                <button type="button" onClick={() => next(step - 1)}>
                  Назад
                </button>
              )}
            </>
          )}
        </form>
      </dialog>
      <section id="contacts">
        <Grid columns={{ minWidth: 300, max: 2 }} gap={6}>
          <h2>Как нас найти</h2>
          <VStack gap={2} align="start">
            <h3>{address}</h3>
            <p>{landmark}</p>
            <button className="quiet" onClick={() => open(true)}>
              Записаться в Telegram-боте <ArrowRight />
            </button>
          </VStack>
        </Grid>
      </section>
      <footer>
        <HStack gap={4} hAlign="between" wrap="wrap">
          <strong>{name}</strong>
          <a href="https://t.me/redev7">Re Studio · @redev7</a>
        </HStack>
        <small>
          Демо Re Studio · Название, фото, команда и цены вымышлены и показаны
          для примера. Заявки не отправляются и не сохраняются.
        </small>
      </footer>
    </>
  );
}
