import { NextRequest } from "next/server";

interface SyndiePayload {
  id: string;
  firstName?: string;
  lastName?: string;
  linkedinUrl: string;
  connectionStatus?: string;
  customStatus?: string;
  location?: string;
  jobtitle?: string;
  email?: string;
  createdAt?: string;
  campaign: {
    id?: string;
    name: string;
    description?: string;
    status?: string;
    leadList?: {
      id?: string;
      name?: string;
      listType?: string;
    };
    seat?: {
      id?: string;
      providerId?: string;
      firstName?: string;
      lastName?: string;
      publicIdentifier?: string;
      accountType?: string;
    };
  };
  reply: {
    message: string;
    timestamp?: string;
    type?: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    // Parse JSON payload
    let payload: SyndiePayload;

    try {
      payload = await req.json();
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }

    // Verify webhook secret token
    const secret = process.env.WEBHOOK_SECRET;
    if (!secret) {
      console.error("WEBHOOK_SECRET not configured");
      return new Response("Server misconfigured", { status: 500 });
    }

    const token = req.nextUrl.searchParams.get("token");
    if (token !== secret) {
      console.warn("Webhook authentication failed - invalid token");
      return new Response("Unauthorized", { status: 401 });
    }

    console.log("✓ Authenticated successfully");

    // Payload validation
    if (
      !payload?.id ||
      !payload?.linkedinUrl ||
      !payload?.campaign?.name ||
      !payload?.reply?.message
    ) {
      console.warn("Invalid payload structure:", payload);
      return new Response("Bad payload - missing required fields", {
        status: 400,
      });
    }

    // Build formatted Slack message with enhanced data
    const name = `${payload.firstName || ""} ${payload.lastName || ""}`.trim();
    const msg = payload.reply.message || "";
    const ts = payload.reply.timestamp || "";
    const camp = payload.campaign?.name || "";
    const listName = payload.campaign?.leadList?.name || "";
    const listType = payload.campaign?.leadList?.listType || "";
    const seat = payload.campaign?.seat?.publicIdentifier
      ? `https://www.linkedin.com/in/${payload.campaign.seat.publicIdentifier}`
      : "";
    const jobTitle = payload.jobtitle || "";
    const location = payload.location || "";
    const email = payload.email || "";

    // Format message for Slack with all available data
    const slackText =
      `🔔 *New LinkedIn Reply*\n\n` +
      `*Lead:* ${name}${jobTitle ? ` · ${jobTitle}` : ""}\n` +
      `*Profile:* ${payload.linkedinUrl}\n` +
      (location ? `*Location:* ${location}\n` : "") +
      (email ? `*Email:* ${email}\n` : "") +
      `\n` +
      `*Campaign:* ${camp}\n` +
      `*Lead List:* ${listName} (${listType})\n` +
      (seat ? `*Your Account:* ${seat}\n` : "") +
      (ts ? `*Reply Time:* ${new Date(ts).toLocaleString("en-US", { timeZone: "UTC" })}\n` : "") +
      `\n` +
      `*Message:*\n>${msg.replace(/\n/g, "\n>")}`;

    // Send to Slack
    const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (!slackWebhookUrl) {
      console.error("SLACK_WEBHOOK_URL not configured");
      return new Response("Slack webhook not configured", { status: 500 });
    }

    const slackResponse = await fetch(slackWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: slackText }),
    });

    if (!slackResponse.ok) {
      const errText = await slackResponse.text().catch(() => "");
      console.error(
        `Slack webhook failed: ${slackResponse.status} - ${errText}`
      );
      return new Response("Failed to send to Slack", { status: 502 });
    }

    console.log(`✓ Successfully posted reply from ${name} (ID: ${payload.id})`);
    return new Response("OK", { status: 200 });
  } catch (e) {
    console.error("Webhook error:", e);
    return new Response("Server error", { status: 500 });
  }
}
