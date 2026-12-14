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
  Scissors,
  CaretLeft,
  CellSignalFull,
  WifiHigh,
  BatteryFull,
  Checks,
  Paperclip,
  Microphone,
  CheckCircle,
  Chats,
  Tag,
  Browser,
  ChartBar,
  Plus,
  Clock,
  Headset,
  ArrowRight,
} from "@phosphor-icons/react";
import { createRoot } from "react-dom/client";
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
  return (
    <strong className="logo">
      <i aria-hidden="true" />
      {c.brand}
    </strong>
  );
}
function Mock() {
  const m = c.mock;
  return (
    <figure>
      <article className="site">
        <HStack gap={2} vAlign="center">
          <Scissors size={21} />
          {m.site}
          <small>{c.demo}</small>
        </HStack>
        <img src={c.demos[0][2]} alt={m.photo} />
        <VStack gap={3}>
          <b>{m.services}</b>
          {m.items.map(([n, v]) => (
            <HStack key={n} hAlign="between">
              {n}
              <strong>{v}</strong>
            </HStack>
          ))}
          <strong className="book">
            {m.book}
            <ArrowUpRight />
          </strong>
        </VStack>
      </article>
      <VStack className="phone">
        <HStack className="status" vAlign="center" gap={1}>
          {m.clock}
          <i />
          <CellSignalFull />
          <WifiHigh />
          <BatteryFull />
        </HStack>
        <HStack className="bot" gap={2} vAlign="center">
          <CaretLeft size={20} />
          <i>
            <Scissors size={22} />
          </i>
          <VStack>
            {m.bot}
            <small>{m.status}</small>
          </VStack>
        </HStack>
        <VStack gap={3} className="chat">
          {m.messages.map((msg, i) => (
            <p key={msg}>
              {i === 4 && <CheckCircle />}
              {msg}
              {i % 2 === 1 && <Checks />}
            </p>
          ))}
        </VStack>
        <HStack className="input" vAlign="center" gap={2}>
          <Paperclip />
          {m.input}
          <Microphone />
        </HStack>
      </VStack>
      <figcaption>
        <i>
          <PaperPlaneTilt size={25} />
        </i>
        <VStack gap={1}>
          <HStack hAlign="between" vAlign="center">
            <b>{m.notification}</b>
            <small>{m.now}</small>
          </HStack>
          <strong>{m.request}</strong>
          {m.client}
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
                <h1>
                  {c.headline[0]} <br />
                  {c.headline[1]} <br />
                  <em>{c.headline[2]}</em>
                </h1>
                <p>{c.intro}</p>
                <HStack className="actions" gap={3} wrap="wrap" vAlign="center">
                  <CTA />
                  <a className="btn outline" href="#examples">
                    {c.more}
                    <ArrowDown />
                  </a>
                </HStack>
                <HStack gap={6} className="benefits" vAlign="center">
                  <b>
                    <Clock />
                    {c.benefits[0]}
                  </b>
                  <b>
                    <Headset />
                    {c.benefits[1]}
                  </b>
                </HStack>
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
          <section className="problems">
            <VStack gap={8} className="wrap">
              <h2>{c.problems}</h2>
              <Grid columns={three} gap={8}>
                {c.pairs.map(([problem, solution], i) => {
                  const Icon = [Chats, Tag, Browser][i];
                  return (
                    <VStack key={problem} gap={3}>
                      <Icon size={34} />
                      <h3>{problem}</h3>
                      <p>
                        <ArrowRight />
                        {solution}
                      </p>
                    </VStack>
                  );
                })}
              </Grid>
            </VStack>
          </section>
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
                  <ChartBar size={28} />
                  {c.report}
                </HStack>
              </VStack>
            </section>
          </Theme>
          <section className="wrap">
            <h2>{c.included}</h2>
            <Grid columns={two} gap={6}>
              {c.lists.map(([title, ...items]) => (
                <VStack key={title} className="card" gap={4}>
                  <h3>{title}</h3>
                  {items.map((text) => (
                    <HStack gap={3} key={text}>
                      <Check />
                      {text}
                    </HStack>
                  ))}
                </VStack>
              ))}
            </Grid>
          </section>
          <section className="wrap" id="examples">
            <h2>{c.examples}</h2>
            <Grid columns={two} gap={6}>
              {c.demos.map(([title, text, img, href]) => (
                <article key={title} className="example">
                  <img loading="lazy" src={img} alt={title} />
                  <small>{c.demo}</small>
                  <VStack gap={3} className="card" align="start">
                    <h3>{title}</h3>
                    <p>{text}</p>
                    {href === "#" ? (
                      <button className="btn outline" disabled>
                        {c.open} · {c.soon}
                      </button>
                    ) : (
                      <a
                        className="btn outline"
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {c.open}
                        <ArrowUpRight />
                      </a>
                    )}
                  </VStack>
                </article>
              ))}
            </Grid>
          </section>
          <section className="wrap" id="price">
            <h2>{c.price}</h2>
            <Grid columns={two} gap={6}>
              {c.options.map(([name, price, text], i) => (
                <VStack
                  gap={4}
                  align="start"
                  key={name}
                  className={"card plan " + (!i ? "selected" : "")}
                >
                  <h3>{name}</h3>
                  <em>{price}</em>
                  <p>{text}</p>
                  {!i && <small>{c.payoff}</small>}
                  <CTA />
                </VStack>
              ))}
            </Grid>
          </section>
          <section className="wrap" id="faq">
            <Grid columns={two} gap={6}>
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
            </Grid>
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
                <h2>{c.final}</h2>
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
createRoot(document.getElementById("root")!).render(<App />);
