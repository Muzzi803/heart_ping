type NotificationInput = {
  ipAddress: string;
  pressedAt: string;
};

function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

async function sendPushoverNotification(input: NotificationInput) {
  const appToken = getRequiredEnv("PUSHOVER_APP_TOKEN");
  const userKey = getRequiredEnv("PUSHOVER_USER_KEY");
  const device = process.env.PUSHOVER_DEVICE;
  const priority = process.env.PUSHOVER_PRIORITY ?? "1";
  const sound = process.env.PUSHOVER_SOUND ?? "cosmic";

  const body = new URLSearchParams({
    token: appToken,
    user: userKey,
    title: "Kayla + Muzzi",
    message: `Puppy misses Muzzi. Kayla pressed the button at ${input.pressedAt}.`,
    priority,
    sound
  });

  if (device) {
    body.set("device", device);
  }

  const response = await fetch("https://api.pushover.net/1/messages.json", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body
  });

  if (!response.ok) {
    throw new Error(`Pushover notification failed with status ${response.status}`);
  }
}

async function sendTelegramNotification(input: NotificationInput) {
  const botToken = getRequiredEnv("TELEGRAM_BOT_TOKEN");
  const chatId = getRequiredEnv("TELEGRAM_CHAT_ID");

  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: `Kayla + Muzzi\n\nPuppy misses Muzzi.\nTime: ${input.pressedAt}\nIP: ${input.ipAddress}`
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Telegram notification failed with status ${response.status}`);
  }
}

export async function sendAttentionNotification(input: NotificationInput) {
  const provider = (process.env.NOTIFICATION_PROVIDER ?? "pushover").toLowerCase();

  if (provider === "telegram") {
    await sendTelegramNotification(input);
    return;
  }

  if (provider === "pushover") {
    await sendPushoverNotification(input);
    return;
  }

  throw new Error(`Unsupported notification provider: ${provider}`);
}
