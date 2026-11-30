import "./Portfolio.less";

const DEMO = "/portfolio/watts-next/";

const highlights = [
  "Builds a periodised plan (base, build, peak, taper) toward a goal event or FTP target, around the rider's own strength-training days.",
  "Adapts every morning: reads HRV, resting heart rate, sleep and form from Intervals.icu and Garmin, then eases, swaps or keeps today's ride.",
  "Scores each finished ride against the planned workout from its power stream, and keeps the Intervals.icu calendar in sync.",
  "An AI coach (Gemini, with Cloudflare Workers AI as backup) explains the plan and can move, skip or build rides through checked tools.",
  "A library of about 190 structured workouts with zone-coloured power graphs.",
];

const stack = ["Cloudflare Workers", "Workers KV", "Intervals.icu API", "Garmin", "Gemini", "Workers AI", "Vanilla JS"];

function Portfolio() {
  return (
    <section className="portfolio">
      <h1 className="page-heading">Portfolio</h1>

      <article className="project">
        <header className="project-head">
          <div>
            <h2 className="project-title">Watts Next: a personal AI cycling coach</h2>
            <p className="project-lede">
              An adaptive training plan that lives on top of Intervals.icu. It plans the weeks, checks how recovered you are
              each morning and changes the day's ride to match.
            </p>
          </div>
          <a className="project-cta" href={DEMO}>
            Open the demo →
          </a>
        </header>

        <a className="project-preview" href={DEMO} aria-label="Open the Watts Next demo">
          <span className="preview-bar">
            <span className="code-dot"></span>
            <span className="code-dot"></span>
            <span className="code-dot"></span>
            <span className="preview-url">naidzinavicius.dev/portfolio/watts-next</span>
          </span>
          <iframe src={DEMO} title="Watts Next demo preview" loading="lazy" tabIndex={-1}></iframe>
        </a>

        <ul className="project-points">
          {highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <ul className="project-stack" aria-label="Built with">
          {stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>

        <p className="project-note">
          The demo is the real app's pages, rendered with a made-up rider and sample data. Click around Today, Plan,
          Workouts, Progress and Coach; buttons show what they would do, and the Coach answers its suggested questions.
        </p>
      </article>
    </section>
  );
}

export default Portfolio;
