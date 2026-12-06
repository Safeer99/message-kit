import { z } from "zod";
import { Command } from "commander";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { sendTelegramMessage } from "message-kit-core";

const program = new Command();
const configPath = join(homedir(), ".config", ".message-kit", "config.json");
const cliConfigSchema = z.object({
  telegramBotToken: z.string().min(1).optional(),
});

function writeTelegramBotToken(token: string) {
  mkdirSync(dirname(configPath), { recursive: true });
  writeFileSync(
    configPath,
    `${JSON.stringify({ telegramBotToken: token }, null, 2)}\n`,
    {
      mode: 0o600,
    },
  );
}

function getTelegramBotToken() {
  if (!existsSync(configPath)) {
    throw new Error("Telegram bot token is required. Run `messagekit init`.");
  }

  const config = cliConfigSchema.parse(
    JSON.parse(readFileSync(configPath, "utf-8")),
  );
  const token = config.telegramBotToken;

  if (!token) {
    throw new Error("Telegram bot token is required. Run `messagekit init`.");
  }

  return token;
}

program
  .name("message-kit")
  .description("MessageKit CLI backend by message-kit-core");

program
  .command("init")
  .description("Configure MessageKit CLI local settings")
  .requiredOption("--telegram-bot-token <botToken>", "Telegram bot token")
  .action(async (options: { telegramBotToken: string }) => {
    writeTelegramBotToken(options.telegramBotToken);
    console.log(`Saved MessageKit CLI config to ${configPath}`);
  });

program
  .command("telegram")
  .description("Send a Telegram message")
  .argument("<chatId>", "Telegram chat ID")
  .argument("<message>", "Message to send")
  .action(async (chatId: string, message: string) => {
    const token = getTelegramBotToken();

    const result = await sendTelegramMessage({
      botToken: token,
      chatId,
      message,
    });

    console.log(JSON.stringify(result));
  });

await program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
