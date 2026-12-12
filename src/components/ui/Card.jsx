export default function Card({ title, icon: Icon, action, children }) {
  return (
    <section className="card">
      <header className="card-head">
        <h3>{Icon && <Icon aria-hidden />} {title}</h3>
        {action}
      </header>
      {children}
    </section>
  );
}
