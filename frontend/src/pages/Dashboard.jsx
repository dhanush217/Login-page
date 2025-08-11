import React from 'react';

export default function Dashboard() {
  const wrap = { padding: 20 };
  const badge = {
    display: 'inline-block',
    background: '#dcfce7',
    color: '#166534',
    fontSize: 12,
    padding: '4px 8px',
    borderRadius: 999,
    marginLeft: 8
  };

  return (
    <div style={wrap}>
      <h1 style={{ marginTop: 0 }}>
        Dashboard <span style={badge}>Demo</span>
      </h1>
      <p>App is rendering. Use the navigation or direct URLs:</p>
      <ul>
        <li>/business-types — demo list and statuses</li>
        <li>/subscriptions — demo form</li>
      </ul>
    </div>
  );
}
