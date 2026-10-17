import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useReminders } from "./hooks/useReminders";
import {
  HomeExplore,
  AboutPage,
  CommunityPage,
  VisitPage,
  NotFoundPage,
  Breadcrumb,
} from "./pages/ChurchPages";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  CalendarDays,
  Clock3,
  MapPin,
  Download,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Heart,
  Music,
  Mic2,
  HandHeart,
  Users,
  Sun,
  Search,
  List,
  LayoutGrid,
  Bookmark,
  X,
  Menu,
  Share2,
  UploadCloud,
  FileSpreadsheet,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Plus,
} from "lucide-react";
import { AnimatedGroup } from "./components/AnimatedGroup";
import "./styles.css";
import "./pages/pages.css";
const GraceField = lazy(() => import("./components/GraceField"));
type Event = {
  id: string;
  date: string;
  time: string;
  time_str: string;
  event: string;
  details: string;
  more_details: string;
};
const ZONE = "Africa/Lagos";
const formatTime = (s: string) =>
  new Date(s).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: ZONE,
  });
const formatDate = (
  s: string,
  opts: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  },
) =>
  new Date(s + "T12:00:00+01:00").toLocaleDateString("en-GB", {
    ...opts,
    timeZone: ZONE,
  });
function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={"brand " + (light ? "light" : "")}
      aria-label="Alheri Baptist Church home"
    >
      <svg viewBox="0 0 48 52" fill="none" aria-hidden="true">
        <path
          d="M24 4v36M12 19h24M24 4C12 10 5 24 6 40M24 4c12 6 19 20 18 36M6 40c7-3 12-1 18 6 6-7 11-9 18-6M24 46v3"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d="M12 29l5 3m19-3-5 3" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <span>
        ALHERI<small>BAPTIST CHURCH</small>
      </span>
    </Link>
  );
}
function EventIcon({ title, ...props }: any) {
  const t = title.toLowerCase();
  const Icon = /praise|worship|choir|music/.test(t)
    ? Music
    : /word|scripture|message/.test(t)
      ? BookOpen
      : /offering|thanksgiving/.test(t)
        ? HandHeart
        : /welcome|family|announcement/.test(t)
          ? Users
          : Heart;
  return <Icon {...props} />;
}
function Modal({
  title,
  onClose,
  children,
  eyebrow = "ALHERI BAPTIST CHURCH",
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  eyebrow?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      old?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="modal-inner"
      >
        <button
          className="icon-button modal-close"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={20} />
        </button>
        <span className="eyebrow">{eyebrow}</span>
        <h2 id="dialog-title">{title}</h2>
        {children}
      </motion.div>
    </dialog>
  );
}
function App() {
  const [events, setEvents] = useState<Event[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [date, setDate] = useState(""),
    [filter, setFilter] = useState("All moments"),
    [view, setView] = useState("list"),
    [query, setQuery] = useState(""),
    [search, setSearch] = useState(false),
    [menu, setMenu] = useState(false),
    [modal, setModal] = useState<string | Event | null>(null),
    [toast, setToast] = useState(""),
    [now, setNow] = useState(Date.now());
  const [sample, setSample] = useState(false);
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("alheri-saved") || "[]");
      return Array.isArray(stored)
        ? stored.filter((x) => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  });
  const reduced = useReducedMotion();
  const routing = useLocation();
  const navigate = useNavigate();
  const reminder = useReminders(events, setToast);
  const reminders = reminder.enabled;
  const toggleReminders = reminder.toggle;
  useEffect(() => {
    setMenu(false);
    setModal(null);
    const names: Record<string, string> = {
      "/": "Welcome",
      "/programme": "Service Programme",
      "/about": "About Alheri",
      "/community": "Our Community",
      "/visit": "Plan Your Visit",
      "/admin/upload": "Staff Workspace",
    };
    document.title = `${names[routing.pathname] || "Page Not Found"} · Alheri Baptist Church`;
  }, [routing.pathname]);
  useEffect(() => {
    if (routing.pathname === "/" && routing.hash === "#programme")
      navigate("/programme", { replace: true });
    else if (routing.pathname === "/" && routing.hash === "#community")
      navigate("/community", { replace: true });
  }, [routing.pathname, routing.hash, navigate]);
  async function load(initial = false) {
    if (initial) setLoading(true);
    try {
      const r = await fetch("/events.json");
      if (!r.ok) throw Error("Unable to load the programme. Please try again.");
      const data = await r.json();
      setSample(r.headers.get("X-Programme-Sample") === "true");
      setEvents(data);
      setError("");
      setDate((current) =>
        data.some((e: Event) => e.date === current)
          ? current
          : data.find((e: Event) => new Date(e.time).getTime() > Date.now())
              ?.date ||
            data[0]?.date ||
            "",
      );
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load(true);
    const id = setInterval(() => {
      load();
      setNow(Date.now());
    }, 30000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(""), 5000);
      return () => clearTimeout(id);
    }
  }, [toast]);
  useEffect(() => {
    try {
      localStorage.setItem("alheri-saved", JSON.stringify(saved));
    } catch {}
  }, [saved]);
  const dates = [...new Set(events.map((e) => e.date))];
  const dayEvents = events.filter((e) => e.date === date);
  const displayed = dayEvents.filter(
    (e) =>
      (filter !== "Saved" || saved.includes(e.id)) &&
      (filter !== "Upcoming" || new Date(e.time).getTime() > now) &&
      (!query ||
        (e.event + " " + e.details)
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  const first = dayEvents[0],
    last = dayEvents.at(-1),
    upcoming = dayEvents.find((e) => new Date(e.time).getTime() > now);
  const ongoing = dayEvents.find(
    (e, i) =>
      new Date(e.time).getTime() <= now &&
      now <
        (dayEvents[i + 1]
          ? new Date(dayEvents[i + 1].time).getTime()
          : new Date(e.time).getTime() + 600000),
  );
  const toggleSave = (id: string) =>
    setSaved((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  function calendar(ev?: Event) {
    const a = ev || first;
    if (!a) return;
    const start = new Date(a.time),
      end = ev
        ? new Date(start.getTime() + 15 * 60000)
        : new Date(new Date(last!.time).getTime() + 10 * 60000);
    const utc = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const esc = (s: string) =>
      s
        .replace(/\\/g, "\\\\")
        .replace(/\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
    const content = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Alheri//Service Programme//EN",
      "BEGIN:VEVENT",
      `UID:${a.id}@alheri-programme`,
      `DTSTAMP:${utc(new Date())}`,
      `DTSTART:${utc(start)}`,
      `DTEND:${utc(end)}`,
      `SUMMARY:${esc(ev ? ev.event : "Sunday service · Alheri Baptist Church")}`,
      `DESCRIPTION:${esc(ev ? ev.details : "Gather in faith. Grow in grace. Join us for our Sunday service.")}`,
      "LOCATION:Alheri Baptist Church",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "alheri-service.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast(
      "Calendar file downloaded. Open it in your calendar app to add the service.",
    );
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(location.origin + "/programme");
      setToast("Programme link copied to your clipboard.");
    } catch {
      setModal("share");
    }
  }
  const openVisitor = () => navigate("/visit");
  const homeHero = (
    <section className="hero" aria-labelledby="hero-title">
      <div
        className="hero-photo"
        role="img"
        aria-label="A congregation with hands raised in worship"
      />
      <div className="hero-shade" />
      <div className="hero-text">
        <AnimatedGroup preset={reduced ? "fade" : "slide"}>
          <div className="hero-eyebrow">
            <span className="tiny-sun">✳</span> FAITH. FAMILY. FELLOWSHIP.
          </div>
          <h1 id="hero-title">
            Gather in faith.
            <br />
            Grow in <em>grace.</em>
          </h1>
          <p>
            One family, united in Christ. Come as you are,
            <br className="desktop-break" /> and find your place in His
            presence.
          </p>
          <div className="hero-actions">
            <Link className="button gold" to="/programme">
              Explore the programme <ArrowUpRight size={17} />
            </Link>
            <button className="hero-secondary" onClick={openVisitor}>
              First time here? <ArrowUpRight size={16} />
            </button>
          </div>
        </AnimatedGroup>
      </div>
      <div className="hero-corner">
        <span className="cross-mark">✦</span>
        <span>
          Better together.
          <br />
          <b>Always in His presence.</b>
        </span>
      </div>
      <span className="hero-side">A HOME FOR EVERY HEART</span>
    </section>
  );
  const serviceInformation = (
    <section className="service-strip" aria-label="Service information">
      <div className="service-main">
        <div className="calendar-tile">
          <span>
            {date
              ? new Date(date + "T12:00")
                  .toLocaleDateString("en", { month: "short" })
                  .toUpperCase()
              : "SUN"}
          </span>
          <strong>{date ? date.slice(-2) : "—"}</strong>
        </div>
        <div>
          <span className="eyebrow">
            {sample ? "SAMPLE SUNDAY GATHERING" : "OUR SUNDAY GATHERING"}
          </span>
          <h3>
            {date
              ? formatDate(date, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })
              : "Sunday service"}
          </h3>
        </div>
      </div>
      <div className="strip-detail">
        <Clock3 size={20} />
        <div>
          <strong>{first ? formatTime(first.time) : "—"}</strong>
          <span>West Africa Time (WAT)</span>
        </div>
      </div>
      <div className="strip-detail location">
        <MapPin size={20} />
        <div>
          <strong>Alheri Baptist Church</strong>
          <span>There’s a place for you here</span>
        </div>
      </div>
      <button
        className="button outline calendar-button"
        onClick={() => calendar()}
        disabled={!first}
      >
        <Plus size={16} /> Add to calendar
      </button>
    </section>
  );
  const programmeContent = (
    <section id="programme" className="programme-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dash" /> THE ORDER OF SERVICE
          </span>
          <h1>
            Every moment, <em>with purpose.</em>
          </h1>
          <p>Follow along, be present, and let’s worship together.</p>
        </div>
        <a
          className="button outline pdf-button"
          href={"/download_pdf" + (date ? "?date=" + date : "")}
        >
          <Download size={16} /> Download programme{" "}
          <span className="file-type">PDF</span>
        </a>
      </div>
      <div className="programme-layout">
        <div className="programme-main">
          <div className="programme-toolbar">
            <div className="tabs" aria-label="Filter programme">
              {["All moments", "Upcoming", "Saved"].map((f) => (
                <button
                  key={f}
                  className={filter === f ? "selected" : ""}
                  onClick={() => setFilter(f)}
                  aria-pressed={filter === f}
                >
                  {f}
                  {f === "All moments" && <span>{dayEvents.length}</span>}
                  {f === "Saved" &&
                    saved.filter((id) => dayEvents.some((e) => e.id === id))
                      .length > 0 && (
                      <span>
                        {
                          saved.filter((id) =>
                            dayEvents.some((e) => e.id === id),
                          ).length
                        }
                      </span>
                    )}
                </button>
              ))}
            </div>
            <div className="view-actions">
              <button
                className={search ? "icon-button active" : "icon-button"}
                aria-label="Search programme"
                aria-expanded={search}
                onClick={() => {
                  setSearch(!search);
                  setQuery("");
                }}
              >
                <Search size={17} />
              </button>
              <span className="divider" />
              <button
                aria-label="List view"
                aria-pressed={view === "list"}
                className={"icon-button " + (view === "list" ? "active" : "")}
                onClick={() => setView("list")}
              >
                <List size={18} />
              </button>
              <button
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={"icon-button " + (view === "grid" ? "active" : "")}
                onClick={() => setView("grid")}
              >
                <LayoutGrid size={16} />
              </button>
            </div>
          </div>
          <AnimatePresence>
            {search && (
              <motion.div
                className="search-field"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <Search size={18} />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find a moment in the service…"
                  aria-label="Search events"
                />
                <button
                  className="icon-button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                >
                  <X size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="schedule-caption">
            <div>
              <span className="status-dot" />
              {ongoing
                ? "SERVICE IN PROGRESS"
                : upcoming
                  ? "SUNDAY SERVICE"
                  : "SERVICE PROGRAMME"}
              <span className="caption-separator">/</span>
              <span>{dayEvents.length} moments of faith</span>
            </div>
            {dates.length > 1 ? (
              <label className="date-picker">
                <span className="sr-only">Choose service date</span>
                <select value={date} onChange={(e) => setDate(e.target.value)}>
                  {dates.map((d) => (
                    <option key={d} value={d}>
                      {formatDate(d, {
                        day: "numeric",
                        month: "short",
                      })}
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} />
              </label>
            ) : (
              <span>ALL TIMES IN WAT</span>
            )}
          </div>
          <div
            className={"event-list " + (view === "grid" ? "grid-view" : "")}
            aria-live="polite"
          >
            {loading ? (
              <div className="loading-state">
                <span className="spinner" /> Preparing the programme…
              </div>
            ) : error ? (
              <div className="empty-state">
                <AlertCircle />
                <h3>Let’s try that again</h3>
                <p>{error}</p>
                <button className="button outline" onClick={() => load(true)}>
                  <RefreshCw size={15} /> Retry
                </button>
              </div>
            ) : displayed.length === 0 ? (
              <div className="empty-state">
                <BookOpen />
                <h3>
                  {filter === "Saved"
                    ? "Your meaningful moments, saved."
                    : filter === "Upcoming"
                      ? "A service to remember."
                      : "No moments found."}
                </h3>
                <p>
                  {filter === "Saved"
                    ? "Tap the bookmark on any moment to keep it here."
                    : filter === "Upcoming"
                      ? "There are no upcoming moments on this date. Explore the full programme."
                      : "Try another search or choose a different filter."}
                </p>
                <button
                  className="text-link"
                  onClick={() => {
                    setFilter("All moments");
                    setQuery("");
                  }}
                >
                  View all moments <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              displayed.map((ev, i) => {
                const idx = dayEvents.indexOf(ev),
                  isCurrent = ongoing?.id === ev.id;
                const duration = dayEvents[idx + 1]
                  ? Math.round(
                      (new Date(dayEvents[idx + 1].time).getTime() -
                        new Date(ev.time).getTime()) /
                        60000,
                    )
                  : null;
                return (
                  <motion.article
                    layout={!reduced}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: Math.min(i * 0.035, 0.2),
                    }}
                    key={ev.id}
                    className={"event-row " + (isCurrent ? "current" : "")}
                  >
                    <div className="event-time">
                      <strong>
                        {formatTime(ev.time).replace(/ AM| PM/, "")}
                      </strong>
                      <span>{formatTime(ev.time).slice(-2)}</span>
                      {duration !== null && <small>{duration} min</small>}
                    </div>
                    <div className="timeline-mark">
                      <div className="event-symbol">
                        <EventIcon
                          title={ev.event}
                          size={20}
                          strokeWidth={1.55}
                        />
                      </div>
                    </div>
                    <button
                      className="event-content"
                      onClick={() => setModal(ev)}
                    >
                      <span className="event-label">
                        {String(idx + 1).padStart(2, "0")} <span> / </span>
                        {isCurrent
                          ? "NOW IN SERVICE"
                          : /word:|message/i.test(ev.event)
                            ? "THE MESSAGE"
                            : "ORDER OF SERVICE"}
                      </span>
                      <h3>{ev.event}</h3>
                      <p>{ev.details}</p>
                    </button>
                    <div className="event-actions">
                      <button
                        className={
                          "icon-button save " +
                          (saved.includes(ev.id) ? "saved" : "")
                        }
                        aria-label={
                          (saved.includes(ev.id) ? "Unsave " : "Save ") +
                          ev.event
                        }
                        aria-pressed={saved.includes(ev.id)}
                        onClick={() => toggleSave(ev.id)}
                      >
                        <Bookmark
                          size={17}
                          fill={saved.includes(ev.id) ? "currentColor" : "none"}
                        />
                      </button>
                      <button
                        className="icon-button event-arrow"
                        onClick={() => setModal(ev)}
                        aria-label={"View details for " + ev.event}
                      >
                        <ArrowUpRight size={18} />
                      </button>
                    </div>
                  </motion.article>
                );
              })
            )}
          </div>
          <div className="programme-footnote">
            <span>
              <RefreshCw size={12} /> Programme updates automatically
            </span>
            <button onClick={share}>
              Share with a friend <Share2 size={13} />
            </button>
          </div>
        </div>
        <aside className="programme-aside">
          <div className="verse-card">
            <Suspense fallback={null}>
              <GraceField />
            </Suspense>
            <div className="verse-content">
              <div className="verse-top">
                <BookOpen size={19} strokeWidth={1.3} />
                <span>A WORD FOR YOUR WEEK</span>
                <span>✦</span>
              </div>
              <span className="quote-mark">“</span>
              <blockquote>
                Let all that you do
                <br />
                be done in <em>love.</em>
              </blockquote>
              <span className="verse-line" />
              <p>1 CORINTHIANS 16:14</p>
            </div>
          </div>
          <div className="welcome-card">
            <div className="small-icon">
              <Heart size={21} strokeWidth={1.4} />
            </div>
            <span className="mini-label">NEW TO THE FAMILY?</span>
            <h3>You belong here.</h3>
            <p>
              Whether it’s your first Sunday or your hundredth, there’s a place
              for you at Alheri.
            </p>
            <button className="text-link" onClick={openVisitor}>
              Let’s make you feel at home <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="reminder-card">
            <span className="small-icon">
              <Bell size={19} />
            </span>
            <div>
              <h4>Be present. We’ll remind you.</h4>
              <p>Get a nudge before each moment.</p>
            </div>
            <button
              className={"toggle " + (reminders ? "on" : "")}
              role="switch"
              aria-checked={reminders}
              aria-label="Service reminders"
              onClick={toggleReminders}
            >
              <span />
            </button>
          </div>
          <p className="reminder-note">
            Reminders stay active across every page while the app is open.
          </p>
          <button
            className="notification-more"
            onClick={() => setModal("notifications")}
          >
            Sound & notification settings <ArrowUpRight size={13} />
          </button>
        </aside>
      </div>
    </section>
  );
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#page-content">
        Skip to content
      </a>
      <div className="site-shell">
        <header className="site-header">
          <Logo />
          <nav
            id="primary-navigation"
            className={menu ? "main-nav open" : "main-nav"}
            aria-label="Main navigation"
          >
            {[
              { to: "/", label: "Home" },
              { to: "/programme", label: "Programme" },
              { to: "/about", label: "About" },
              { to: "/community", label: "Community" },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMenu(false)}
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        className="nav-active-pill"
                        layoutId="nav-active-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 34,
                        }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
            <Link
              className="mobile-visit-link"
              to="/visit"
              onClick={() => setMenu(false)}
            >
              Plan your visit <ArrowUpRight size={14} />
            </Link>
          </nav>
          <div className="header-actions">
            <button
              className={"notification-button " + (reminders ? "enabled" : "")}
              aria-label="Notification settings"
              aria-expanded={modal === "notifications"}
              onClick={() => setModal("notifications")}
            >
              <Bell size={18} />
              {reminders && <span className="notification-dot" />}
            </button>
            <NavLink className="button header-cta" to="/visit">
              Plan your visit <ArrowUpRight size={16} />
            </NavLink>
            <button
              className="icon-button mobile-menu"
              onClick={() => setMenu(!menu)}
              aria-label="Toggle navigation"
              aria-expanded={menu}
              aria-controls="primary-navigation"
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </header>
        <AnimatePresence
          mode="wait"
          initial={false}
          onExitComplete={() =>
            window.scrollTo({ top: 0, behavior: "instant" })
          }
        >
          <motion.div
            key={routing.pathname}
            className="route-page"
            initial={{ opacity: 0, y: reduced ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -8 }}
            transition={{
              duration: reduced ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            onAnimationComplete={() => {
              document
                .querySelector<HTMLElement>("#page-content")
                ?.focus({ preventScroll: true });
            }}
          >
            <Routes location={routing}>
              <Route
                path="/"
                element={
                  <main id="page-content" tabIndex={-1} className="home-page">
                    {homeHero}
                    {serviceInformation}
                    <HomeExplore />
                  </main>
                }
              />
              <Route
                path="/programme"
                element={
                  <main
                    id="page-content"
                    tabIndex={-1}
                    className="programme-page"
                  >
                    <Breadcrumb current="Programme" />
                    {programmeContent}
                    <div className="programme-calendar-strip">
                      {serviceInformation}
                    </div>
                  </main>
                }
              />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route
                path="/visit"
                element={
                  <VisitPage
                    dateLabel={
                      date
                        ? formatDate(date, {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          })
                        : ""
                    }
                    timeLabel={first ? formatTime(first.time) : ""}
                    sample={sample}
                    hasService={!!first}
                    onCalendar={() => calendar()}
                  />
                }
              />
              <Route
                path="/admin/upload"
                element={
                  <Admin
                    onPublished={() => {
                      load();
                      setToast("Your programme has been published.");
                    }}
                  />
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
        <footer>
          <div className="footer-main">
            <Logo />
            <p>Rooted in Christ. Growing in love.</p>
            <div>
              <Link to="/programme">Programme</Link>
              <Link to="/about">Our church</Link>
              <Link to="/community">Community</Link>
              <Link to="/admin/upload">
                Staff / Admin <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} Alheri Baptist Church. All are
              welcome.
            </span>
            <span>
              Made for fellowship. <Heart size={12} />
            </span>
          </div>
        </footer>
      </div>
      <AnimatePresence>
        {toast && modal !== "notifications" && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <CheckCircle2 size={19} />
            <span>{toast}</span>
            <button
              onClick={() => setToast("")}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {modal && typeof modal === "object" && (
        <Modal
          title={modal.event}
          eyebrow="A MOMENT IN HIS PRESENCE"
          onClose={() => setModal(null)}
        >
          <div className="modal-meta">
            <span>
              <CalendarDays size={16} />
              {formatDate(modal.date, { day: "numeric", month: "long" })}
            </span>
            <span>
              <Clock3 size={16} />
              {formatTime(modal.time)} WAT
            </span>
          </div>
          <p className="modal-lead">{modal.details}</p>
          {modal.more_details && (
            <div className="detail-note">
              <BookOpen size={20} />
              <p>{modal.more_details}</p>
            </div>
          )}
          <div className="modal-actions">
            <button
              className="button dark"
              onClick={() => toggleSave(modal.id)}
            >
              <Bookmark
                size={16}
                fill={saved.includes(modal.id) ? "currentColor" : "none"}
              />
              {saved.includes(modal.id) ? "Moment saved" : "Save this moment"}
            </button>
            <button className="button outline" onClick={() => calendar(modal)}>
              <Plus size={16} /> Add to calendar
            </button>
          </div>
        </Modal>
      )}
      {modal === "notifications" && (
        <Modal
          title="Stay in the moment."
          eyebrow="YOUR SERVICE REMINDERS"
          onClose={() => setModal(null)}
        >
          <p className="modal-lead">
            A gentle nudge, five minutes before each moment. Your reminders
            follow you across every page.
          </p>
          <div className={"reminder-status " + (reminders ? "is-on" : "")}>
            <span className="status-dot" />
            {reminders
              ? "Reminders are active"
              : reminder.permission === "denied"
                ? "Notifications are blocked"
                : reminder.permission === "unsupported"
                  ? "Browser notifications unavailable"
                  : "Reminders are off"}
          </div>
          <div className="notification-setting">
            <span>
              <strong>Service notifications</strong>
              <small>Allow browser notifications for this device.</small>
            </span>
            <button
              className={"toggle " + (reminders ? "on" : "")}
              role="switch"
              aria-checked={reminders}
              aria-label="Service notifications"
              onClick={toggleReminders}
            >
              <span />
            </button>
          </div>
          <div className="notification-setting">
            <span>
              <strong>A gentle sound</strong>
              <small>Optional two-note ping with each reminder.</small>
            </span>
            <button
              className={"toggle " + (reminder.sound ? "on" : "")}
              role="switch"
              aria-checked={reminder.sound}
              aria-label="Notification sound"
              onClick={reminder.toggleSound}
            >
              <span />
            </button>
          </div>
          <button
            className="button dark full test-ping"
            onClick={reminder.test}
          >
            <Bell size={16} /> Test notification ping
          </button>
          {toast && (
            <p className="settings-feedback" role="status">
              {toast}
            </p>
          )}
          <div className="notification-help">
            <BookOpen size={17} />
            <p>
              Keep the app open. These are browser reminders, not background
              push notifications. Sound follows your device’s volume and browser
              settings.
              {reminder.sound && !reminder.audioReady
                ? " After a page reload, tap Test notification ping to activate sound again."
                : ""}
              {reminder.permission === "denied"
                ? " To enable notifications, allow them in your browser’s site settings."
                : ""}
            </p>
          </div>
        </Modal>
      )}
      {modal === "share" && (
        <Modal
          title="Share the Sunday programme"
          onClose={() => setModal(null)}
        >
          <p>Copy this link and send it to a friend.</p>
          <input
            className="share-input"
            readOnly
            value={location.origin + "/programme"}
            onFocus={(e) => e.target.select()}
          />
        </Modal>
      )}
    </MotionConfig>
  );
}
function Admin({ onPublished }: { onPublished: () => void }) {
  const [file, setFile] = useState<File | null>(null),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [success, setSuccess] = useState(false),
    [csrf, setCsrf] = useState(""),
    [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    fetch("/api/session")
      .then((r) => r.json())
      .then((d) => setCsrf(d.csrf))
      .catch(() =>
        setNotice("Could not start a secure session. Refresh and try again."),
      );
  }, []);
  function choose(f?: File) {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".xlsx")) {
      setSuccess(false);
      setNotice("Please choose an Excel workbook in .xlsx format.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setSuccess(false);
      setNotice("Choose a file smaller than 5 MB.");
      return;
    }
    setFile(f);
    setNotice("");
    setSuccess(false);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setNotice("Choose a programme workbook before publishing.");
      return;
    }
    setBusy(true);
    setNotice("");
    setSuccess(false);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("password", password);
      const r = await fetch("/api/upload", {
        method: "POST",
        headers: { "X-CSRF-Token": csrf },
        body: form,
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error || "Upload failed. Please try again.");
      setSuccess(true);
      setNotice(data.message);
      setPassword("");
      setFile(null);
      if (input.current) input.current.value = "";
      onPublished();
    } catch (err: any) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-page" id="page-content" tabIndex={-1}>
      <Link className="text-link" to="/programme">
        ← Back to the programme
      </Link>
      <div className="section-heading">
        <div>
          <span className="eyebrow">THE SUNDAY WORKSPACE</span>
          <h1>
            A little preparation.
            <br />
            <em>A meaningful gathering.</em>
          </h1>
          <p>
            Keep your church family in the moment with an up-to-date programme.
          </p>
        </div>
        <span className="admin-badge">
          <LockKeyhole size={15} /> ADMIN ACCESS
        </span>
      </div>
      <div className="admin-grid">
        <form className="upload-panel" onSubmit={submit}>
          <div className="panel-heading">
            <span className="small-icon">
              <UploadCloud size={23} />
            </span>
            <div>
              <h2>Publish a programme</h2>
              <p>One workbook. Every moment, in order.</p>
            </div>
          </div>
          {notice && (
            <div
              className={"form-notice " + (success ? "success" : "")}
              role={success ? "status" : "alert"}
            >
              {success ? <CheckCircle2 size={19} /> : <AlertCircle size={19} />}
              <span>
                {notice}
                {success && <Link to="/programme">View the programme →</Link>}
              </span>
            </div>
          )}
          <label className="field-label" htmlFor="password">
            Admin password
          </label>
          <div className="password-field">
            <LockKeyhole size={18} />
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your admin password"
              autoComplete="current-password"
            />
          </div>
          <label className="field-label" htmlFor="workbook">
            Programme workbook
          </label>
          <div
            role="button"
            tabIndex={0}
            aria-label="Choose Excel programme workbook"
            className={"drop-zone " + (drag ? "dragging" : "")}
            onClick={() => input.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                input.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              choose(e.dataTransfer.files[0]);
            }}
          >
            <span className="upload-icon">
              {file ? <FileSpreadsheet size={29} /> : <UploadCloud size={29} />}
            </span>
            <strong>
              {file ? file.name : "Drop your Excel workbook here"}
            </strong>
            <p>
              {file
                ? `${(file.size / 1024).toFixed(1)} KB · Ready to publish`
                : "or click to browse your files"}
            </p>
            <small>.XLSX FILES ONLY · UP TO 5 MB</small>
          </div>
          <input
            className="sr-only"
            id="workbook"
            ref={input}
            type="file"
            accept=".xlsx"
            tabIndex={-1}
            onChange={(e) => choose(e.target.files?.[0])}
          />
          <div className="upload-warning">
            <AlertCircle size={16} />
            <p>
              Publishing replaces the current programme. Invalid workbooks won’t
              change your existing service.
            </p>
          </div>
          <div className="upload-actions">
            <button
              className="button dark"
              type="submit"
              disabled={busy || !csrf}
            >
              {busy ? (
                <>
                  <span className="spinner" /> Publishing…
                </>
              ) : (
                <>
                  Publish programme <ArrowUpRight size={16} />
                </>
              )}
            </button>
            <button
              className="button outline"
              type="button"
              disabled={busy}
              onClick={() => {
                setFile(null);
                setPassword("");
                setNotice("");
                if (input.current) input.current.value = "";
              }}
            >
              Reset
            </button>
          </div>
        </form>
        <aside className="admin-help">
          <div className="template-card">
            <FileSpreadsheet size={28} strokeWidth={1.2} />
            <span className="eyebrow">START WITH THE RIGHT FORMAT</span>
            <h3>
              A simple template.
              <br />A smoother Sunday.
            </h3>
            <p>
              Download a ready-to-use Excel workbook and fill in your service
              moments.
            </p>
            <a href="/download_template" className="button outline">
              <Download size={16} /> Download template
            </a>
          </div>
          <div className="workbook-guide">
            <h3>Your workbook checklist</h3>
            {[
              "Date — YYYY-MM-DD",
              "Time — HH:MM, in West Africa Time",
              "Event — a clear title for the moment",
              "Details — a short description",
              "More details — optional extra context",
            ].map((s) => (
              <p key={s}>
                <Check size={15} />
                {s}
              </p>
            ))}
            <small>
              Events are sorted by date and time. The public programme refreshes
              automatically every 30 seconds.
            </small>
          </div>
        </aside>
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
