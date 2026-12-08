import { ArrowRight, BookOpen, CalendarDays, CheckCheck, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <Link to="/" className="landing-brand"><span className="brand-mark"><GraduationCap size={19} /></span>slate</Link>
        <nav className="landing-links">
          <a href="#about">About</a>
          <Link to="/login">Log in</Link>
          <Link to="/register" className="button button-blue">Create account <ArrowRight size={15} /></Link>
        </nav>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow"><i /> A calmer space to learn</span>
            <h1>Make room<br />for <span>learning.</span></h1>
            <p className="hero-description">Slate brings courses, class schedules, and attendance into one clear space for teachers and students.</p>
            <div className="hero-actions">
              <Link to="/register" className="button button-blue">Get started <ArrowRight size={16} /></Link>
              <Link to="/login" className="text-link">I already have an account</Link>
            </div>
          </div>
          <div className="hero-board" aria-label="Slate learning workspace preview">
            <div className="board-top"><span>SLATE / WORKSPACE</span><span className="board-status"><i /> READY</span></div>
            <div className="board-title">Today, in focus</div>
            <div className="board-row"><span className="board-icon"><BookOpen size={17} /></span><div><strong>Courses</strong><small>One place for every subject</small></div><span className="board-arrow">01</span></div>
            <div className="board-row"><span className="board-icon"><CalendarDays size={17} /></span><div><strong>Class schedule</strong><small>Know what comes next</small></div><span className="board-arrow">02</span></div>
            <div className="board-row"><span className="board-icon"><CheckCheck size={17} /></span><div><strong>Attendance</strong><small>Keep a clear record</small></div><span className="board-arrow">03</span></div>
            <div className="board-index">LESS NOISE. MORE LEARNING.</div>
          </div>
        </section>
        <section className="landing-note" id="about">
          <span className="section-kicker">BUILT FOR THE CLASSROOM</span>
          <h2>Simple tools.<br /><span>Clear headspace.</span></h2>
          <p>Teachers can create courses, plan sessions, and record attendance. Students can find their courses and see their schedule and attendance history.</p>
          <Link to="/register" className="text-link">Set up your Slate account <ArrowRight size={15} /></Link>
        </section>
      </main>
      <footer className="landing-footer"><Link to="/" className="landing-brand"><span className="brand-mark"><GraduationCap size={17} /></span>slate</Link><span>A focused space for teaching and learning.</span></footer>
    </div>
  );
}
