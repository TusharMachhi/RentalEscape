import { Component } from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes.jsx";

class AppErrorBoundary extends Component {
  state = { error: false };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("Admin dashboard render failed", error, info.componentStack);
  }
  render() {
    return this.state.error ? (
      <main className="error-screen">
        <div className="error-illustration">!</div>
        <h1>Something went wrong</h1>
        <p>The dashboard hit an unexpected error.</p>
        {import.meta.env.DEV && <pre className="error-detail">{this.state.error?.message}</pre>}
        <button
          className="button button-primary"
          onClick={() => window.location.reload()}
        >
          Reload dashboard
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <AppErrorBoundary>
        <AppRoutes />
      </AppErrorBoundary>
    </BrowserRouter>
  );
}
