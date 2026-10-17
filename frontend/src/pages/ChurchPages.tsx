import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Heart,
  BookOpen,
  Users,
  Music,
  HandHeart,
  Sun,
  Plus,
  Minus,
  Check,
  MapPin,
  Clock3,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
export function Breadcrumb({ current }: { current: string }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}
export function HomeExplore() {
  return (
    <section className="home-explore" aria-labelledby="explore-title">
      <Reveal className="home-explore-heading">
        <div>
          <span className="eyebrow">YOUR NEXT STEP</span>
          <h2 id="explore-title">
            A little closer to <em>home.</em>
          </h2>
        </div>
        <p>
          Discover Alheri, find your people,
          <br />
          or simply come and be with us.
        </p>
      </Reveal>
      <div className="home-links">
        {[
          {
            to: "/about",
            number: "01",
            icon: BookOpen,
            title: "Get to know Alheri",
            text: "The faith at our heart. The love we share.",
          },
          {
            to: "/community",
            number: "02",
            icon: Users,
            title: "Find your people",
            text: "Faith grows when we walk together.",
          },
          {
            to: "/visit",
            number: "03",
            icon: Heart,
            title: "Make yourself at home",
            text: "Everything you need for your first Sunday.",
          },
        ].map((card, i) => (
          <Reveal key={card.to} delay={i * 0.08}>
            <Link to={card.to} className="home-link">
              <div className="home-link-top">
                <card.icon size={24} strokeWidth={1.3} />
                <span>{card.number}</span>
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <span className="home-link-arrow">
                <ArrowUpRight size={22} />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
export function AboutPage() {
  return (
    <main id="page-content" tabIndex={-1} className="editorial-page">
      <Breadcrumb current="About Alheri" />
      <section className="about-intro">
        <Reveal className="editorial-copy">
          <span className="eyebrow">
            <span className="eyebrow-dash" /> OUR HEART, OUR HOME
          </span>
          <h1>
            Rooted in Christ.
            <br />
            Growing in <em>love.</em>
          </h1>
          <p className="page-lead">
            Church is more than a place we go.
            <br />
            It’s a family we grow with.
          </p>
          <p>
            At Alheri Baptist Church, we gather around faith in Christ, the
            truth of His Word, and the joy of life together. There’s room to ask
            questions, to find encouragement, and to take your next step in
            faith.
          </p>
          <Link to="/visit" className="button dark">
            Come and meet us <ArrowUpRight size={16} />
          </Link>
        </Reveal>
        <Reveal className="about-image-wrap" delay={0.12}>
          <div className="about-arch">
            <img
              src="/static/images/gathering.jpg"
              alt="Illustrative photograph of a congregation worshipping together"
            />
            <div className="image-wash" />
          </div>
          <div className="arch-caption">
            <span className="orbit-sun" aria-hidden="true">
              ✳
            </span>
            <span>
              MANY STORIES.
              <br />
              <b>ONE FAMILY IN CHRIST.</b>
            </span>
          </div>
          <span className="photo-note">
            An illustration of the worship we share.
          </span>
        </Reveal>
      </section>
      <section className="values-section">
        <Reveal className="values-heading">
          <span className="eyebrow">WHAT BRINGS US TOGETHER</span>
          <h2>
            Faith that shapes <em>everyday life.</em>
          </h2>
        </Reveal>
        <div className="values-grid">
          {[
            {
              icon: BookOpen,
              title: "Rooted in the Word",
              text: "We turn to Scripture for truth, encouragement, and direction in our daily walk with God.",
            },
            {
              icon: Heart,
              title: "Known by our love",
              text: "A warm welcome, a listening ear, a helping hand. Small acts of love make a family.",
            },
            {
              icon: HandHeart,
              title: "Faith in action",
              text: "Our worship continues beyond Sunday as we look for ways to care, give, and serve.",
            },
          ].map((v, i) => (
            <Reveal key={v.title} delay={i * 0.09}>
              <article className="value-item">
                <span className="value-number">0{i + 1}</span>
                <v.icon size={27} strokeWidth={1.3} />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <Reveal className="statement-band">
        <span>“</span>
        <blockquote>
          Let all that you do be done in <em>love.</em>
        </blockquote>
        <p>1 CORINTHIANS 16:14</p>
      </Reveal>
      <Reveal className="page-next">
        <div>
          <span className="eyebrow">THERE’S MORE TO DISCOVER</span>
          <h3>Find a place to grow.</h3>
        </div>
        <Link to="/community" className="button outline">
          Explore our community <ArrowRight size={16} />
        </Link>
      </Reveal>
    </main>
  );
}
const opportunities = [
  {
    id: "worship",
    icon: Music,
    number: "01",
    title: "Worship together.",
    subtitle: "MANY VOICES. ONE HEART.",
    text: "Lift your voice. Quiet your heart. Make space for God in the company of others.",
    detail:
      "Our Sunday programme includes prayer, praise, Scripture, and the Word. You don’t need to know every song or every step. Join in as you feel comfortable, and let the service guide you.",
    link: "/programme",
    action: "Explore the programme",
  },
  {
    id: "grow",
    icon: BookOpen,
    number: "02",
    title: "Grow together.",
    subtitle: "FAITH IS A SHARED JOURNEY.",
    text: "Ask honest questions, share what you’re learning, and encourage someone along the way.",
    detail:
      "Looking for opportunities to learn and connect beyond the service? Speak with a church team member on Sunday about the current groups and gatherings that may be right for you.",
    link: "/visit",
    action: "Plan a Sunday visit",
  },
  {
    id: "serve",
    icon: HandHeart,
    number: "03",
    title: "Serve together.",
    subtitle: "SMALL ACTS. LASTING LOVE.",
    text: "Bring your gifts, your time, and your willingness. Start with a simple act of kindness.",
    detail:
      "Interested in helping? Introduce yourself to an usher or church team member after the service. They can share current needs and explain how to get involved. No experience is needed to start a conversation.",
    link: "/visit",
    action: "Take your first step",
  },
];
export function CommunityPage() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <main id="page-content" tabIndex={-1} className="editorial-page">
      <Breadcrumb current="Community" />
      <Reveal className="community-page-intro">
        <span className="eyebrow">LIFE IS BETTER TOGETHER</span>
        <h1>
          You have a place.
          <br />
          You have <em>people.</em>
        </h1>
        <p>
          More than a familiar face on Sunday.
          <br />A family to walk with through the everyday.
        </p>
        <span className="community-orbit" aria-hidden="true">
          <Users size={60} strokeWidth={0.9} />
          <i>✦</i>
        </span>
      </Reveal>
      <section className="opportunity-grid" aria-label="Ways to connect">
        {opportunities.map((o, i) => (
          <Reveal key={o.id} delay={i * 0.1}>
            <article
              className={
                "opportunity-card " + (open === o.id ? "expanded" : "")
              }
            >
              <div className="opportunity-top">
                <o.icon size={30} strokeWidth={1.2} />
                <span>{o.number}</span>
              </div>
              <span className="eyebrow">{o.subtitle}</span>
              <h2>{o.title}</h2>
              <p>{o.text}</p>
              <button
                className="opportunity-toggle"
                aria-expanded={open === o.id}
                aria-controls={"opportunity-" + o.id}
                onClick={() => setOpen(open === o.id ? null : o.id)}
              >
                {open === o.id ? "A little less" : "Find your next step"}
                {open === o.id ? <Minus size={17} /> : <Plus size={17} />}
              </button>
              <AnimatePresence initial={false}>
                {open === o.id && (
                  <motion.div
                    id={"opportunity-" + o.id}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="opportunity-detail"
                  >
                    <p>{o.detail}</p>
                    <Link to={o.link} className="text-link">
                      {o.action}
                      <ArrowUpRight size={15} />
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          </Reveal>
        ))}
      </section>
      <Reveal className="community-invitation">
        <div className="invitation-image">
          <img
            src="/static/images/gathering.jpg"
            alt="Illustrative worship gathering"
            loading="lazy"
          />
        </div>
        <div>
          <span className="eyebrow">IT STARTS WITH HELLO</span>
          <h2>
            Come for a Sunday.
            <br />
            Stay for the <em>family.</em>
          </h2>
          <p>
            You don’t need an introduction or a perfect story. Come as you are,
            and say hello to someone from the welcome team.
          </p>
          <Link to="/visit" className="button dark">
            Plan your first visit <ArrowUpRight size={16} />
          </Link>
        </div>
      </Reveal>
      <p className="community-information">
        <Users size={16} /> Ask the church team about current groups, serving
        opportunities, and meeting times.
      </p>
    </main>
  );
}
const faqs = [
  {
    question: "What should I wear?",
    answer:
      "Come dressed comfortably. There is no need to buy something special for your visit; we look forward to welcoming you as you are.",
  },
  {
    question: "What happens during the service?",
    answer:
      "Expect prayer, worship, Scripture, and an encouraging message. The programme page lists each moment and its start time so you can follow along.",
  },
  {
    question: "Can I come with my family?",
    answer:
      "You are welcome to come together. Please speak with the welcome team about current arrangements for children and any specific needs before the service.",
  },
  {
    question: "Where is the church, and is it accessible?",
    answer:
      "A confirmed address and accessibility information have not yet been added to this website. Please confirm these with the church team before travelling. We do not want to send you to an unverified location.",
  },
];
export function VisitPage({
  dateLabel,
  timeLabel,
  sample,
  hasService,
  onCalendar,
}: {
  dateLabel: string;
  timeLabel: string;
  sample: boolean;
  hasService: boolean;
  onCalendar: () => void;
}) {
  const [faq, setFaq] = useState<number | null>(0);
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      const v = JSON.parse(
        localStorage.getItem("alheri-visit-checklist") || "[]",
      );
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  });
  const toggle = (s: string) => {
    const next = checked.includes(s)
      ? checked.filter((v) => v !== s)
      : [...checked, s];
    setChecked(next);
    try {
      localStorage.setItem("alheri-visit-checklist", JSON.stringify(next));
    } catch {}
  };
  return (
    <main id="page-content" tabIndex={-1} className="editorial-page">
      <Breadcrumb current="Plan your visit" />
      <Reveal className="visit-heading">
        <span className="eyebrow">YOUR FIRST SUNDAY AT ALHERI</span>
        <h1>
          A new place.
          <br />A warm <em>welcome.</em>
        </h1>
        <p>
          You don’t have to have it all figured out.
          <br />
          Just come as you are. We’ll take it from there.
        </p>
        <span className="visit-doodle" aria-hidden="true">
          <Heart size={77} strokeWidth={0.8} />
          <span>
            there’s room
            <br />
            for you.
          </span>
        </span>
      </Reveal>
      <div className="visit-layout">
        <div>
          <Reveal>
            <section className="first-steps">
              <h2>
                A Sunday, <em>made simple.</em>
              </h2>
              {[
                {
                  icon: Sun,
                  title: "Arrive a little early",
                  text: "Give yourself time to settle in, meet someone, and find a seat before the service begins.",
                },
                {
                  icon: Users,
                  title: "Say hello to an usher",
                  text: "Let the welcome team know it’s your first time. Ask any questions you have—we’re glad you’re here.",
                },
                {
                  icon: Music,
                  title: "Make yourself at home",
                  text: "Join in with the worship, listen, reflect, and follow along with the programme. There’s no pressure to know what comes next.",
                },
              ].map((item, i) => (
                <div className="first-step" key={item.title}>
                  <span className="step-index">0{i + 1}</span>
                  <span className="step-icon">
                    <item.icon size={22} strokeWidth={1.3} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </section>
          </Reveal>
          <Reveal className="faq-section">
            <span className="eyebrow">A FEW THINGS YOU MIGHT BE WONDERING</span>
            <h2>
              Before you <em>arrive.</em>
            </h2>
            <div>
              {faqs.map((item, i) => (
                <div className="faq-item" key={item.question}>
                  <h3>
                    <button
                      id={"faq-button-" + i}
                      aria-expanded={faq === i}
                      aria-controls={"faq-" + i}
                      onClick={() => setFaq(faq === i ? null : i)}
                    >
                      {item.question}
                      <motion.span animate={{ rotate: faq === i ? 45 : 0 }}>
                        <Plus size={19} />
                      </motion.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {faq === i && (
                      <motion.div
                        id={"faq-" + i}
                        role="region"
                        aria-labelledby={"faq-button-" + i}
                        className="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <p>{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
        <aside>
          <Reveal className="visit-service-card" delay={0.12}>
            <CalendarDays size={29} strokeWidth={1.3} />
            <span className="eyebrow">
              {sample
                ? "SAMPLE SERVICE · CONFIRM BEFORE VISITING"
                : "THE SUNDAY GATHERING"}
            </span>
            <h2>{dateLabel || "Join us on Sunday"}</h2>
            <div className="visit-time">
              <Clock3 size={17} />
              {timeLabel || "See the programme"}{" "}
              <small>{hasService ? "WAT" : ""}</small>
            </div>
            <button
              className="button gold full"
              onClick={onCalendar}
              disabled={!hasService}
            >
              <Plus size={16} /> Add to calendar
            </button>
            <Link to="/programme" className="service-card-link">
              View the full programme <ArrowUpRight size={16} />
            </Link>
            <div className="location-note">
              <MapPin size={18} />
              <p>
                Alheri Baptist Church
                <br />
                <span>
                  Confirm the address with the church team before travelling.
                </span>
              </p>
            </div>
          </Reveal>
          <Reveal className="visit-checklist" delay={0.18}>
            <span className="eyebrow">A LITTLE PEACE OF MIND</span>
            <h3>Your Sunday checklist</h3>
            {[
              "Check the service time",
              "Confirm the church address",
              "Plan to arrive a little early",
            ].map((item) => (
              <button
                key={item}
                onClick={() => toggle(item)}
                aria-pressed={checked.includes(item)}
                className={checked.includes(item) ? "checked" : ""}
              >
                <span className="check-box">
                  {checked.includes(item) && <Check size={13} />}
                </span>
                {item}
              </button>
            ))}
            <p>
              {checked.length === 3 ? (
                <>
                  <CheckCircle2 size={14} /> You’re ready for your next step.
                </>
              ) : (
                "Just for you. Saved on this browser."
              )}
            </p>
          </Reveal>
        </aside>
      </div>
    </main>
  );
}
export function NotFoundPage() {
  return (
    <main id="page-content" tabIndex={-1} className="not-found">
      <span className="eyebrow">A DIFFERENT PATH</span>
      <h1>
        Let’s find your
        <br />
        way <em>home.</em>
      </h1>
      <p>This page isn’t part of our website.</p>
      <Link to="/" className="button dark">
        Back to home <ArrowRight size={16} />
      </Link>
    </main>
  );
}
