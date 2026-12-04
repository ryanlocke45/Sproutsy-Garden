import { copy } from '@/copy';

export default function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream">
      <h1 className="font-display text-display font-medium text-leaf-700">{copy.app.name}</h1>
    </main>
  );
}
