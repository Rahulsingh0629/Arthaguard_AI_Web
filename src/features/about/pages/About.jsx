import Navbar from "../../dashboard/components/Navbar";
import Footer from "../../dashboard/components/Footer";
import "./about.css";

export default function About() {
  return (
    <div className="about-layout">
      <Navbar />
      <main className="about-content">
        <section className="about-hero">
          <h1>About ArthaGuard</h1>
          <p>
            ArthaGuard is your AI-powered investing workspace for Indian markets.
            Track holdings, monitor movers, scan setups, and get advisory plans in
            one place.
          </p>
        </section>

        <section className="about-grid">
          <article className="about-card">
            <h2>What You Can Do</h2>
            <ul>
              <li>Track portfolio value and risk profile in real time.</li>
              <li>Review top movers and stock-level market data.</li>
              <li>Use scanner + AI chat for quick decision support.</li>
              <li>Generate advisory plans with scenario projections.</li>
            </ul>
          </article>
          <article className="about-card">
            <h2>Design Principles</h2>
            <ul>
              <li>Simple workflow from market discovery to action.</li>
              <li>Readable data cards for fast decision-making.</li>
              <li>Actionable insights over generic financial jargon.</li>
              <li>Privacy-first local preferences for user profile settings.</li>
            </ul>
          </article>
          <article className="about-card">
            <h2>Disclaimer</h2>
            <p>
              ArthaGuard provides educational insights and planning support. This
              is not investment advice or guaranteed return guidance. Always
              perform your own research before investing.
            </p>
          </article>
        </section>
      </main>
      <Footer />
    </div>
  );
}
