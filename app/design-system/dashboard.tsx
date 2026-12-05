import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { FieldExamples } from "./fields";
import { Icon, VertexMark, type IconName } from "./icons";
import styles from "./dashboard.module.css";

const primaryColors = [
  ["Primary 700", "#0F172A"], ["Primary 600", "#1E293B"], ["Primary 500", "#334155"],
  ["Primary 400", "#64748B"], ["Primary 300", "#94A3B8"],
];

const neutralColors = [
  ["Neutral 900", "#0B0B0C"], ["Neutral 700", "#27272A"], ["Neutral 500", "#71717A"],
  ["Neutral 300", "#D4D4D8"], ["Neutral 200", "#E5E7EB"], ["Neutral 100", "#F3F4F6"],
  ["White", "#FFFFFF"],
];

const typeScale = [
  ["Display 1", "Playfair Display", "48 / 56", "Bold", "Page titles"],
  ["Display 2", "Playfair Display", "36 / 44", "Bold", "Section titles"],
  ["Heading 1", "Inter", "28 / 36", "Semi Bold", "Card titles"],
  ["Heading 2", "Inter", "22 / 30", "Semi Bold", "Sub section"],
  ["Heading 3", "Inter", "18 / 26", "Medium", "Small titles"],
  ["Body Large", "Inter", "16 / 24", "Regular", "Body copy"],
  ["Body", "Inter", "14 / 20", "Regular", "Supporting text"],
  ["Small", "Inter", "12 / 16", "Regular", "Captions, meta"],
];

const spaces = [
  [4, "0.25rem"], [8, "0.5rem"], [12, "0.75rem"], [16, "1rem"], [24, "1.5rem"],
  [32, "2rem"], [40, "2.5rem"], [48, "3rem"], [64, "4rem"],
];

const radii = [["4px", "xs"], ["8px", "sm"], ["12px", "md"], ["16px", "lg"], ["24px", "xl"], ["Full", "circle"]];
const shadows = [
  ["Sm", "0 1px 2px 0", "rgba(15, 23, 42, 0.06)"],
  ["Md", "0 4px 12px -2px", "rgba(15, 23, 42, 0.08)"],
  ["Lg", "0 12px 24px -4px", "rgba(15, 23, 42, 0.10)"],
  ["Xl", "0 20px 40px -8px", "rgba(15, 23, 42, 0.12)"],
];

const outlineIcons: IconName[] = ["bell", "search", "play", "document", "bookmark", "clock", "user", "right"];
const filledIcons: IconName[] = ["bell", "search", "play", "document", "bars", "clock", "user", "right"];
const buttons: { variant: string; label: string; icon?: IconName }[] = [
  { variant: "Primary", label: "Get Started" },
  { variant: "Secondary", label: "Explore" },
  { variant: "Tertiary", label: "View Lesson", icon: "external" },
  { variant: "Text", label: "Watch Video", icon: "play" },
];

const principles: { icon: IconName; title: string; text: string }[] = [
  { icon: "eye", title: "Clarity First", text: "Every element should communicate clearly." },
  { icon: "grid", title: "Consistency", text: "Use components and patterns consistently across the platform." },
  { icon: "target", title: "Focus & Calm", text: "Remove noise and help learners focus on what matters." },
  { icon: "accessibility", title: "Accessible", text: "Design with accessibility and inclusivity in mind." },
];

function Panel({ number, title, className, children }: {
  number: string;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`vertex-surface ${styles.panel} ${className ?? ""}`} aria-labelledby={`panel-${number}`}>
      <h2 className={styles.panelTitle} id={`panel-${number}`}>
        <span aria-hidden="true">{number}</span>{title}
      </h2>
      {children}
    </section>
  );
}

function Brand() {
  return <span className={styles.brand}><VertexMark />Vertex</span>;
}

