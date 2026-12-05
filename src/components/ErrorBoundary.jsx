import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Uncaught application error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="app-crash-fallback">
          <div className="glass-panel crash-card">
            <h1>Something went wrong</h1>
            <p>
              The app hit an unexpected error. Reloading the page usually fixes it.
            </p>
            <div className="map-error-actions">
              <button
                className="btn-primary"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
            </div>
            <details className="error-details">
              <summary>Technical details</summary>
              <code>{this.state.error.message || String(this.state.error)}</code>
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
