// Adapted from side-gallery, Copyright (c) Meta Platforms, Inc. and affiliates.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@fontsource-variable/manrope/wght.css";
import { Theme } from "@astryxdesign/core/theme";
import { studioTheme } from "./studio";
import {
  VStack,
  HStack,
  Layout,
  LayoutContent,
} from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { ArrowUpRight, ArrowDown } from "@phosphor-icons/react";
import { createRoot } from "react-dom/client";
import { useState, useRef } from "react";
import { Booking } from "./Booking";
const split = { minWidth: 360, max: 2, repeat: "fit" } as const;
function Banner({
  book,
  logo,
  links,
  label,
  title,
  description,
  photo,
  link,
  action,
}: {
  book: () => void;
  logo: string;
  links: string[][];
  label: string;
  title: string;
  description: string;
  photo: string;
  link: string;
  action: string;
}) {
  return (
    <>
      <header>
        <HStack className="frame" hAlign="between" vAlign="center" gap={3}>
          <strong className="wordmark">
            <Heartbeat size={34} />
            {logo}
          </strong>
          <nav>
            {links.map(([href, text]) => (
              <a key={href} href={href}>
                {text}
              </a>
            ))}
          </nav>
          <button className="headerLink" onClick={book}>
            Записаться <ArrowUpRight />
          </button>
        </HStack>
      </header>
      <section className="banner">
        <Layout
          height="auto"
          contentWidth={1400}
          content={
            <LayoutContent isScrollable={false} padding={6}>
              <Grid columns={split} gap={8} align="center">
                <VStack className="intro" gap={6} vAlign="center">
                  <VStack gap={3}>
                    <strong className="kicker">{label}</strong>
                    <h1>{title}</h1>
                  </VStack>
                  <p>{description}</p>
                  <HStack gap={4} vAlign="center" wrap="wrap">
                    <button className="primary" onClick={book}>
                      Записаться онлайн <ArrowUpRight />
                    </button>
                    <a href={link}>
                      {action} <ArrowDown />
                    </a>
                  </HStack>
                </VStack>
                <figure>
                  <img src={`${import.meta.env.BASE_URL}0.webp`} alt={photo} />
                </figure>
              </Grid>
            </LayoutContent>
          }
        />
      </section>
    </>
  );
}
import { name, days, directions, schedule } from "./catalog";
import {
  Heartbeat,
  Barbell,
  MusicNotes,
  FlowerLotus,
  PersonSimpleTaiChi,
  Baby,
  PersonSimple,
} from "@phosphor-icons/react";
function App() {
  const booking = useRef<((person?: string) => void) | null>(null);
  const book = () => booking.current?.();
  const [selected, change] = useState(0),
    [day, setDay] = useState(0);
  return (
    <Theme theme={studioTheme} mode="light">
      <VStack className="canvas sport">
        <Banner
          book={book}
          logo={name}
          links={[
            ["#directions", "Направления"],
            ["#schedule", "Расписание"],
            ["#price", "Цены"],
            ["#contacts", "Контакты"],
          ]}
          label="Москва   /   м. Аэропорт"
          title="Фитнес, танцы и йога"
          description="Студия для взрослых и детей. Небольшие группы, спокойный темп, тренеры, которые знают учеников по именам."
          photo="Плавная растяжка в светлой студии"
          link="#schedule"
          action="Расписание"
        />
        <main className="frame">
          <section id="directions">
            <h2>Направления</h2>
            <p>
              Шесть направлений — можно ходить на одно или комбинировать по
              абонементу.
            </p>
            <article className="tracks">
              {directions.map(([title, text], i) => {
                const Icon = [
                  Barbell,
                  MusicNotes,
                  FlowerLotus,
                  PersonSimpleTaiChi,
                  Baby,
                  PersonSimple,
                ][i];
                return (
                  <VStack key={title} gap={3}>
                    <Icon size={36} />
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </VStack>
                );
              })}
            </article>
          </section>
          <section id="schedule">
            <h2>Расписание занятий</h2>
            <HStack className="filters" gap={2} wrap="wrap">
              {days.map((d, i) => (
                <button
                  key={d}
                  aria-pressed={day === i}
                  onClick={() => setDay(i)}
                >
                  {d}
                </button>
              ))}
            </HStack>
            {schedule.map(
              (s, i) =>
                s.day === day && (
                  <article className="row" key={i}>
                    <time>{s.time}</time>
                    <VStack gap={1}><b>{s.title}</b><small>Разовое занятие</small></VStack>
                    <small>Тренер: {s.coach}</small>
                    <strong>{s.minutes} мин</strong>
                    <strong>850 ₽</strong>
                    <a
                      href="#booking"
                      onClick={(e) => {
                        e.preventDefault();
                        change(i);
                        book();
                      }}
                    >
                      Записаться <ArrowUpRight />
                    </a>
                  </article>
                ),
            )}
            <HStack className="coaches" gap={4} wrap="wrap" hAlign="between">
              {["Вера", "Ольга", "Мария", "Анна"].map((coach) => (
                <HStack key={coach} gap={2} vAlign="center">
                  <i className="initials" aria-hidden="true">
                    {coach[0]}
                  </i>
                  <b>{coach}</b>
                </HStack>
              ))}
            </HStack>
          </section>
          <aside className="strip">
            <img
              src={`${import.meta.env.BASE_URL}1.webp`}
              alt="Танцевальная связка"
            />
            <img
              src={`${import.meta.env.BASE_URL}2.webp`}
              alt="Тренер и группа на занятии"
            />
            <img
              src={`${import.meta.env.BASE_URL}3.webp`}
              alt="Силовая тренировка на коврике"
            />
          </aside>
          <section id="price">
            <h2>Цены</h2>
            <article className="passes">
              {[
                ["Разовое", "850 ₽", "Одно занятие в группе"],
                ["4 занятия", "3 200 ₽", "Раз в неделю"],
                ["8 занятий", "6 400 ₽", "Дважды в неделю"],
                ["12 занятий", "9 600 ₽", "Трижды в неделю"],
              ].map(([label, price, details]) => (
                <VStack key={label} gap={4}>
                  <h3>{label}</h3>
                  <strong>{price}</strong>
                  <p>{details}</p>
                </VStack>
              ))}
            </article>
            <p>
              Абонементы действуют месяц. Можно сочетать разные направления.
            </p>
          </section>
          <Booking
            launch={booking}
            choices={schedule.map((s) => s.label)}
            selected={selected}
            change={change}
          />
        </main>
      </VStack>
    </Theme>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
