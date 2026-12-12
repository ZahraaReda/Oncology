import { useState } from 'react';
import { FaApple } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import { authApi } from '../../api';
import { useApi } from '../../hooks/useApi';

const PROVIDERS = [
  { key: 'google', label: 'Google', icon: FcGoogle },
  { key: 'apple', label: 'Apple', icon: FaApple },
];

export default function SocialButtons({ remember = false }) {
  const { data, error, reload } = useApi(authApi.providers);
  const [notice, setNotice] = useState('');

  const signIn = ({ key, label }) => {
    if (data?.[key]) {
      window.location.assign(`/api/auth/oauth/${key}/start${remember ? '?remember=1' : ''}`);
    } else if (data) {
      setNotice(`${label} sign-in is not set up on this server yet. Please use your email and password.`);
    } else {
      setNotice(error ? error.message : 'Still connecting, please try again in a moment.');
      reload();
    }
  };

  return (
    <>
      <div className="divider">or</div>
      {PROVIDERS.map((provider) => (
        <button key={provider.key} type="button" className="btn btn-social" onClick={() => signIn(provider)}>
          <provider.icon aria-hidden /> Continue with {provider.label}
        </button>
      ))}
      {notice && <p className="notice" role="status">{notice}</p>}
    </>
  );
}
