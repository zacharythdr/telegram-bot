import TelegramBot from "node-telegram-bot-api";
import ky from "ky";
import dotenv from "dotenv";

dotenv.config();

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

const API_URL = "https://genai-bi.insignia.co.id/v1/chat-messages";

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const userQuery = msg.text;

  if (!userQuery) {
    bot.sendMessage(chatId, "Please type a query.");
    return;
  }

  bot.sendMessage(chatId, "⏳ Processing your request...");

  try {
    const response = await ky
      .post(API_URL, {
        headers: {
          Authorization: `Bearer ${process.env.GENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        json: {
          inputs: {},
          query: userQuery,
          response_mode: "streaming", // simple mode first
          conversation_id: "",
          user: String(chatId),
          files: [],
        },
      })
      .json();

    console.log(response);

    if (response?.answer) {
      bot.sendMessage(chatId, response.answer);
    } else {
      bot.sendMessage(chatId, JSON.stringify(response, null, 2));
    }
  } catch (err) {
    console.error(err);
    bot.sendMessage(chatId, "⚠️ Error processing your request.");
  }
});
