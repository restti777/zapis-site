// Adapted from side-gallery, Copyright (c) Meta Platforms, Inc. and affiliates.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/oswald/wght.css";
import { Theme } from "@astryxdesign/core/theme";
import { studioTheme } from "./studio";
import {
  VStack,
  HStack,
  Layout,
  LayoutContent,
} from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import {
  ArrowDown,
  ArrowUpRight,
  PaperPlaneTilt,
  Check,
  CaretLeft,
  Checks,
  Paperclip,
  Microphone,
  CheckCircle,
  Plus,
  Info,
  CalendarBlank,
  WifiHigh,
  BatteryHigh,
  CellSignalFull,
  UserCircle,
  Compass,
} from "@phosphor-icons/react";
import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { CONFIG as c } from "./config";

const two = { minWidth: 360, max: 2, repeat: "fit" } as const;
const three = { minWidth: 270, max: 3, repeat: "fit" } as const;
function CTA() {
  return (
    <a className="btn" href={c.telegram}>
      <PaperPlaneTilt size={22} />
      {c.cta}
    </a>
  );
}
function Brand() {
  return <strong className="logo">{c.brand}</strong>;
}
function Mock() {
  const m = c.mock;
  return (
    <figure>
      <VStack className="phone">
        <HStack className="clock" vAlign="center" gap={1}>
          <b>{m.clock}</b>
          <CellSignalFull />
          <WifiHigh />
          <BatteryHigh />
        </HStack>
        <HStack className="bot" gap={2} vAlign="center">
          <CaretLeft size={20} />
          <i>
            <Compass size={27} />
          </i>
          <VStack>
            {m.bot}
            <small>{m.status}</small>
          </VStack>
        </HStack>
        <VStack gap={2} className="chat">
          <small>{m.day}</small>
          <p>{m.messages[0]}</p>
          <article className="keys">
            {m.services.map((label) => (
              <b key={label}>{label}</b>
            ))}
          </article>
          <p className="sent">
            {m.messages[1]}
            <Checks />
          </p>
          <p>{m.prompt}</p>
          <p className="sent">
            {m.master}
            <Checks />
          </p>
          <p>{m.messages[2]}</p>
          <p className="sent">
            {m.messages[3]}
            <Checks />
          </p>
          <p>
            <CheckCircle />
            {m.messages[4]}
          </p>
        </VStack>
        <HStack className="input" vAlign="center" gap={2}>
          <Paperclip />
          {m.input}
          <Microphone />
        </HStack>
      </VStack>
      <figcaption>
        <VStack gap={3}>
          <HStack gap={2} vAlign="center">
            <PaperPlaneTilt size={23} />
            <b>{m.notification}</b>
          </HStack>
          <strong>{m.title}</strong>
          <HStack gap={2} vAlign="center">
            <CalendarBlank size={25} />
            <VStack gap={1}>
              <b>{m.time}</b>
              {m.duration}
            </VStack>
          </HStack>
          <b>
            {m.request} · {m.master}
          </b>
          <HStack gap={2} vAlign="center">
            <UserCircle size={23} />
            <VStack>
              {m.client}
              <strong className="number">{m.phone}</strong>
            </VStack>
          </HStack>
          <small>{m.confirm}</small>
        </VStack>
      </figcaption>
    </figure>
  );
}
function Hero() {
  return (
    <section className="wrap hero">
      <Layout
        height="auto"
        contentWidth={1400}
        content={
          <LayoutContent isScrollable={false} padding={6}>
            <Grid columns={two} gap={8} align="center">
              <VStack gap={6} vAlign="center" className="copy">
                <strong className="eyebrow">{c.label}</strong>
                <h1>{c.headline}</h1>
                <p>{c.intro}</p>
                <VStack gap={1}><strong className="fee">{c.fee}</strong><small>{c.term}</small></VStack>
                <HStack className="actions" gap={3} wrap="wrap" vAlign="center">
                  <CTA />
                  <a className="btn outline" href="#examples">
                    {c.more}
                    <ArrowDown />
                  </a>
                </HStack>
                <small>{c.hint}</small>
              </VStack>
              <Mock />
            </Grid>
          </LayoutContent>
        }
      />
    </section>
  );
}
function App() {
  return (
    <Theme theme={studioTheme} mode="light">
      <VStack className="landing" gap={0}>
        <header>
          <HStack className="wrap" hAlign="between" vAlign="center">
            <Brand />
            <nav>
              {Object.entries(c.nav).map(([id, label]) => (
                <a href={"#" + id} key={id}>
                  {label}
                </a>
              ))}
            </nav>
            <CTA />
          </HStack>
        </header>
        <main>
          <Hero />

          <Theme theme={studioTheme} mode="dark">
            <section className="night" id="how">
              <VStack gap={8} className="wrap">
                <h2>{c.how}</h2>
                <Grid columns={three} gap={8}>
                  {c.steps.map(([title, text], i) => (
                    <VStack gap={3} key={title}>
                      <em>0{i + 1}</em>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </VStack>
                  ))}
                </Grid>
                <HStack gap={3} className="report" vAlign="center">
                  <Info size={28} />
                  {c.report}
                </HStack>
              </VStack>
            </section>
          </Theme>

          <section className="wrap" id="examples">
            <h2>{c.examples}</h2>
            <Grid columns={three} gap={6}>
              {c.demos.map(([title, sector, img, href, domain]) => (
                <a
                  key={title}
                  className="example"
                  href={import.meta.env.BASE_URL + href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <HStack className="browser" gap={1} vAlign="center">
                    <i />
                    <i />
                    <i />
                    <small>{domain}</small>
                  </HStack>
                  <img
                    loading="lazy"
                    src={import.meta.env.BASE_URL + img}
                    alt={`Первый экран сайта ${title}`}
                  />
                  <VStack gap={2} padding={5}>
                    <HStack hAlign="between" vAlign="center">
                      <h3>{title}</h3>
                    </HStack>
                    <b>
                      {sector} · {c.demo}
                    </b>
                  </VStack>
                  <strong className="openDemo">
                    {c.open}
                    <ArrowUpRight size={21} />
                  </strong>
                </a>
              ))}
            </Grid>
          </section>
          <section className="wrap" id="included">
            <h2>{c.included}</h2>
            <Grid columns={two} gap={4}>
              {c.items.map((x) => (
                <HStack key={x} gap={3} className="included">
                  <Check size={22} />
                  {x}
                </HStack>
              ))}
            </Grid>
          </section>
          <section className="wrap" id="price">
            <h2>{c.price}</h2>
            <VStack gap={4} align="start" className="card plan selected">
              <strong className="fee">{c.fee}</strong>
              <p>{c.term}. После этого подписку можно отменить в любой момент.</p>
              <p>Если вы пользуетесь Yclients, продолжайте вести расписание там. Бот его не меняет и сам не привлекает клиентов.</p>
              <CTA />
            </VStack>
          </section>
          <section className="wrap" id="faq">
            <h2>{c.faq}</h2>
            <VStack>
              {c.questions.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <Plus />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </VStack>
          </section>
          <Theme theme={studioTheme} mode="dark">
            <section className="night">
              <HStack
                className="wrap"
                gap={6}
                hAlign="between"
                vAlign="center"
                wrap="wrap"
              >
                <VStack gap={3}><h2>{c.final}</h2><p>{c.hint}</p></VStack>
                <CTA />
              </HStack>
            </section>
          </Theme>
        </main>
        <footer>
          <HStack className="wrap" gap={4} wrap="wrap" vAlign="center">
            <Brand />
            <a href={c.telegram}>Telegram {c.handle}</a>
            {c.note}
          </HStack>
        </footer>
      </VStack>
    </Theme>
  );
}
const Office = lazy(() => import("./office"));
const office = ["/admin", "/login", "/book"].includes(location.pathname);
createRoot(document.getElementById("root")!).render(
  office ? (
    <Theme theme={studioTheme} mode="light">
      <Suspense fallback={null}>
        <Office />
      </Suspense>
    </Theme>
  ) : (
    <App />
  ),
);
