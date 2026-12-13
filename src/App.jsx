import { useEffect, useState } from "react";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "Interiors", label: "Interiors" },
  { id: "Identity", label: "Identity" },
  { id: "Landscape", label: "Landscape" },
];

const FACTS = [
  ["Projects", "48"],
  ["Cities", "11"],
  ["Studio", "6"],
];

const STEPS = [
  ["Walk the site", "We start on the ground: light, noise, the way people already move through a room."],
  ["Edit, don’t add", "Materials stay honest. We specify fewer things and let them do more of the work."],
  ["Stay through opening", "A place isn’t finished at the drawing. We remain until it is actually in use."],
];

function NotFound() {
  useEffect(() => {
    document.title = "Page not found — Meridian";
  }, []);

  return (
    <main className="missing">
      <p className="eyebrow">404</p>
      <h1>This page wandered off.</h1>
      <p className="lede">The path you asked for isn’t part of the studio site.</p>
      <a className="button" href="/">Back to Meridian</a>
    </main>
  );
}

function WorkSection() {
  const [category, setCategory] = useState("all");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("Loading work…");

  useEffect(() => {
    const controller = new AbortController();
    const query = category === "all" ? "" : `?category=${encodeURIComponent(category)}`;
    setStatus("Loading work…");

    fetch(`/api/work${query}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("The studio list didn’t load.");
        return response.json();
      })
      .then((data) => {
        setItems(data.items);
        setStatus("");
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setItems([]);
        setStatus(error.message);
      });

    return () => controller.abort();
  }, [category]);

  return (
    <section id="work" className="panel">
      <div className="section-head">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2>Recent commissions</h2>
        </div>
        <div className="filters" role="tablist" aria-label="Filter work">
          {CATEGORIES.map((item) => {
            const selected = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={selected ? "chip is-active" : "chip"}
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid" aria-live="polite">
        {items.map((item) => (
          <article className="project" key={item.id}>
            <div className={`swatch swatch-${item.id}`} aria-hidden="true">
              <span>{item.category}</span>
            </div>
            <div className="project-body">
              <h3>{item.title}</h3>
              <p className="meta">{item.place} · {item.year}</p>
              <p>{item.summary}</p>
            </div>
          </article>
        ))}
      </div>
      {status ? <p className="status">{status}</p> : null}
    </section>
  );
}

function ContactForm() {
  const [fields, setFields] = useState({ name: "", email: "", message: "" });
  const [invalid, setInvalid] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sending, setSending] = useState(false);

  function update(event) {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setInvalid({});
    setError("");
    setSuccess("");
    setSending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await response.json();

      if (!response.ok) {
        setInvalid(data.errors || {});
        const first = data.errors ? Object.values(data.errors)[0] : "";
        setError(first || data.error || "Check the form and try again.");
        return;
      }

      setFields({ name: "", email: "", message: "" });
      setSuccess(data.reply);
    } catch {
      setError("The note didn’t send. Try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form id="start" className="card" noValidate onSubmit={onSubmit}>
      <h3>Start a project</h3>
      <p className="form-note">This form stays on your machine. Nothing is emailed.</p>
      <label>
        Name
        <input
          name="name"
          type="text"
          autoComplete="name"
          required
          value={fields.name}
          onChange={update}
          className={invalid.name ? "is-invalid" : undefined}
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          value={fields.email}
          onChange={update}
          className={invalid.email ? "is-invalid" : undefined}
        />
      </label>
      <label>
        What are you making?
        <textarea
          name="message"
          rows="4"
          required
          value={fields.message}
          onChange={update}
          className={invalid.message ? "is-invalid" : undefined}
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button className="button" type="submit" disabled={sending}>
        {sending ? "Sending…" : "Send the note"}
      </button>
      {success ? <p className="form-success">{success}</p> : null}
    </form>
  );
}

function Home() {
  useEffect(() => {
    document.title = "Meridian — Studio for places";
  }, []);

  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <header className="top">
        <a className="mark" href="#top">Meridian</a>
        <nav>
          <a href="#work">Work</a>
          <a href="#approach">Approach</a>
          <a href="#visit">Visit</a>
        </nav>
        <a className="text-link" href="#start">Start a project</a>
      </header>
      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Brooklyn · Est. 2014</p>
            <h1>A demo website</h1>
            <p className="lede">
              We design rooms, gardens, and identities for people who want a place
              to feel settled — not styled.
            </p>
            <div className="hero-actions">
              <a className="button" href="#work">View the work</a>
              <a className="button button-quiet" href="#start">Write to us</a>
            </div>
          </div>
          <dl className="facts">
            {FACTS.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <WorkSection />

        <section id="approach" className="panel split">
          <div>
            <p className="eyebrow">Approach</p>
            <h2>Measure twice. Leave the grain.</h2>
          </div>
          <ol className="steps">
            {STEPS.map(([title, body]) => (
              <li key={title}>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="visit" className="panel visit">
          <div>
            <p className="eyebrow">Visit</p>
            <h2>The studio is open Thursday afternoons.</h2>
            <address>
              18 Jay Street, Suite 4<br />
              Brooklyn, New York<br />
              hello@meridian.studio
            </address>
          </div>
          <ContactForm />
        </section>
      </main>
      <footer>
        <span>Meridian Studio</span>
        <span>A React demo · nothing here is a real business</span>
      </footer>
    </>
  );
}

export default function App() {
  if (window.location.pathname !== "/") return <NotFound />;
  return <Home />;
}
