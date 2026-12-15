const nodemailer = require("nodemailer");

/**
 * Creates and returns a Nodemailer transporter.
 * If SMTP credentials are provided in .env, it creates a real transport.
 * Otherwise, it falls back to a mock/preview mode so user registration never fails.
 */
function createTransporter() {
  const host = (process.env.EMAIL_HOST || process.env.SMTP_HOST || "").trim();
  const port = parseInt(process.env.EMAIL_PORT || process.env.SMTP_PORT || "587", 10);
  const user = (process.env.EMAIL_USER || process.env.SMTP_USER || "").trim();
  const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS || "").trim();
  const secure = process.env.EMAIL_SECURE === "true" || port === 465;

  if (user && pass) {
    // If using Gmail (either by host or service)
    if (host.includes("gmail") || user.endsWith("@gmail.com")) {
      return nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
      });
    }

    if (host) {
      return nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
    }

    // Default to service: gmail if user/pass provided without explicit host
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  }

  return null;
}

/**
 * Generates a modern, responsive HTML email template customized for the user.
 */
function generateWelcomeEmailHtml({ name, email, clientUrl, brandName = "VidLearn" }) {
  const exploreUrl = clientUrl ? `${clientUrl}/library` : "http://localhost:5173/library";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to ${brandName}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #1a1a24;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #eaeaf4;
    }
    .wrapper {
      width: 100%;
      table-layout: fixed;
      background-color: #1a1a24;
      padding: 40px 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #252538;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.4);
      border: 1px solid rgba(255,255,255,0.08);
    }
    .header {
      background: linear-gradient(135deg, #b4532a 0%, #6d2f17 100%);
      padding: 40px 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.5px;
    }
    .header p {
      margin: 8px 0 0;
      font-size: 15px;
      color: rgba(255,255,255,0.85);
    }
    .content {
      padding: 35px 30px;
      line-height: 1.6;
    }
    .greeting {
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 16px;
    }
    .text {
      font-size: 15px;
      color: #b0b0cc;
      margin-bottom: 24px;
    }
    .features-card {
      background-color: #1e1e2d;
      border-radius: 14px;
      padding: 20px;
      margin-bottom: 28px;
      border: 1px solid rgba(255,255,255,0.05);
    }
    .feature-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 14px;
    }
    .feature-item:last-child {
      margin-bottom: 0;
    }
    .feature-icon {
      font-size: 18px;
      margin-right: 12px;
      line-height: 1.4;
    }
    .feature-title {
      font-weight: 600;
      color: #e2e2f0;
      font-size: 14px;
      margin: 0 0 2px 0;
    }
    .feature-desc {
      font-size: 13px;
      color: #9292b0;
      margin: 0;
    }
    .btn-container {
      text-align: center;
      margin: 32px 0 20px;
    }
    .cta-btn {
      display: inline-block;
      background: #b4532a;
      color: #ffffff !important;
      font-weight: 700;
      font-size: 15px;
      padding: 14px 34px;
      text-decoration: none;
      border-radius: 12px;
      box-shadow: 0 6px 16px rgba(180, 83, 42, 0.35);
      transition: background-color 0.2s ease;
    }
    .account-info {
      margin-top: 24px;
      padding: 16px;
      background-color: rgba(180, 83, 42, 0.08);
      border-left: 4px solid #b4532a;
      border-radius: 6px;
      font-size: 13px;
      color: #dd9b74;
    }
    .footer {
      background-color: #1e1e2d;
      padding: 24px 30px;
      text-align: center;
      font-size: 12px;
      color: #71718f;
      border-top: 1px solid rgba(255,255,255,0.05);
    }
    .footer a {
      color: #dd9b74;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <!-- Header -->
      <div class="header">
        <h1>${brandName}</h1>
        <p>Interactive Video Tutorial Platform</p>
      </div>

      <!-- Content -->
      <div class="content">
        <div class="greeting">Hello, ${name}! 👋</div>
        <div class="text">
          Welcome to <strong>${brandName}</strong>! Your account has been successfully created. We are excited to support your learning journey across programming, design, modern technology, and beyond.
        </div>

        <!-- Features list -->
        <div class="features-card">
          <div class="feature-item">
            <span class="feature-icon">📚</span>
            <div>
              <p class="feature-title">Extensive Tutorial Library</p>
              <p class="feature-desc">Access high-quality, curated tutorials organized by category and skill level.</p>
            </div>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🔖</span>
            <div>
              <p class="feature-title">Personalized Bookmarks & Watch Later</p>
              <p class="feature-desc">Save tutorials you want to study later and build your own learning queue.</p>
            </div>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🌓</span>
            <div>
              <p class="feature-title">Tactile Neumorphic Experience</p>
              <p class="feature-desc">Toggle smoothly between dark and light themes designed for visual comfort.</p>
            </div>
          </div>
        </div>

        <!-- Account details box -->
        <div class="account-info">
          <strong>Registered Email:</strong> ${email}<br>
          <strong>Account Role:</strong> Learner (Standard Access)
        </div>

        <!-- CTA Button -->
        <div class="btn-container">
          <a href="${exploreUrl}" class="cta-btn" target="_blank">Start Learning Now &rarr;</a>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        &copy; ${new Date().getFullYear()} ${brandName} Platform. All rights reserved.<br>
        You received this email because you registered on ${brandName}.<br>
        Need help? Reply directly to this email or reach out to our team.
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Sends the customized welcome email to the newly registered user.
 *
 * @param {Object} options
 * @param {string} options.name - User's full name
 * @param {string} options.email - User's email address
 * @param {string} [options.clientUrl] - Base URL of client application
 * @returns {Promise<{success: boolean, message: string, preview?: boolean}>}
 */
async function sendWelcomeEmail({
  name,
  email,
  clientUrl,
  brandName = "VidLearn",
}) {
  try {
    const transporter = createTransporter();
    const htmlContent = generateWelcomeEmailHtml({
      name,
      email,
      clientUrl,
      brandName,
    });
    const fromAddress =
      process.env.EMAIL_FROM ||
      (process.env.EMAIL_USER
        ? `"${brandName}" <${process.env.EMAIL_USER}>`
        : `"${brandName}" <welcome@example.com>`);
    const subject = `Welcome to ${brandName}, ${name}! 🚀 Your Learning Journey Begins`;

    if (!transporter) {
      console.log("--------------------------------------------------------------------------------");
      console.log(`📨 [${brandName} Email Service - Simulation Mode]`);
      console.log(`   To: "${name}" <${email}>`);
      console.log(`   From: ${fromAddress}`);
      console.log(`   Subject: ${subject}`);
      console.log("   Status: Welcome email generated in simulation mode.");
      console.log("   💡 Tip: To send real emails, set EMAIL_USER and EMAIL_PASS (App Password) in your .env file.");
      console.log("--------------------------------------------------------------------------------");

      return {
        success: true,
        preview: true,
        message: "Welcome email generated in simulation mode (SMTP credentials not configured in .env).",
      };
    }

    // Send actual email via configured SMTP
    const info = await transporter.sendMail({
      from: fromAddress,
      to: email,
      subject,
      html: htmlContent,
      text: `Hello ${name}!\n\nWelcome to ${brandName}! Your account (${email}) has been successfully created.\n\nExplore our tutorial library at: ${clientUrl || "http://localhost:5173"}/library\n\nHappy Learning,\nThe ${brandName} Team`,
    });

    console.log(`✅ [${brandName} Email Service] Welcome email delivered to ${email} (Message ID: ${info.messageId})`);

    return {
      success: true,
      messageId: info.messageId,
      message: "Customized welcome email sent successfully.",
    };
  } catch (error) {
    console.error(`⚠️ [${brandName} Email Service] Failed to send welcome email to ${email}:`, error.message);

    // Provide friendly diagnosis for common Gmail authentication error
    if (error.code === "EAUTH" || (error.message && error.message.includes("535"))) {
      console.error("--------------------------------------------------------------------------------");
      console.error("🔑 [Gmail Authentication Required: 16-Character App Password]");
      console.error("   Google does not allow standard account passwords for SMTP authentication.");
      console.error("   To fix this in 1 minute:");
      console.error("   1. Open: https://myaccount.google.com/apppasswords");
      console.error("      (Make sure 2-Step Verification is enabled in Security tab first)");
      console.error(`   2. Generate an App Password for '${brandName}'`);
      console.error("   3. Paste the 16-character code into EMAIL_PASS in your .env file:");
      console.error("      EMAIL_PASS=xxxx xxxx xxxx xxxx");
      console.error("--------------------------------------------------------------------------------");
    }

    return {
      success: false,
      error: error.message,
    };
  }
}

module.exports = {
  sendWelcomeEmail,
  generateWelcomeEmailHtml,
};
