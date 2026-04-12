import { useEffect, useState } from 'react';
import { auth } from '../lib/firebaseClient';
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter } from 'next/router';

export default function Feed() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.replace('/');
        return;
      }
      setUser(currentUser);
      await fetchRecommendations(currentUser.uid);
    });
  }, [router]);

  const fetchRecommendations = async (userId) => {
    setLoading(true);
    setError(null);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL || '';
      const endpoint = `${baseUrl}/recommend`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }
      const result = await response.json();
      setItems(result.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <header>
        <h1>Personalized Feed</h1>
        <p>Items recommended based on your style and local area.</p>
      </header>

      {loading && <p className="box">Loading recommendations...</p>}
      {error && <p className="error box">{error}</p>}
      {!loading && !items.length && <p className="box">No recommendations yet. Complete the style quiz to get started.</p>}

      <div className="card-grid">
        {items.map((item) => (
          <article key={item.item_id} className="card">
            <div className="card-header">
              <h2>{item.title}</h2>
              <span className="tag">{item.price}</span>
            </div>
            <p>{item.description}</p>
            <div className="meta">
              <span>{item.creator?.name || 'Local creator'}</span>
              <span>{item.creator?.location_area}</span>
            </div>
            <div className="tags">
              {item.styleTags?.map((tag) => (
                <span key={tag} className="chip small">{tag}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
