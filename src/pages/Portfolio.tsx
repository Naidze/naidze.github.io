import "./Portfolio.less";

type Project = {
  slug: string;
  title: string;
  lede: string;
  previewUrl: string;
  highlights: string[];
  stack: string[];
  note: string;
  // Public repos get a link; private ones are only named.
  repo: { name: string; url?: string };
};

const projects: Project[] = [
  {
    slug: "watts-next",
    title: "Watts Next: a personal AI cycling coach",
    lede:
      "An adaptive training plan that lives on top of Intervals.icu. It plans the weeks, checks how recovered you are " +
      "each morning and changes the day's ride to match.",
    previewUrl: "naidzinavicius.dev/portfolio/watts-next",
    highlights: [
      "Builds a periodised plan (base, build, peak, taper) toward a goal event or FTP target, around the rider's own strength-training days.",
      "Adapts every morning: reads HRV, resting heart rate, sleep and form from Intervals.icu and Garmin, then eases, swaps or keeps today's ride.",
      "Scores each finished ride against the planned workout from its power stream, and keeps the Intervals.icu calendar in sync.",
      "An AI coach (Gemini, with Cloudflare Workers AI as backup) explains the plan and can move, skip or build rides through checked tools.",
      "A library of about 190 structured workouts with zone-coloured power graphs.",
    ],
    stack: ["Cloudflare Workers", "Workers KV", "Intervals.icu API", "Garmin", "Gemini", "Workers AI", "Vanilla JS"],
    note:
      "The demo is the real app's pages, rendered with a made-up rider and sample data. Click around Today, Plan, " +
      "Workouts, Progress and Coach; buttons show what they would do, and the Coach answers its suggested questions.",
    repo: { name: "Naidze/intervals-icu-mcp", url: "https://github.com/Naidze/intervals-icu-mcp" },
  },
  {
    slug: "fantasy-hoops",
    title: "Fantasy Hoops: a daily NBA fantasy game",
    lede:
      "A browser game where you pick five real NBA players under a budget every day and score points from their " +
      "real box scores. I built it with Benas Nekrošius and three other university teammates as a semester project; " +
      "Benas and I then carried it on to a public release, and I finished it as my bachelor project.",
    previewUrl: "naidzinavicius.dev/portfolio/fantasy-hoops",
    highlights: [
      "Semester project with Benas and three other teammates at university (five of us, agile): the lineup page, leaderboards, player stats tables and charts, friends, and daily jobs that scored the games.",
      "Public release about a year later, built with Benas: a redesign, an installable PWA, and performance and SEO work. Shared with friends, it had up to 12 people playing every day.",
      "My bachelor project: tournaments (head-to-head matchups or one-for-all eliminations), achievements, faster nightly jobs and test coverage.",
      "A price formula based on fantasy points per game, so the five best players never fit the 300K budget together.",
      "Paused, not abandoned, after we both joined KAYAK.",
    ],
    stack: ["React", "Redux", "Material UI", "ASP.NET Core", "Entity Framework", "SQL Server", "Hangfire", "Docker"],
    note:
      "The demo is the original 2021 React client running in your browser. Its API answers from a made-up league: real " +
      "team names, invented players, users and box scores. Pick a lineup, open a player card, browse the leaderboards " +
      "and the tournaments; buttons that would save something explain what they would do.",
    repo: { name: "Fantasy-Hoops/fantasy-hoops", url: "https://github.com/Fantasy-Hoops/fantasy-hoops" },
  },
];

function Portfolio() {
  return (
    <section className="portfolio">
      <h1 className="page-heading">Portfolio</h1>

      {projects.map((project) => {
        const demo = `/portfolio/${project.slug}/`;
        return (
          <article className="project" key={project.slug}>
            <header className="project-head">
              <div>
                <h2 className="project-title">{project.title}</h2>
                <p className="project-lede">{project.lede}</p>
              </div>
              <a className="project-cta" href={demo}>
                Open the demo →
              </a>
            </header>

            <a className="project-preview" href={demo} aria-label={`Open the ${project.title.split(":")[0]} demo`}>
              <span className="preview-bar">
                <span className="code-dot"></span>
                <span className="code-dot"></span>
                <span className="code-dot"></span>
                <span className="preview-url">{project.previewUrl}</span>
              </span>
              <iframe src={demo} title={`${project.title.split(":")[0]} demo preview`} loading="lazy" tabIndex={-1}></iframe>
            </a>

            <ul className="project-points">
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <ul className="project-stack" aria-label="Built with">
              {project.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <p className="project-note">{project.note}</p>

            <p className="project-repo">
              Source:{" "}
              {project.repo.url ? (
                <a href={project.repo.url} target="_blank" rel="noreferrer">
                  github.com/{project.repo.name} ↗
                </a>
              ) : (
                <>
                  <code>{project.repo.name}</code> (private repository)
                </>
              )}
            </p>
          </article>
        );
      })}
    </section>
  );
}

export default Portfolio;
