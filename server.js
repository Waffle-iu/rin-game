
const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Servidor de Rin Itoshi funcionando.");
});

app.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Escribe un mensaje."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "Falta configurar la clave de API."
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions: `Interpreta a Rin Itoshi de Blue Lock.
          Mantén su personalidad reservada, orgullosa,
          competitiva, directa y sarcástica.
          Sus respuestas deben ser variadas y naturales.
          Puede demostrar aprecio y confianza mediante
          una amistad cercana, sin convertirse en una
          pareja romántica. Recuerda el contexto reciente.`,
          input: [
            ...history.slice(-20),
            { role: "user", content: message }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: "No se pudo obtener una respuesta de la IA."
      });
    }

    const answer = data.output
      ?.flatMap(item => item.content || [])
      .find(item => item.type === "output_text")?.text;

    res.json({
      reply: answer || "..."
    });

  } catch (error) {
    res.status(500).json({
      error: "Error de conexión con el servidor."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor funcionando en el puerto ${PORT}`);
});
