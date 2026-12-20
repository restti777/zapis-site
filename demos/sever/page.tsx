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
import "@fontsource-variable/oswald/wght.css";
import { staff, services, name } from "./catalog";
function App() {
  const booking = useRef<((person?: string) => void) | null>(null);
  const book = () => booking.current?.();
  const [selected, change] = useState(0);
  return (
    <Theme theme={studioTheme} mode="dark">
      <VStack className="canvas mk">
        <Banner
          book={book}
          logo={name}
          links={[
            ["#services", "Услуги"],
            ["#work", "Работы"],
            ["#team", "Мастера"],
            ["#contacts", "Контакты"],
          ]}
          label="Барбершоп   /   10:00–22:00"
          title="Стрижки и бритьё на Соколе"
          description="От классической стрижки до точного фейда. Подберём форму и покажем, как уложить волосы дома."
          photo="Барбер работает над мужской стрижкой"
          link="#services"
          action="Услуги и цены"
        />
        <main className="frame">
          <section id="services">
            <HStack hAlign="between" wrap="wrap" gap={4} vAlign="center">
              <h2>Услуги и цены</h2>
              <button className="primary" onClick={book}>
                Записаться <ArrowUpRight />
              </button>
            </HStack>
            {services.map(([title, duration, cost, desc], i) => (
              <a
                key={title}
                className="row"
                href="#booking"
                onClick={(e) => {
                  e.preventDefault();
                  change(i);
                  book();
                }}
              >
                <b>{title}</b>
                <small>{desc}</small>
                <time>{duration} мин</time>
                <strong>{price(cost)}</strong>
                <ArrowUpRight />
              </a>
            ))}
          </section>
          <section id="work">
            <h2>Наши работы</h2>
            <article className="works">
              {[
                [1, "Текстурная стрижка"],
                [2, "Плавный фейд"],
                [3, "Контур бороды"],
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
          <Masters choose={(person) => booking.current?.(person)} />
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
