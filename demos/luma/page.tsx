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
          <strong className="wordmark">{logo}</strong>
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
                  <img
                    src={`${import.meta.env.BASE_URL}1.webp`}
                    alt="Светлый интерьер студии"
                  />
                </figure>
              </Grid>
            </LayoutContent>
          }
        />
      </section>
    </>
  );
}
function Masters({ choose }: { choose: (person: string) => void }) {
  return (
    <section id="team">
      <h2>Мастера</h2>
      <Grid columns={{ minWidth: 340, max: 2 }} gap={6}>
        {staff.map(([person, role, years, specialty]) => (
          <VStack key={person} gap={2} className="person">
            <i aria-hidden="true" className="initials">
              {person
                .split(" ")
                .map((part) => part[0])
                .join("")}
            </i>
            <h3>{person}</h3>
            <b>
              {role} · <strong>опыт {years}</strong>
            </b>
            <p>{specialty}</p>
            <button className="choose" onClick={() => choose(person)}>
              Записаться к мастеру <ArrowUpRight />
            </button>
          </VStack>
        ))}
      </Grid>
    </section>
  );
}
function price(value: number) {
  return value.toString().replace(/(\d)(?=\d{3}$)/, "$1 ") + " ₽";
}
import { staff, services, groups, name, descriptions } from "./catalog";
function App() {
  const booking = useRef<((person?: string) => void) | null>(null);
  const book = () => booking.current?.();
  const [selected, change] = useState(0),
    [group, setGroup] = useState(0);
  return (
    <Theme theme={studioTheme} mode="light">
      <VStack className="canvas luma">
        <Banner
          book={book}
          logo={name}
          links={[
            ["#services", "Услуги и цены"],
            ["#work", "Работы"],
            ["#team", "Мастера"],
            ["#contacts", "Контакты"],
          ]}
          label="Салон красоты   ·   Парк культуры"
          title="Красота в деталях"
          description="Стрижки, окрашивание и бережный уход. В «Луме» подбираем оттенок и форму, с которыми комфортно каждый день."
          photo="Укладка волос в салоне"
          link="#services"
          action="Услуги и цены"
        />
        <main className="frame">
          <section id="services">
            <h2>Услуги и цены</h2>
            <HStack wrap="wrap" gap={3} className="filters">
              {groups.map((g, i) => (
                <button
                  key={g}
                  aria-pressed={i === group}
                  onClick={() => {
                    setGroup(i);
                    change(i * 5);
                  }}
                >
                  {g}
                </button>
              ))}
            </HStack>
            <article className="menu">
              <img
                src={`${import.meta.env.BASE_URL}${[9, 2, 3, 8][group]}.webp`}
                alt={groups[group]}
              />
              <VStack>
                {services
                  .slice(group * 5, group * 5 + 5)
                  .map(([title, duration, cost], i) => (
                    <a
                      key={title}
                      className="row"
                      href="#booking"
                      onClick={(e) => {
                        e.preventDefault();
                        change(group * 5 + i);
                        book();
                      }}
                    >
                      <b>{title}</b>
                      <small>{descriptions[group * 5 + i]}</small>
                      <time>{duration} мин</time>
                      <strong>от {price(cost)}</strong>
                      <ArrowUpRight />
                    </a>
                  ))}
                <button className="primary" onClick={book}>
                  Записаться <ArrowUpRight />
                </button>
              </VStack>
            </article>
          </section>
          <Masters choose={(person) => booking.current?.(person)} />
          <section id="work">
            <h2>Наши работы</h2>
            <article className="works">
              {[
                [9, "Стрижка и мягкие волны"],
                [2, "Тёплый медный оттенок"],
                [3, "Маникюр с покрытием"],
              ].map(([image, label]) => (
                <figure key={image}>
                  <img
                    src={import.meta.env.BASE_URL + image + ".webp"}
                    alt={String(label)}
                  />
                  <figcaption>{label}</figcaption>
                </figure>
              ))}
            </article>
          </section>
          <Booking
            launch={booking}
            choices={services.map((s) => s[0])}
            selected={selected}
            change={change}
            masters={staff.map((s) => s[0])}
          />
        </main>
      </VStack>
    </Theme>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
