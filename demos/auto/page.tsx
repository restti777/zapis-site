import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/oswald/wght.css";
import { Theme } from "@astryxdesign/core/theme";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { ArrowDown, ArrowUpRight, CarProfile, ClipboardText, Clock, MagnifyingGlass } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { studioTheme } from "../../studio";
import { services, price } from "./catalog";
import { Booking } from "./Booking";
import "./style.css";

function App() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState(0);
  function book(index = selected) {
    select(index);
    dialog.current?.showModal();
  }
  return (
    <Theme theme={studioTheme} mode="dark">
      <VStack className="canvas auto" gap={0}>
        <header>
          <HStack className="frame" hAlign="between" vAlign="center">
            <strong className="wordmark"><CarProfile /> Контур</strong>
            <nav>
              <a href="#services">Услуги и цены</a>
              <a href="#process">Как работаем</a>
              <a href="#booking">Запись</a>
            </nav>
            <button className="headerLink" onClick={() => book()}>Записаться <ArrowUpRight /></button>
          </HStack>
        </header>
        <main className="frame">
          <div className="hero">
            <VStack gap={5} className="intro">
              <strong className="kicker">Москва · Демо-студия</strong>
              <h1>Детейлинг кузова и салона</h1>
              <p>Уберём следы зимы с кузова, очистим салон и защитим краску от сколов. На осмотре покажем, какие работы нужны вашему автомобилю.</p>
              <HStack gap={4} wrap="wrap" vAlign="center">
                <button className="primary" onClick={() => book()}>Выбрать время <ArrowUpRight /></button>
                <a href="#services">Цены <ArrowDown /></a>
              </HStack>
            </VStack>
            <img src={import.meta.env.BASE_URL + "coupe.svg"} alt="Серебристое купе в профиль" width="720" height="510" />
          </div>
          <section id="services">
            <h2>Услуги и цены</h2>
            <p>Выберите услугу, чтобы оставить заявку. Цена зависит от размера машины и состояния поверхностей.</p>
            {services.map(([title, amount, description], i) => (
              <button key={title} className="row" onClick={() => book(i)}>
                <b>{title}</b><small>{description}</small>
                <strong>{price(amount)}</strong><ArrowUpRight />
              </button>
            ))}
          </section>
          <section id="process">
            <h2>Как работаем</h2>
            <Grid columns={{ minWidth: 250, max: 3 }} gap={6}>
              <VStack gap={3}>
                <MagnifyingGlass /><h3>Осмотр при вас</h3>
                <p>Вместе проверим лак и обивку. Отметим сколы и царапины до начала работ.</p>
              </VStack>
              <VStack gap={3}>
                <ClipboardText /><h3>Смета до начала работ</h3>
                <p>Разберём стоимость по пунктам. Дополнительные работы согласуем отдельно.</p>
              </VStack>
              <VStack gap={3}>
                <Clock /><h3>Время выдачи</h3>
                <p>Договоримся, когда забирать машину. Учтём сушку салона или выдержку покрытия.</p>
              </VStack>
            </Grid>
          </section>
          <section id="booking">
            <VStack gap={4}>
              <h2>Запись на осмотр</h2>
              <p>Укажите автомобиль и желаемое время приезда. Мастер подтвердит визит вручную после проверки расписания.</p>
            </VStack>
            <VStack gap={3} className="entry">
              <strong>{services[selected][0]} · {price(services[selected][1])}</strong>
              <button className="primary" onClick={() => book()}>Заполнить заявку <ArrowUpRight /></button>
              <small>Демо без отправки и сохранения данных.</small>
            </VStack>
          </section>
          <Booking dialog={dialog} selected={selected} select={select} />
          <footer>
            <a href={import.meta.env.BASE_URL + "../../"}>Вернуться к Re Studio</a>
            <small>«Контур» — вымышленная студия. Цены приведены для примера. Заявки не отправляются и не сохраняются.</small>
          </footer>
        </main>
      </VStack>
    </Theme>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
