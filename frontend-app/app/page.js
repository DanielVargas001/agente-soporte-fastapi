// app/page.js
import Chat from './components/chat';

export default function Home() {
  return (
    // <main> es el contenedor principal, le decimos que ocupe toda la altura
    <main className="flex min-h-screen flex-col items-center justify-between">
      <Chat />
    </main>
  );
}