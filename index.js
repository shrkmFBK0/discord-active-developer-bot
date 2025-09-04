import chalk from "chalk";
import { Client, EmbedBuilder, IntentsBitField, MessageFlags, Events } from "discord.js";
import ora from "ora";
import express from "express";

console.log(chalk.bold.green("Discord Active Developer Badge"));
console.log(chalk.bold(chalk.red("Remember: DO NOT share your Discord Bot token with anyone!\n")));

console.log(chalk.bold("This tool will help you get the " + chalk.cyan.underline("Discord Active Developer Badge")));
console.log(chalk.bold("If you have any problem, contact: " + chalk.cyan.underline("majonez.exe") + "\n"));

// ✅ Use Replit secrets
const token = process.env.TOKEN;

if (!token) {
  console.log(chalk.bold.red("✖ No TOKEN found! Please set it in Replit Secrets (Tools → Secrets)."));
  process.exit(0);
}

const spinner = ora(chalk.bold("Running Discord Bot")).start();

const client = new Client({
  intents: [IntentsBitField.Flags.Guilds],
});

try {
  client.login(token);
} catch (_e) {
  spinner.fail(chalk.bold("Error while logging in to Discord!"));
  process.exit(0);
}

const slashSpinner = ora(chalk.bold("Creating slash command interaction..."));

client.on("ready", async (client) => {
  spinner.succeed(chalk.bold(`Logged in as ${chalk.cyan.underline(client.user.tag)}!`));

  console.log(
    chalk.bold.green("✔") +
      chalk.bold(
        " Use this link to add your bot to your server: " +
          chalk.cyan.italic.underline(
            `https://discord.com/api/oauth2/authorize?client_id=${client.user.id}&scope=applications.commands%20bot`
          )
      )
  );

  // ✅ Register in ALL guilds the bot is in
  const guilds = client.guilds.cache;
  if (guilds.size === 0) {
    console.log(chalk.bold.red("✖ The bot is not in any servers! Invite it first."));
    return;
  }

  for (const [id, guild] of guilds) {
    await guild.commands.set([
      {
        name: "active",
        description: "Get the Discord Active Developer Badge",
      },
    ]);
    console.log(chalk.bold.green(`✔ Registered /active in: ${guild.name} (${id})`));
  }

  slashSpinner.text = chalk.bold(
    "Go to your Discord Server(s) and use the slash command " + chalk.cyan.bold("/active")
  );
  slashSpinner.start();
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === "active") {
      console.log(chalk.bold.green("Slash command interaction received!"));

      const embed = new EmbedBuilder()
        .setAuthor({
          name: "Discord Active Developer Badge",
          iconURL: "https://cdn.discordapp.com/emojis/1040325165512396830.webp?size=64&quality=lossless",
        })
        .setTitle("You have successfully ran the slash command!")
        .setColor("#34DB98")
        .setDescription(
          "- Go to *https://discord.com/developers/active-developer* and claim your badge\n - Verification can take up to 24 hours."
        )
        .setFooter({
          text: "Made by @majonez.exe",
          iconURL: "https://cdn.discordapp.com/emojis/1040325165512396830.webp?size=64&quality=lossless",
        });

      slashSpinner.succeed(
        chalk.bold(
          "You have successfully ran the slash command! Follow the instructions in the Discord message you received. Now you can close this application by pressing Ctrl + C"
        )
      );

      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
  } catch (err) {
    console.error(err);
    slashSpinner.fail(
      chalk.bold.red(
        "Error while handling slash command! Try kicking your bot from the server and running this app again."
      )
    );
    process.exit(0);
  }
});

// ✅ Keep Replit alive
const app = express();
app.get("/", (req, res) => res.send("✅ Discord bot is running!"));
app.listen(3000, () => console.log(chalk.bold.green("Express server running on port 3000")));
