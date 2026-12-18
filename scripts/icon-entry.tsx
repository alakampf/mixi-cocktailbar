import { Mixi } from '../src/art/Mixi';

// Vorlage für das App-Symbol: Mixi auf mangogelbem Grund.
export function Icon({ maskable = false, round = true }: { maskable?: boolean; round?: boolean }) {
  const pad = maskable ? '17%' : '7%';
  return (
    <div style={{ width: '100vw', height: '100vw', background: maskable || !round ? '#FFB52E' : 'transparent', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#FFB52E', borderRadius: maskable || !round ? 0 : '23%' }} />
      <div style={{ position: 'absolute', left: '-12%', top: '-14%', width: '70%', height: '70%', borderRadius: '50%', background: '#FFC85C' }} />
      <div style={{ position: 'absolute', right: '-18%', bottom: '-20%', width: '70%', height: '70%', borderRadius: '50%', background: '#F7A21A' }} />
      <div style={{ position: 'absolute', inset: pad }}>
        <Mixi size="100%" mood="happy" />
      </div>
    </div>
  );
}

export default Icon;
