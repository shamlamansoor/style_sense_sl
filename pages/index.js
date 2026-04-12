import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { auth } from '../lib/firebaseClient';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    try {
      if (isNew) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  return (
    <div className="page-shell">
      <header>
        <h1>StyleSense SL</h1>
        <p>Fashion discovery for local Sri Lankan designers.</p>
      </header>

      {user ? (
        <div className="box">
          <p>Signed in as {user.email}</p>
          <div className="button-row">
            <button onClick={() => router.push('/quiz')}>Complete Style Quiz</button>
            <button onClick={() => router.push('/feed')}>View Personalized Feed</button>
            <button className="danger" onClick={handleSignOut}>Sign Out</button>
          </div>
        </div>
      ) : (
        <form className="box" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <label className="inline-toggle">
            <input type="checkbox" checked={isNew} onChange={() => setIsNew(!isNew)} />
            Create new account
          </label>
          <button type="submit">{isNew ? 'Sign Up' : 'Sign In'}</button>
          {error && <p className="error">{error}</p>}
        </form>
      )}
    </div>
  );
}
