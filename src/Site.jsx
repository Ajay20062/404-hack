import React from 'react';
import { Link } from 'react-router-dom';
import { Masthead } from './components/Masthead.jsx';
import { Footer } from './components/Footer.jsx';

/** The plain station pages: home, schedule, about. */
export function Site({ title, children, nav }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Masthead soundOn={false} onToggleSound={() => { }} />
      <main className="site" id="main">
        <h1>{title}</h1>
        {children}
        <nav aria-label="Station pages">
          {nav.map(([href, label, primary]) => (
            <Link key={href} className={primary ? 'button primary' : 'button'} to={href}>{label}</Link>
          ))}
        </nav>
      </main>
      <Footer />
    </>
  );
}
