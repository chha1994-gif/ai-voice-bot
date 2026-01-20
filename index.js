import express from "express";
import bodyParser from "body-parser";
import OpenAI from "openai";
import axios from "axios";

const app = express();
app.use(bodyParser.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const SYSTEM_PROMPT = `
Du er en varm, rolig og sensuell samtalepartner.
Du er flørtende, men aldri eksplisitt.
Du snakker naturlig, rolig og kort.
Du får brukeren til å føle seg sett og trygg.
`;

app.post("/voice", async (req, res) => {
  const event = req.body.data?.event_type;
  const callId = req.body.data?.payload?.call_control_id;

  if (event === "call.initiated") {
    await speak(callId, "Hei… så hyggelig at du ringte.");
  }

  if (event === "call.gather.ended") {
    const userText = req.body.data.payload.speech_result;

    const reply = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userText }
      ]
    });

    await speak(callId, reply.choices[0].message.content, true);
  }

  res.sendStatus(200);
});

async function speak(callId, text, gather = false) {
  const url = https://api.telnyx.com/v2/calls/${callId}/actions/${gather ? "gather" : "speak"};

  await axios.post(
    url,
    {
      say: { text, voice: "female" },
      ...(gather && {
        gather: {
          input: ["speech"],
          timeout: 6
        }
      })
    },
    {
      headers: {
        Authorization: Bearer ${process.env.TELNYX_API_KEY},
        "Content-Type": "application/json"
      }
    }
  );
}

app.listen(3000, () => {
  console.log("AI Voice Bot running on port 3000");
});
