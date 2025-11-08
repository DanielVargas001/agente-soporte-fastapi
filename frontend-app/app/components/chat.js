// app/chat.js (Componente de chat simple)
"use client"; // Indica que esto es código del cliente (navegador)

import { useState } from 'react';

// Dirección de tu Backend de FastAPI
const API_URL = "http://localhost:8000/api/chat";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessage = { role: 'user', content: input };
    const newMessages = [...messages, newMessage];
    
    // 1. Mostrar mensaje del usuario inmediatamente
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // 2. Llamar a tu Backend de FastAPI
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: 'web_client', message: input }),
      });

      if (!response.ok) {
        throw new Error('La API devolvió un error: ' + response.statusText);
      }

      const data = await response.json();
      
      // 3. Mostrar la respuesta del agente
      setMessages((prevMessages) => [
        ...prevMessages,
        { role: 'assistant', content: data.agent_response },
      ]);
      
    } catch (error) {
      console.error("Error al conectar con el backend:", error);
      setMessages((prevMessages) => [
        ...prevMessages,
        { role: 'assistant', content: "Lo siento, la conexión con el servidor falló. Asegúrate de que FastAPI esté corriendo." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Renderiza la interfaz (usando Tailwind CSS para un diseño simple)
  return (
    <div className="flex flex-col h-screen bg-gray-50 p-4">
      <div className="flex-grow overflow-y-auto mb-4 border p-4 bg-white shadow-inner rounded-lg">
        {messages.length === 0 && (
          <div className="text-gray-500 text-center mt-10">
            👋 Hola, soy AsistentePro. ¿En qué puedo ayudarte hoy?
          </div>
        )}
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`my-3 p-3 rounded-lg max-w-lg ${
              msg.role === 'user' 
                ? 'ml-auto bg-blue-500 text-white' 
                : 'mr-auto bg-gray-200 text-gray-800'
            }`}
          >
            <strong>{msg.role === 'user' ? 'Tú' : 'Agente'}:</strong> {msg.content}
          </div>
        ))}
        {isLoading && (
          <div className="mr-auto bg-gray-200 text-gray-800 p-3 rounded-lg max-w-lg">
             Escribiendo...
          </div>
        )}
      </div>

      <div className="flex space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Escribe tu mensaje..."
          className="flex-grow p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          disabled={isLoading}
        >
          Enviar
        </button>
      </div>
    </div>
  );
}