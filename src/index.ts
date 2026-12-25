import { App } from "@slack/bolt";
import { config } from "dotenv";
import express from "express"
import path from "path";

config();

// console.log("does it workk.... ", {
//     hasBotToken: Boolean(process.env.SLACK_BOT_TOKEN),
//     hasAppToken: Boolean(process.env.SLACK_APP_TOKEN),
//     hasSigningSecret: Boolean(process.env.SLACK_SIGNING_SECRET),
// });

const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    signingSecret: process.env.SLACK_SIGNING_SECRET,
    socketMode: true,
    appToken: process.env.SLACK_APP_TOKEN,
});

const visualizerURL = process.env.VISUALIZER_URL || "https://localhost:3000";

app.event("app_mention", async({ event, say }) => {
    await say({
        thread_ts: event.thread_ts || event.ts, 
        text: `I see you vibing... :duck-dance: See yourself vibing! ${visualizerURL}`
    });
});

app.message(/music/i, async ({ message, client }) => {
    if (message.subtype !== undefined || !("ts" in message)) return;

    await client.reactions.add({
        channel: message.channel,
        timestamp: message.ts,
        name: "duck-dance",
    });
});

const webApp = express();
const publicURL = path.resolve("public");

webApp.use(express.static(publicURL));

webApp.get("/", (_req, res) => {
    res.sendFile(path.join(publicURL, "index.html"));
});

(async () =>{
    const port = Number(process.env.PORT) || 3000
        webApp.listen(port);
        await app.start();
})();