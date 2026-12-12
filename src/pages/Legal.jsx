import { Link } from 'react-router-dom';
import Brand from '../components/ui/Brand';

export default function Legal({ title }) {
  return (
    <main className="auth-page">
      <div className="auth-card auth-card-single">
        <Brand />
        <h1>{title}</h1>
        <p><b>Placeholder text.</b> Replace this page with the {title.toLowerCase()} approved for your
          product before real users or patient data are added.</p>
        <p><Link to="/register">Back to Sign Up</Link></p>
      </div>
    </main>
  );
}
