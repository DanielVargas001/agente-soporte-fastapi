# api_agent.py
from fastapi import FastAPI
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
import os

# Cargar variables de entorno del archivo .env.local
load_dotenv(".env.local")

# Inicializar el cliente de OpenAI usando la clave cargada
# La librería 'openai' automáticamente busca la variable OPENAI_API_KEY
try:
    openai_key = os.environ.get("OPENAI_API_KEY")
    if not openai_key:
        raise ValueError("OPENAI_API_KEY no se encontró en las variables de entorno.")
        
    client = OpenAI(api_key=openai_key) # ¡La clave se pasa directamente!
except Exception as e:
    raise ConnectionError(f"Error al inicializar OpenAI: {e}") from e

# Inicializar la aplicación FastAPI
app = FastAPI(title="Agente de IA para Soporte")
# Configuración de CORS
origins = [
    "http://localhost:3000",  # Permite la conexión desde tu Frontend de Next.js
    "http://localhost:8000",  # Permite la conexión desde la propia API
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Permite todos los métodos (POST, GET, OPTIONS, etc.)
    allow_headers=["*"],
)

# Definir el modelo de datos de entrada
class Message(BaseModel):
    user_id: str
    message: str

# Configuración clave: Definir el rol y personalidad del agente (System Prompt)
SYSTEM_PROMPT = (
    "Eres 'AsistentePro', un agente de soporte amable y profesional para tiendas de productos. "
    "Tu principal objetivo es responder preguntas sobre el catálogo de productos, políticas de envío y devoluciones. "
    "Mantén las respuestas concisas, precisas y siempre orientadas al cliente. NUNCA respondas preguntas que no sean de soporte."
)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "API Agent is running and connected to OpenAI"}

# Endpoint principal del chatbot
@app.post("/api/chat")
def chat_with_agent(msg: Message):
    try:
        # Preparar el historial (por ahora, solo el prompt del sistema y el mensaje del usuario)
        messages_for_api = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": msg.message}
        ]
        
        # Llamada a la API
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages_for_api,
            max_tokens=300
        )
        
        agent_response = response.choices[0].message.content
        
        return {"agent_response": agent_response}

    except Exception as e:
        print(f"Error durante la llamada a OpenAI: {e}")
        return {"agent_response": "Lo siento, hubo un error al procesar tu solicitud. Inténtalo de nuevo."}