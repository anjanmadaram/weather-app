import React from 'react';
import ReactDOM from 'react-dom/client';

// Placeholder component - Step 4 (Build the accessible interface) will replace this
function App() {
  return (
    <div>
      <h1>Weather App Scaffold</h1>
      <p>This is a placeholder. The actual app will be built in Step 4.</p>
    </div>
  );
}

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root element not found. Check index.html for <div id="root">');
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
