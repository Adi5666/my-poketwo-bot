const { Client } = require("discord.js-selfbot-v13");
const axios = require("axios");

const client = new Client();

const TOKEN = "";
const CHANNEL_ID = "1443471808929071214";
const POKETWO_ID = "716390085896962058"; // Pokétwo bot ID

function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

// prevent crashes
process.on("unhandledRejection", err => console.log("Error:", err.message));
process.on("uncaughtException", err => console.log("Crash:", err.message));

client.on("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  try {
    // only target channel
    if (message.channel.id !== CHANNEL_ID) return;

    // only Poketwo messages
    if (message.author.id !== POKETWO_ID) return;

    // detect spawn
    if (message.embeds.length > 0) {
      const embed = message.embeds[0];

      if (embed.title && embed.title.includes("wild pokémon has appeared")) {

        console.log("Pokemon spawned!");

        // small delay (important)
        await sleep(2000 + Math.random() * 2000);

        // request hint
        await message.channel.send("<@716390085896962058> hint");

        // wait for hint response
        const filter = m => m.author.id === POKETWO_ID && m.content.includes("The pokémon is");
        const collected = await message.channel.awaitMessages({
          filter,
          max: 1,
          time: 10000
        });

        if (!collected.size) return;

        const hintMsg = collected.first().content;

        // extract hint
        const hint = hintMsg.split("The pokémon is ")[1]
          .replace(/`/g, "")
          .replace(/_/g, ".");

        // use pokehint API
        const res = await axios.get(`https://pokehint.vercel.app/api/pokemon/${hint}`);
        const name = res.data[0].name;

        console.log("Guessing:", name);

        await sleep(2000 + Math.random() * 2000);

        // catch
        await message.channel.send(`<@716390085896962058> catch ${name}`);
      }
    }

  } catch (err) {
    console.log("Catch error:", err.message);
    await sleep(5000);
  }
});

client.login(TOKEN);