function Palette({ name, colors }: { name: string; colors: string[][] }) {
  return (
    <div className={styles.palette}>
      <h3>{name}</h3>
      <ul className={styles.swatches}>
        {colors.map(([label, hex]) => (
          <li key={label}>
            <span className={styles.swatch} style={{ "--swatch": `var(--vertex-${label.toLowerCase().replace(" ", "-")})` } as CSSProperties} />
            <strong>{label}</strong>
            <span>{hex}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Specs({ title, items }: { title: string; items: string[] }) {
  return (
    <div className={styles.specs}>
      <h3>{title}</h3>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  );
}

function ButtonExamples() {
  return (
    <table className={styles.buttons} aria-label="Button variants and states">
      <thead><tr><td />{buttons.map(({ variant }) => <th key={variant} scope="col">{variant}</th>)}</tr></thead>
      <tbody>
        {["Default", "Hover", "Disabled"].map((state) => (
          <tr key={state}>
            <th scope="row">{state}</th>
            {buttons.map(({ variant, label, icon }) => (
              <td key={variant}>
                <button type="button" disabled={state === "Disabled"} data-preview={state.toLowerCase()}
                  className={`vertex-button vertex-button--specimen vertex-button--${variant.toLowerCase()}`}>
                  {label}{icon && <Icon name={icon} />}
                </button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Badge({ children, neutral = false }: { children: ReactNode; neutral?: boolean }) {
  return <span className={`vertex-badge${neutral ? " vertex-badge--neutral" : ""}`}>{children}</span>;
}

function Card({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.cardExample}>
      <p>{label}</p>
      <article className={`vertex-surface ${styles.card}`}>{children}</article>
    </div>
  );
}

function CardExamples() {
  return (
    <div className={styles.cards}>
      <Card label="Course Card">
        <div className={styles.cardHeading}>
          <span className={styles.nextMark} aria-hidden="true">N</span>
          <div><h3>Next.js for Production</h3><p>Build scalable, high-performance web applications with Next.js.</p></div>
        </div>
        <footer className={styles.courseMeta}>
          <span><Icon name="bars" />Intermediate</span>
          <span><Icon name="clock" />18h 24m</span>
          <span><Icon name="document" />12 modules</span>
        </footer>
      </Card>
      <Card label="Lesson Card (Video)">
        <div><Badge>Video</Badge><h3>Data Fetching in Server Components</h3>
          <p>Learn how to fetch data on the server using async/await and Next.js best practices.</p></div>
        <footer><span>Lesson 5.1 ・ 12:45</span><span className={styles.cardAction}><Icon name="play" />Watch from 12:45</span></footer>
      </Card>
      <Card label="Lesson Card (Lesson)">
        <div><Badge>Lesson</Badge><h3>Data Fetching &amp; Caching</h3>
          <p>Explore different data fetching methods in Next.js and how to cache and revalidate data for optimal performance.</p></div>
        <footer><span>Module 5</span><span className={styles.cardAction}>View lesson <Icon name="external" /></span></footer>
      </Card>
      <Card label="Resource Card">
        <div className={styles.cardHeading}>
          <Icon name="document" />
          <div><h3>Caching and Revalidation Guide</h3><p>Deep dive into Next.js caching strategies.</p></div>
        </div>
        <footer><span>PDF ・ 1.2 MB</span><span className={styles.cardAction}><Icon name="external" /></span></footer>
      </Card>
    </div>
  );
}

export function DesignSystem() {
  return (
    <div className={styles.dashboard}>
      <div className={styles.backdrop} aria-hidden="true" />
      <header className={`vertex-surface ${styles.header}`}>
        <Brand />
        <div className={styles.headerItems}><span>Courses</span><span>My Learning</span></div>
        <div className={styles.account}>
          <span role="img" aria-label="Notifications"><Icon name="bell" /></span>
          <Image src="/vertex/avatar.webp" alt="Example profile avatar" width={44} height={44} />
        </div>
      </header>

      <main className={styles.grid}>
        <div className={styles.introRow}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Design System</p>
            <h1>Design System</h1>
            <p>A unified design language for Vertex learning platform. Clean, modern and focused on clarity, consistency and intuitive learning experiences.</p>
            <div className={styles.version}><span>Version 1.0</span><span aria-hidden="true">•</span><time dateTime="2025-05">May 2025</time></div>
          </div>
          <Panel number="01" title="Colors" className={styles.colors}>
            <Palette name="Primary" colors={primaryColors} />
            <Palette name="Neutral" colors={neutralColors} />
          </Panel>
        </div>

        <div className={styles.typeRow}>
          <Panel number="02" title="Typography" className={styles.typography}>
            <div className={styles.fontExamples}>
              <div><span aria-hidden="true">Aa</span><div><h3>Playfair Display</h3><p>Elegant <b>•</b> Readable <b>•</b> Timeless</p></div></div>
              <div><span aria-hidden="true">Aa</span><div><h3>Inter</h3><p>Clean <b>•</b> Modern <b>•</b> Highly legible</p></div></div>
            </div>
          </Panel>
          <Panel number="03" title="Type Scale">
            <div className={styles.typeScroll} tabIndex={0} role="region" aria-label="Type scale table">
              <table className={styles.typeScale}>
                <thead><tr>{["Style", "Font", "Size / Line Height", "Weight", "Use"].map((heading) => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
                <tbody>{typeScale.map(([style, ...values]) => <tr key={style}><th scope="row">{style}</th>{values.map((value) => <td key={value}>{value}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </Panel>
        </div>

        <div className={styles.tokensRow}>
          <Panel number="04" title="Spacing System" className={styles.spacing}>
            <p>Base unit: 4px</p>
            <ul className={styles.spaces}>
              {spaces.map(([size, rem]) => (
                <li key={size}>
                  <span aria-hidden="true" style={{ "--space": `var(--vertex-space-${size})` } as CSSProperties} />
                  <strong>{size}</strong><small>({rem})</small>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel number="05" title="Radius & Shadows" className={styles.radiusShadows}>
            <h3>Radius</h3>
            <ul className={styles.radii}>
              {radii.map(([size, name]) => (
                <li key={name}><span aria-hidden="true" style={{ borderRadius: `var(--vertex-radius-${name})` }} />{size}<small>({name})</small></li>
              ))}
            </ul>
            <h3>Shadows</h3>
            <ul className={styles.shadows}>
              {shadows.map(([name, dimensions, color]) => (
                <li key={name} style={{ boxShadow: `var(--vertex-shadow-${name.toLowerCase()})` }}><strong>{name}</strong><span>{dimensions}</span><span>{color}</span></li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className={styles.controlsRow}>
          <Panel number="06" title="Icons" className={styles.icons}>
            <h3>Outline Style</h3>
            <ul className={styles.iconStrip}>{outlineIcons.map((name) => <li key={name} aria-label={name}><Icon name={name} /></li>)}</ul>
            <h3>Filled Style</h3>
            <ul className={styles.iconStrip}>{filledIcons.map((name) => <li key={name} aria-label={name}><Icon name={name} solid /></li>)}</ul>
            <Specs title="Icon Specs" items={["24×24px grid", "2px stroke width (outline)", "Rounded line caps", "Consistent optical balance"]} />
          </Panel>
          <Panel number="07" title="Buttons" className={styles.buttonPanel}>
            <ButtonExamples />
            <Specs title="Button Specs" items={["Height: 44px (default)", "Padding: 0 16px (lg), 0 12px (md)", "Radius: 12px", "Font: Inter Medium (14–16px)"]} />
          </Panel>
          <Panel number="08" title="Inputs" className={styles.inputPanel}>
            <FieldExamples />
            <Specs title="Field Specs" items={["Height: 44px", "Radius: 12px", "Border: 1px solid #E5E7EB", "Padding: 0 16px", "Focus: Border color #94A3B8"]} />
          </Panel>
        </div>

        <div className={styles.signalsRow}>
          <Panel number="09" title="Badges / Tags">
            <div className={styles.badges}>{["Video", "Lesson", "Popular"].map((label) => <div key={label}><p>{label}</p><Badge neutral={label === "Lesson"}>{label}</Badge></div>)}</div>
          </Panel>
          <Panel number="10" title="Status / Indicators">
            <ul className={styles.statuses}>
              <li><Icon name="loading" />In Progress</li><li><Icon name="check" />Completed</li>
              <li><Icon name="play" solid />Now Playing</li><li><Icon name="lock" />Locked</li>
            </ul>
          </Panel>
          <Panel number="11" title="Progress Bar">
            <div className={styles.progress}>
              <progress className="vertex-progress" value={35} max={100} aria-label="Completion" />
              <span><strong>35%</strong> complete</span>
            </div>
          </Panel>
        </div>

        <Panel number="12" title="Cards" className={styles.cardsPanel}><CardExamples /></Panel>

        <Panel number="13" title="Navigation" className={styles.navigation}>
          <div className={styles.navigationItems}>
            <div className={styles.navSample}><Brand /><span aria-current="page">Courses</span><span>My Learning</span></div>
            <div className={styles.breadcrumbs}>
              <h3>Breadcrumbs</h3>
              <ol><li>All Courses</li><li><Icon name="right" />Next.js for Production</li><li aria-current="page"><Icon name="right" />Data Fetching &amp; Caching</li></ol>
            </div>
            <div className={styles.pagination}>
              <h3>Pagination</h3>
              <ol>
                <li aria-label="Previous page"><Icon name="left" /></li><li aria-current="page">1</li>
                <li>2</li><li>3</li><li>…</li><li>8</li><li aria-label="Next page"><Icon name="right" /></li>
              </ol>
            </div>
          </div>
        </Panel>

        <Panel number="14" title="Principles" className={styles.principles}>
          <ul>{principles.map(({ icon, title, text }) => <li key={title}><Icon name={icon} /><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul>
        </Panel>
      </main>
    </div>
  );
}
