import Brand from '../ui/Brand';

/** Two-column card used by every logged-out page. */
export default function AuthLayout({ headline, blurb, art, children }) {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <aside className="auth-side">
          <Brand tagline />
          <h2>{headline}</h2>
          <p>{blurb}</p>
          <img src={art} alt="" />
        </aside>
        <div className="auth-main">{children}</div>
      </div>
    </main>
  );
}
