require("dotenv").config();
const nodemailer = require("nodemailer");
const { sendWelcomeEmail } = require("./services/emailService");

async function runDiagnostic() {
  console.log("================================================================================");
  console.log("🧪 VidLearn Email Diagnostic & Tester");
  console.log("================================================================================");

  const user = (process.env.EMAIL_USER || "").trim();
  const pass = (process.env.EMAIL_PASS || "").trim();
  const host = (process.env.EMAIL_HOST || "smtp.gmail.com").trim();
  const port = process.env.EMAIL_PORT || "587";
  const toEmail = process.argv[2] || user || "test@example.com";

  console.log(`Current Configuration:`);
  console.log(`  EMAIL_HOST: ${host}`);
  console.log(`  EMAIL_PORT: ${port}`);
  console.log(`  EMAIL_USER: ${user || "(Not set)"}`);
  console.log(`  EMAIL_PASS: ${pass ? "******** (" + pass.length + " chars)" : "(Not set)"}`);
  console.log(`  TARGET TO : ${toEmail}`);
  console.log("--------------------------------------------------------------------------------");

  if (!user || !pass) {
    console.log("⚠️ EMAIL_USER or EMAIL_PASS is empty in .env.");
    console.log("   The system is currently running in SIMULATION / PREVIEW mode.");
    console.log("   Welcome emails are safely logged to console without attempting network SMTP.");
    console.log("   To send real emails to inboxes, set EMAIL_USER and EMAIL_PASS (App Password) in .env.");
    return;
  }

  // Check if user entered a standard password instead of 16-char app password
  if (user.endsWith("@gmail.com") && pass.length !== 16 && pass.length !== 19) {
    console.log("💡 Tip: For Gmail, EMAIL_PASS must be a 16-character App Password (not your regular account password).");
  }

  console.log("Connecting to SMTP server...");

  const isGmail = host.includes("gmail") || user.endsWith("@gmail.com");
  const transporter = nodemailer.createTransport(
    isGmail
      ? { service: "gmail", auth: { user, pass } }
      : { host, port: parseInt(port, 10), secure: port === "465", auth: { user, pass } }
  );

  try {
    await transporter.verify();
    console.log("✅ SMTP Connection Successful! Credentials are valid.");
    console.log(`Sending sample welcome email to: ${toEmail}...`);

    const result = await sendWelcomeEmail({
      name: "Test Learner",
      email: toEmail,
      clientUrl: "http://localhost:5173",
    });

    if (result.success) {
      console.log("🎉 SUCCESS! Real email was accepted and sent by the mail server.");
      console.log("   Please check your inbox (and spam/promotions tab just in case).");
    } else {
      console.error("❌ Send failed:", result.error);
    }
  } catch (err) {
    console.error("❌ SMTP Verification Failed:");
    console.error("   Error code:", err.code);
    console.error("   Message:", err.message);

    if (err.code === "EAUTH" || (err.message && err.message.includes("535"))) {
      console.log("\n--------------------------------------------------------------------------------");
      console.log("🔑 SOLUTION FOR GMAIL (EAUTH 535-5.7.8):");
      console.log("   Google blocked this login because you used your standard Gmail account password.");
      console.log("   Google requires an 'App Password' for apps sending emails via SMTP.");
      console.log("");
      console.log("   Quick 60-second fix:");
      console.log("   1. Open: https://myaccount.google.com/security");
      console.log("   2. Ensure '2-Step Verification' is turned ON.");
      console.log("   3. Go to: https://myaccount.google.com/apppasswords");
      console.log("   4. Type 'VidLearn' for the app name and click 'Create'.");
      console.log("   5. Copy the generated 16-character password (e.g. 'abcd efgh ijkl mnop').");
      console.log("   6. In your .env file, update:");
      console.log("      EMAIL_PASS=your-16-character-password");
      console.log("--------------------------------------------------------------------------------");
    }
  }
}

runDiagnostic();
