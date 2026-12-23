import { Component, type ReactNode } from 'react';
import { Mixi } from '../art/Mixi';
import { clearProgress } from '../lib/progress';

/** Fängt unerwartete Fehler ab, damit nie eine leere Seite stehen bleibt. Gespeicherte Rezepte bleiben erhalten. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  restart = () => {
    clearProgress();
    try {
      history.replaceState(null, '', window.location.pathname);
    } catch {
      /* egal */
    }
    window.location.reload();
  };
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="paper flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <Mixi size={150} mood="think" />
        <p className="m-0 text-2xl font-semibold">Ups, da ist etwas danebengegangen!</p>
        <button type="button" className="btn btn-lg" onClick={this.restart}>Noch einmal starten</button>
      </div>
    );
  }
}
