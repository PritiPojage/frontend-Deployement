import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <section className="footer-brand" aria-label="About TravelGuru">
          <h2><span aria-hidden="true">✈</span> TravelGuru</h2>
          <p>
            Curated journeys, unforgettable destinations, and travel stories
            to inspire your next adventure.
          </p>
        </section>

        <nav className="footer-links" aria-label="Footer navigation">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/destinations">Destinations</Link>
        </nav>

        <section className="footer-contact">
          <h3>Get in touch</h3>
          <a href="mailto:hello@travelguru.com">hello@travelguru.com</a>
          <a href="tel:+919876543210">+91 98765 43210</a>
          <div className="footer-social" aria-label="Social media">
            <a href="#instagram" aria-label="Instagram">ig</a>
            <a href="#facebook" aria-label="Facebook">f</a>
            <a href="#twitter" aria-label="X / Twitter">x</a>
          </div>
        </section>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 TravelGuru. All rights reserved.</p>
        <p>Made for your next journey.</p>
      </div>
    </footer>
  );
}
export default Footer;