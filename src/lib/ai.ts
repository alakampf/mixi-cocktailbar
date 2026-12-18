import { CONFIG } from '../config';
import type { Recipe, Settings } from '../types';
import { checkRecipe } from '../engine/safety';

// ──────────────────────────────────────────────────────────────
//  Vorbereitete Schnittstelle für eine generative KI (optional)
//
//  Die App funktioniert vollständig ohne diese Datei. Wer später kreative Namen
//  und Geschichten von einer KI erzeugen lassen möchte, betreibt ein eigenes
//  kleines Backend und trägt dessen Adresse als VITE_MIXI_AI_ENDPOINT ein.
//
//  Wichtig für die Sicherheit:
//  · Der API-Schlüssel der KI liegt nur im Backend, niemals in der App.
//  · An das Backend gehen ausschließlich Zutaten-IDs, Geschmackswünsche und die Welt.
//    Der Name des Kindes, Fotos und Notizen verlassen das Gerät nicht.
//  · Die Antwort darf nur Name und Geschichte ändern. Zutaten und Mengen bleiben die
//    lokal geprüften. Das Ergebnis läuft erneut durch die Sicherheitsprüfung.
//
//  Erwartetes Protokoll (POST, JSON):
//    Anfrage:  { ingredients: string[], tastes: string[], world?: string, language: 'de' }
//    Antwort:  { name: string, story: string }
// ──────────────────────────────────────────────────────────────

export const aiEnabled = !!CONFIG.aiEndpoint;

const FORBIDDEN = /(bier|wein|sekt|rum|wodka|whisk|gin\b|likör|schnaps|alkohol|kaffee|cola|energy|zigarette|betrunken)/i;

function clean(text: unknown, max: number): string | null {
  if (typeof text !== 'string') return null;
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t || t.length > max || FORBIDDEN.test(t)) return null;
  return t;
}

/** Fragt optional die KI nach Name und Geschichte. Bei jedem Problem bleibt das lokale Rezept unverändert. */
export async function embellish(recipe: Recipe, settings: Settings, timeoutMs = 4000): Promise<Recipe> {
  if (!aiEnabled || typeof fetch === 'undefined') return recipe;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(CONFIG.aiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ingredients: recipe.items.map((i) => i.id),
        tastes: recipe.tastes,
        world: recipe.world,
        language: 'de',
      }),
      signal: controller.signal,
    });
    if (!res.ok) return recipe;
    const data = await res.json();
    const name = clean(data?.name, 48);
    const story = clean(data?.story, 320);
    if (!name || !story) return recipe;
    if (story.split(/[.!?]+/).filter((s) => s.trim()).length > 3) return recipe;
    const next = { ...recipe, name, story };
    return checkRecipe(next, settings).ok ? next : recipe;
  } catch {
    return recipe;
  } finally {
    clearTimeout(timer);
  }
}
