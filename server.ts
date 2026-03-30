import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route to send email
  app.post("/api/send-email", async (req, res) => {
    const { formData, cartItems, inquiryId } = req.body;

    if (!formData || !cartItems) {
      return res.status(400).json({ error: "Missing data" });
    }

    const itemsList = cartItems.map((item: any) => `- ${item.name}`).join('\n');
    const itemsListHtml = cartItems.map((item: any) => `<li>${item.name}</li>`).join('');
    
    // Always use the Shared (Public) App URL for the inquiry link to avoid Google login prompts
    const sharedUrl = 'https://ais-pre-cwl6onq5ztiyy3aknjllqm-197094126776.europe-west2.run.app';
    const printUrl = `${sharedUrl}?id=${inquiryId}`;

    const emailBody = `
Nová poptávka cateringu

Zákazník: ${formData.firstName} ${formData.lastName}
Email: ${formData.email}
Telefon: ${formData.phone}
Typ akce: ${formData.eventType}
Datum: ${formData.eventDate}
Čas: ${formData.arrivalTime || 'Neuvedeno'}
Počet osob: ${formData.numPeople}
Místo: ${formData.location}
Inventář: ${formData.includeInventory ? 'ANO' : 'NE'}
Vlastní jídlo: ${formData.customFood || 'Neuvedeno'}

Vybrané položky:
${itemsList}

Poznámka:
${formData.note || 'Bez poznámky'}

Odkaz pro tisk: ${printUrl}
    `.trim();

    const htmlBody = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #000; border-bottom: 1px solid #eee; padding-bottom: 10px;">Nová poptávka cateringu</h2>
        <p><strong>Zákazník:</strong> ${formData.firstName} ${formData.lastName}</p>
        <p><strong>Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
        <p><strong>Telefon:</strong> ${formData.phone}</p>
        <p><strong>Typ akce:</strong> ${formData.eventType}</p>
        <p><strong>Datum:</strong> ${formData.eventDate}</p>
        <p><strong>Čas:</strong> ${formData.arrivalTime || 'Neuvedeno'}</p>
        <p><strong>Počet osob:</strong> ${formData.numPeople}</p>
        <p><strong>Místo:</strong> ${formData.location}</p>
        <p><strong>Inventář:</strong> ${formData.includeInventory ? 'ANO' : 'NE'}</p>
        <p><strong>Vlastní jídlo:</strong> ${formData.customFood || 'Neuvedeno'}</p>
        
        <h3 style="margin-top: 20px;">Vybrané položky:</h3>
        <ul style="padding-left: 20px;">
          ${itemsListHtml}
        </ul>
        
        <h3 style="margin-top: 20px;">Poznámka:</h3>
        <p style="background: #f9f9f9; padding: 15px; border-radius: 5px; font-style: italic;">
          ${formData.note || 'Bez poznámky'}
        </p>

        <div style="margin-top: 30px; text-align: center; padding: 20px; background: #f9f9f9; border-radius: 10px;">
          <p style="margin-bottom: 15px; font-weight: bold;">Odkaz pro tisk a detail poptávky:</p>
          <a href="${printUrl}" style="background-color: #039a41; color: #fff; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Zobrazit a vytisknout poptávku</a>
          <p style="font-size: 11px; color: #999; margin-top: 10px;">${printUrl}</p>
        </div>
        
        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;" />
        <p style="font-size: 12px; color: #999;">Tento email byl automaticky vygenerován systémem Catering Voznica.</p>
      </div>
    `;

    // Check if SMTP is configured
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error("SMTP is not configured. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS in environment variables.");
      return res.status(500).json({ error: "Email service not configured" });
    }

    const host = process.env.SMTP_HOST || "";
    const port = parseInt(process.env.SMTP_PORT || "587");
    const isSecure = process.env.SMTP_SECURE === "true";

    console.log(`Attempting to send email via ${host} as ${process.env.SMTP_USER}...`);

    try {
      // Configure transporter
      const transporterOptions: any = {
        host: host,
        port: port,
        secure: isSecure,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
      };

      // Special handling for Gmail to improve reliability
      if (host.includes('gmail.com')) {
        transporterOptions.service = 'gmail';
        // When using 'service', host/port/secure are handled automatically by nodemailer
        delete transporterOptions.host;
        delete transporterOptions.port;
        delete transporterOptions.secure;
      }

      const transporter = nodemailer.createTransport(transporterOptions);

      // Verify connection configuration
      try {
        await transporter.verify();
      } catch (verifyError) {
        console.error("SMTP Verification Error:", verifyError);
        return res.status(500).json({ error: "Email authentication failed. Check your credentials." });
      }

      // Send to owner
      await transporter.sendMail({
        from: `"Catering Voznica" <${process.env.SMTP_USER}>`,
        to: "voznicad@gmail.com, voznicavlastimil@seznam.cz",
        subject: `Nová poptávka cateringu - ${formData.firstName} ${formData.lastName}`,
        text: emailBody,
        html: htmlBody,
      });

      // Send confirmation to customer
      await transporter.sendMail({
        from: `"Catering Voznica" <${process.env.SMTP_USER}>`,
        to: formData.email,
        subject: "Potvrzení přijetí vaší poptávky - Catering Voznica",
        text: `Dobrý den,\n\nděkujeme za vaši poptávku. Brzy se vám ozveme s konkrétní cenovou nabídkou.\n\nShrnutí vaší poptávky:\n\n${emailBody}\n\nS pozdravem,\nCatering Voznica`,
        html: `
          <div style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #000;">Dobrý den,</h2>
            <p>děkujeme za vaši poptávku. Brzy se vám ozveme s konkrétní cenovou nabídkou.</p>
            
            <div style="border: 1px solid #eee; padding: 20px; border-radius: 8px; margin-top: 20px;">
              <h3 style="margin-top: 0;">Shrnutí vaší poptávky:</h3>
              ${htmlBody.replace('<h2 style="color: #000; border-bottom: 1px solid #eee; padding-bottom: 10px;">Nová poptávka cateringu</h2>', '')}
            </div>
            
            <p style="margin-top: 30px;">S pozdravem,<br><strong>Catering Voznica</strong></p>
          </div>
        `,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Email sending error:", error);
      res.status(500).json({ error: "Failed to send email" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
