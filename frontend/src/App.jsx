import React, { useEffect, useState } from 'react';

export default function App() {
  const [hello, setHello] = useState({ loading: true, error: null, data: null });
  const [health, setHealth] = useState({ loading: true, error: null, data: null });

  useEffect(() => {
    fetch('/api/hello')
      .then((r) => r.json())
      .then((data) => setHello({ loading: false, data, error: null }))
      .catch((err) => setHello({ loading: false, data: null, error: err.message }));

    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setHealth({ loading: false, data, error: null }))
      .catch((err) => setHealth({ loading: false, data: null, error: err.message }));
  }, []);

  return (
    <div className="app">
      <h1>AI PM Workshop</h1>

      <section>
        <h2>/api/hello</h2>
        {hello.loading ? (
          <p>Loading...</p>
        ) : hello.error ? (
          <p className="error">{hello.error}</p>
        ) : (
          <pre>{JSON.stringify(hello.data, null, 2)}</pre>
        )}
      </section>

      <section>
        <h2>/api/health</h2>
        {health.loading ? (
          <p>Loading...</p>
        ) : health.error ? (
          <p className="error">{health.error}</p>
        ) : (
          <pre>{JSON.stringify(health.data, null, 2)}</pre>
        )}
      </section>
    </div>
  );
}
