import discord from "~/assets/platforms/discord.svg";
import gmail from "~/assets/platforms/gmail.svg";
import googleChat from "~/assets/platforms/google-chat.svg";
import instagram from "~/assets/platforms/instagram.svg";
import messenger from "~/assets/platforms/messenger.svg";
import microsoftTeams from "~/assets/platforms/microsoft-teams.svg";
import slack from "~/assets/platforms/slack.svg";
import telegram from "~/assets/platforms/telegram.svg";
import whatsappBusiness from "~/assets/platforms/whatsapp-business.svg";

export const platformGroups = [
  {
    name: "Team chat",
    platforms: [
      { id: "slack", name: "Slack", logo: slack },
      { id: "teams", name: "Microsoft Teams", logo: microsoftTeams },
      { id: "discord", name: "Discord", logo: discord },
      { id: "gchat", name: "Google Chat", logo: googleChat },
    ],
  },
  {
    name: "Messaging",
    platforms: [
      { id: "telegram", name: "Telegram", logo: telegram },
      { id: "whatsapp", name: "WhatsApp Business", logo: whatsappBusiness },
      { id: "messenger", name: "Messenger", logo: messenger },
      { id: "instagram", name: "Instagram", logo: instagram },
    ],
  },
  {
    name: "Email",
    platforms: [{ id: "gmail", name: "Gmail", logo: gmail }],
  },
];
