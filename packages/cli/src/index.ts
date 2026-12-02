import { Command } from "commander";
import { sendTelegramMessage } from "message-kit-core";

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

    try {
      const result = await sendTelegramMessage({
        botToken: token,
        chatId,
        message,
      });

      console.log(`Sent Telegram message to chat ${result.chatId}.`);
      console.log(`Telegram message ID: ${result.messageId}`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error("Telegram API request failed:", detail);
      process.exit(1);
    }
  });

program.parseAsync(process.argv);
