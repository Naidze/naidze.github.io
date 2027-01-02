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
    title: "Watts Next: a personal AI cycling and running coach",
    lede:
      "An adaptive training plan that lives on top of Intervals.icu. It plans the weeks, checks how recovered you are " +
      "each morning and changes the day's workout to match. No race in mind? It suggests a workout a day instead. Riders sign in with their own Intervals.icu account.",
    previewUrl: "naidzinavicius.dev/portfolio/watts-next",
    highlights: [
      "Builds a periodised plan (base, build, peak, taper) toward a goal event or FTP target, around the rider's own strength-training days. Cycling or running: run plans for 5K to marathon, with pace or heart-rate targets.",
      "No power meter needed: rides can go by heart rate, on the calendar and in the score. With power only on an indoor trainer, one tap switches a ride between watts inside and heart rate outside. Any single ride can go by heart rate too.",
      "No watch or ring needed: without sleep and heart rate data, a morning check-in on how you slept and feel sets how ready you are. Get a watch later and its data counts by itself.",
      "New to all this? Setup asks if the rider knows their FTP and zones. If not, the first workouts go by feel, a short test finds the numbers and one tap sets the zones, then a zone check asks if they feel right. Sixteen short lessons, for cycling or running, explain the words on the way and what HRV, resting heart rate, sleep debt and readiness really mean, each with something to try, such as sliders and charts to tap, and three quick questions. After them comes practice: read your own last ride, choose the workout for a situation, build a week and guess the zone.",
      "A setup guide walks new riders through it all: connecting Garmin, Wahoo, MyWhoosh, Zwift and other devices step by step, their numbers, the two optional keys and the phone app, with a tick on what's done. Settings then lists the connected devices and apps, what each one sends and gets, and when it last did.",
      "Adapts every morning: reads HRV, resting heart rate, sleep and form from Intervals.icu, plus Body Battery, sleep stages and stress straight from Garmin for riders who sign in there, then eases, swaps or keeps today's session. Sleep debt has a three-week graph that says if the rider is catching up or building it up. A morning check-in can put an eased ride back, or offer a longer one on a great day. Rather not ride? One tap swaps the day for a run, strength or mobility, and one more brings the ride back.",
      "A calendar by month, 14 days, week or day: what's planned, done and missed, with each week's hours and TSS. Drag a workout to move it, tap a day to add one, and change or delete the ones from the library or other apps in place.",
      "Works without a plan too: pick your sports, days and share of runs, and get one suggested ride or run a day, based on readiness and the last two weeks. Setup is filled in from the last 90 days of training.",
      "Today follows the day: recovery and a check-in in the morning, the workout as one big graph before the ride with how many carbs to take, and the result after it.",
      "A season simulator answers what if: take time off, skip a week, add a ride or change the hours, and see race-day fitness and form move before applying it, with undo.",
      "An athlete profile for cycling and running: strengths and weak spots from best power or best pace, estimated race times for runners, and a key ride a month that can train the weak spot.",
      "Strength, mobility and physio beside the rides: 36 strength and 22 mobility sessions, with foam rolling, a gym ball or a medicine ball too, from a few minutes to an hour, fitted to the equipment at home or in the gym. After a workout and on rest days, Today offers a short one that fits. The plan can fill strength days itself, or leave them to the rider's own coach.",
      "A realistic 3D athlete, a man or a woman, shows all 135 exercises, stretches, ball and foam rolling moves in motion, with the equipment and from any side. A muscles view lights up what is working, and a Glow view draws it all in blue light. Your pick is saved for all your devices.",
      "A follow-along screen runs the session set by set, with timers and pause. It remembers the weights, says when to go up, and adds the sets to the Intervals.icu activity.",
      "Scores each finished ride against the planned workout from its power stream, fairly for efforts cut short, then debriefs it: the moments that mattered pinned on the graph, rep by rep, time in power and heart-rate zones, next to the last ride like it, with a trophy for the best power in months. Keeps the Intervals.icu calendar in sync. Gym, physio and unplanned runs get their own cards with heart-rate graphs, runs with a pace line too, and the rider picks which one was the strength session. Any session can be shared as an Instagram Story sticker, and this year or any past one plays as a full-screen story that ends with your rider type.",
      "An AI coach answers questions and moves, skips or builds rides and runs through checked tools: it can shift the recovery week, pick a strength or mobility session, or turn a whiteboard photo into a workout or a strength session with every exercise recognised, always as a preview the rider saves.",
      "The coach remembers: injuries, work, likes and gear it hears about in chat go on an About you page, drawn as a 3D map you can turn and tap, and it reads them before every answer.",
      "Thirteen kinds of phone notification, each with its own switch: morning readiness, a reminder at the hour you pick, your score minutes after a ride, a missed workout and where it still fits, milestones and more. What belongs together goes in one message, sent by the Worker itself with Web Push.",
      "Progress shows fitness and form, training status (VO2max, FTP, threshold heart rate), weekly load, and weight with its trend, W/kg and body fat.",
      "Open to other riders: sign in with Intervals.icu, the owner approves each rider, and every rider's data is kept apart and their access encrypted.",
      "Runs on free tiers: two free AI models on Workers AI, Gemma 4 and Llama 4 Scout, take over from each other when one is slow or busy. Riders who want a sharper coach can add their own Anthropic key for Claude Haiku 5.5 and see what it costs them each month.",
      "A library of about 270 structured rides and 150 runs, with zone-coloured graphs, as a list or a grid.",
      "Heart-rate zones to the rider's taste: a 3, 5 or 7 zone model, with every limit editable and saved to Intervals.icu too.",
      "Made for the phone: pages open at once from copies the service worker keeps, a floating tab bar shrinks as you scroll, with tabs each rider can choose, and a side menu on desktop.",
    ],
    stack: ["Cloudflare Workers", "Workers KV", "Workers AI", "Web Push", "three.js", "Intervals.icu API + OAuth", "Garmin", "Claude API", "TypeScript", "Hono JSX", "Tailwind CSS"],
    note:
      "The demo is the real app's pages, rendered with a made-up rider and sample data. Click around Today, Plan, Calendar, " +
      "Workouts, Progress, Readiness, Athlete profile, About you, Coach and Settings, open the After tab on Today to see a finished ride, or switch to the version without a plan at the top; buttons show what they would do, and the Coach answers its suggested " +
      "questions, builds a sample run and turns a photo into a sample ride, then a strength session. For strength, open Workouts, pick Strength, and turn the athlete or press Start.",
    repo: { name: "Naidze/watts-next", url: "https://github.com/Naidze/watts-next" },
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
