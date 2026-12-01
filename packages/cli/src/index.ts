import { Command } from "commander";

type TelegramResponse = {
  ok: boolean;
  result?: {
    message_id?: number;
  };
  description?: string;
};

const program = new Command();

program
  .name("message-kit")
  .description("Message Kit tutorial CLI")
  .command("telegram")
  .description("Send a Telegram message")
  .argument("<chatId>", "Telegram chat ID")
  .argument("<message>", "Message to send")
  .action(async (chatId: string, message: string) => {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    if (!token) {
      console.error(
        "Error: TELEGRAM_BOT_TOKEN is not set in the environment variables.",
      );
      process.exit(1);
    }

    if (!chatId) {
      console.error("Error: chatId is required.");
      process.exit(1);
    }

    if (!message) {
      console.error("Error: message is required.");
      process.exit(1);
    }

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
        }),
      },
    );

    const data: TelegramResponse = await response.json();

    if (!response.ok || !data.ok) {
      const detail = data.description ?? response.statusText;
      console.error(`Error sending message: ${detail}`);
      process.exit(1);
    }

    const messageId = data.result?.message_id;

    console.log(
      `Sent Telegram message to chat ${chatId} with message ID: ${messageId}`,
    );

    if (messageId !== undefined) {
      console.log(`Telegram message ID: ${messageId}`);
    }
  });

program.parseAsync(process.argv);
