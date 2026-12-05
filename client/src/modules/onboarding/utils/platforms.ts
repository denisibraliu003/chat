import type { PlatformId } from "shared";

import discord from "~/assets/platforms/discord.svg";
import gmail from "~/assets/platforms/gmail.svg";
import googleChat from "~/assets/platforms/google-chat.svg";
import instagram from "~/assets/platforms/instagram.svg";
import messenger from "~/assets/platforms/messenger.svg";
import microsoftTeams from "~/assets/platforms/microsoft-teams.svg";
import slack from "~/assets/platforms/slack.svg";
import telegram from "~/assets/platforms/telegram.svg";
import whatsappBusiness from "~/assets/platforms/whatsapp-business.svg";

/** Logo per Platform; the Platform list itself lives in `shared`. */
export const PLATFORM_LOGOS: Record<PlatformId, string> = {
  slack,
  teams: microsoftTeams,
  discord,
  gchat: googleChat,
  telegram,
  whatsapp: whatsappBusiness,
  messenger,
  instagram,
  gmail,
};
