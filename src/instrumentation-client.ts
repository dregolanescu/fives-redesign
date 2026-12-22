import { initBotId } from "botid/client/core";

// Vercel BotID: an invisible check that the contact form is sent from a real browser.
// The form posts to a Server Action on /contact, so that is the path to protect. Every path
// that calls checkBotId() on the server must be listed here, or real visitors are refused.
initBotId({
  protect: [{ path: "/contact", method: "POST" }],
});
