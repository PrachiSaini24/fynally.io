/* ==============
   THEME TOGGLE
   ============== */
(function initTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("theme");
  if (saved === "dark") root.classList.add("dark");
  if (btn) {
    const sync = () => btn.setAttribute("aria-pressed", root.classList.contains("dark") ? "true" : "false");
    sync();
    btn.addEventListener("click", () => {
      root.classList.toggle("dark");
      localStorage.setItem("theme", root.classList.contains("dark") ? "dark" : "light");
      sync();
    });
  }
})();

/* ======================
   ACCESSIBILITY HELPERS
   ====================== */
// Make cards reveal on keyboard focus as well (not just hover)
document.querySelectorAll(".card").forEach(card => {
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const href = card.getAttribute("href");
      if (href) window.location.href = href;
    }
  });
});

/* ==================
   GSAP ANIMATIONS
   ================== */
(function initGSAP() {
  if (!window.gsap) return; // safety
  gsap.registerPlugin(window.ScrollTrigger || {});
  const prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Page fade-in
  if (!prefersReduce) {
    gsap.from("header", { y: -40, opacity: 0, duration: 0.6, ease: "power2.out" });
    gsap.from("section", { opacity: 0, y: 20, duration: 0.7, ease: "power2.out", delay: 0.1 });
  }

  // Animate cards on scroll
  const cards = document.querySelectorAll(".card");
  cards.forEach((card, i) => {
    if (prefersReduce) return;
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: "top 85%" },
      y: 24,
      opacity: 0,
      duration: 0.6,
      delay: 0.05 * i,
      ease: "power2.out",
    });
  });
})();




/* ==================
   SIMPLE FETCH HELP
   ================== */
async function safeFetch(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.statusText);
    return await res.json();
  } catch (e) {
    console.warn("Fetch failed, using fallback:", url, e);
    return null;
  }
}

/* ==========================
   PAGE-SPECIFIC POPULATION
   ========================== */
