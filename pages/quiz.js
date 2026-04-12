import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { auth, firestore } from '../lib/firebaseClient';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const STYLES = ['Bohemian', 'Classic', 'Streetwear', 'Minimalist', 'Tropical', 'Eco-conscious'];
const LOCATIONS = ['Colombo', 'Kandy', 'Galle', 'Negombo', 'Jaffna'];

export default function Quiz() {
  const router = useRouter();
  const [selectedStyles, setSelectedStyles] = useState([]);
  const [location, setLocation] = useState('Colombo');
  const [user, setUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.replace('/');
        return;
      }
      setUser(currentUser);
      const userDoc = await getDoc(doc(firestore, 'users', currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setSelectedStyles(data.stylePreferences || []);
        setLocation(data.location_area || 'Colombo');
      }
    });
  }, [router]);

  const toggleStyle = (style) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((item) => item !== style) : [...prev, style]
    );
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!user) return;

    setSaving(true);
    setMessage('');

    try {
      await setDoc(doc(firestore, 'users', user.uid), {
        user_id: user.uid,
        email: user.email,
        displayName: user.displayName || user.email,
        location_area: location,
        stylePreferences: selectedStyles,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setMessage('Preferences saved successfully. Graph sync will trigger automatically.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-shell">
      <header>
        <h1>Style Quiz</h1>
        <p>Select your style preferences and location for personalized recommendations.</p>
      </header>

      <form className="box" onSubmit={handleSave}>
        <div className="field-group">
          <label>Preferred styles</label>
          <div className="chip-list">
            {STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => toggleStyle(style)}
                className={selectedStyles.includes(style) ? 'chip selected' : 'chip'}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="location">Location</label>
          <select id="location" value={location} onChange={(e) => setLocation(e.target.value)}>
            {LOCATIONS.map((area) => (
              <option key={area} value={area}>{area}</option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={saving}>Save Preferences</button>
        {message && <p className="info">{message}</p>}
      </form>
    </div>
  );
}