(async function hydratePage() {
  const page = document.body.dataset.page;

  if (page === "student") {
    // Use JSONPlaceholder posts as “resources”
    const data = await safeFetch("https://jsonplaceholder.typicode.com/posts?_limit=6");
    const fallback = [
      { title: "Math Notes: Calculus Basics", body: "Derivatives, integrals, and problem sets." },
      { title: "Physics Guide: Mechanics", body: "Newton’s laws with examples and diagrams." },
      { title: "CS Cheatsheet: JS 101", body: "Variables, loops, functions—quick refresher." },
      { title: "English: Essay Templates", body: "Clear structures and grammar tips." },
      { title: "Aptitude Prep Pack", body: "Quantitative questions with solutions." },
      { title: "Communication Skills", body: "Intro to public speaking & resumes." },
    ];
    const list = data || fallback;
    const container = document.getElementById("student-resources");
    container.innerHTML = list.map((item, i) => `
      <article class="card bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-2xl transition focus-within:shadow-2xl"
               role="article" aria-labelledby="res-${i}">
        <h2 id="res-${i}" class="text-xl font-semibold mb-2">${item.title}</h2>
        <p class="mb-4 text-gray-600 dark:text-slate-300">${item.body}</p>
        <a href="#" class="inline-block text-indigo-700 dark:text-indigo-300 font-semibold" aria-label="Download ${item.title}">
          Download →
        </a>
      </article>
    `).join("");
  }

  if (page === "learning") {
    // DummyJSON products as “courses”
   const courses = [
  {
    title: "📚 Online Courses",
    desc: "Access top courses in technology, business, and design with certifications to boost your career profile."
  },
  {
    title: "🎯 Skill Challenges",
    desc: "Practice through coding challenges, quizzes, and hackathons to sharpen your skills in a fun way."
  },
  {
    title: "🤝 Mentorship",
    desc: "Connect with mentors for personalized guidance, feedback, and career support at every stage."
  }
];

const courseList = document.getElementById("course-list");

// 🔥 No styling changed, only inner text replaced
courseList.innerHTML = courses.map(c => `
  <div>
    <h3>${c.title}</h3>
    <p>${c.desc}</p>
  </div>
`).join("");

  }

  if (page === "internships") {
    // JSONPlaceholder users as “internships”
    const data = await safeFetch("https://jsonplaceholder.typicode.com/users");
    const items = (data || []).slice(0, 6);
    const fallback = [
      { name: "Web Dev Intern", company: { name: "Acme Tech" }, address: { city: "Remote" }, email: "apply@acme.io" },
      { name: "UI/UX Intern", company: { name: "Pixel Labs" }, address: { city: "Remote" }, email: "hr@pixel.com" },
      { name: "Data Intern", company: { name: "Insightly" }, address: { city: "Remote" }, email: "careers@insightly.ai" },
      { name: "Marketing Intern", company: { name: "BrightBuzz" }, address: { city: "Remote" }, email: "join@brightbuzz.co" },
      { name: "QA Intern", company: { name: "BugZero" }, address: { city: "Remote" }, email: "jobs@bugzero.dev" },
      { name: "DevOps Intern", company: { name: "Cloudy" }, address: { city: "Remote" }, email: "work@cloudy.dev" },
    ];
    const list = items.length ? items.map(u => ({
      title: `${u.company?.bs?.split(" ")[0]?.toUpperCase() || "Tech"} Intern`,
      company: u.company?.name || "Company",
      city: u.address?.city || "Remote",
      email: u.email || "apply@example.com",
    })) : fallback.map(f => ({
      title: f.name, company: f.company.name, city: f.address.city, email: f.email
    }));
    const container = document.getElementById("internship-list");
    container.innerHTML = list.map((j, i) => `
      <article class="card bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-2xl transition"
               aria-labelledby="intern-${i}">
        <h2 id="intern-${i}" class="text-xl font-semibold mb-1">${j.title}</h2>
        <p class="text-sm opacity-80 mb-4">${j.company} • ${j.city}</p>
        <div class="flex items-center gap-3">
          <a href="mailto:${j.email}" class="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700">Apply</a>
          <button class="px-4 py-2 rounded-full border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Save ${j.title}">
            Save
          </button>
        </div>
      </article>
    `).join("");
  }

  if (page === "employment") {
    // JSONPlaceholder todos as “jobs”
    const data = await safeFetch("https://jsonplaceholder.typicode.com/todos?_limit=8");
    const list = data || [
      { title: "Software Engineer — Frontend", completed: false },
      { title: "Business Analyst — Junior", completed: false },
      { title: "QA Engineer — Manual", completed: true },
      { title: "Customer Success Associate", completed: false },
      { title: "Data Analyst — Entry", completed: false },
      { title: "DevOps Associate", completed: false },
      { title: "Product Intern → Grad Role", completed: false },
      { title: "Support Engineer", completed: true },
    ];
    const container = document.getElementById("job-list");
    container.innerHTML = list.map((job, i) => `
      <article class="card bg-gradient-to-br from-emerald-100 to-green-50 dark:from-slate-800 dark:to-slate-800 rounded-xl shadow-lg p-6 hover:shadow-2xl transition"
               aria-labelledby="job-${i}">
        <h2 id="job-${i}" class="text-xl font-semibold mb-2">${job.title}</h2>
        <p class="mb-4 text-gray-700 dark:text-slate-300">Type: ${job.completed ? "Closed" : "Open"}</p>
        <div class="flex items-center gap-3">
          <a href="#" class="bg-emerald-600 text-white px-4 py-2 rounded-full hover:bg-emerald-700">View</a>
          <button class="px-4 py-2 rounded-full border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Save ${job.title}">
            Save
          </button>
        </div>
      </article>
    `).join("");
  }
})();


const themeToggle = document.getElementById("theme-toggle");
const body = document.body;

themeToggle.addEventListener("click", () => {
  if (body.classList.contains("dark")) {
    body.classList.remove("dark");
    body.classList.add("light-theme"); // pastel aesthetic light mode
    themeToggle.setAttribute("aria-pressed", "false");
  } else if (body.classList.contains("light-theme")) {
    body.classList.remove("light-theme");
    body.classList.add("dark");
    themeToggle.setAttribute("aria-pressed", "true");
  } else {
    body.classList.add("light-theme");
    themeToggle.setAttribute("aria-pressed", "false");
  }
});
