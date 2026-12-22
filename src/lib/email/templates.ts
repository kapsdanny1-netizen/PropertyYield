import type { Property } from "@/types";

const shell = (title: string, bodyHtml: string) => `
<!doctype html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#070c18;font-family:Inter,Helvetica,Arial,sans-serif;color:#e2e8f0">
  <div style="max-width:600px;margin:32px auto;background:#0d1627;border:1px solid rgba(237,176,74,0.2);border-radius:20px;overflow:hidden">
    <div style="padding:24px 32px;background:linear-gradient(135deg,#0d1627,#13213d);border-bottom:1px solid rgba(237,176,74,0.2)">
      <span style="color:#edb04a;font-weight:800;font-size:20px;letter-spacing:-0.5px">Property</span><span style="color:#ffffff;font-weight:800;font-size:20px;letter-spacing:-0.5px">Yield</span>
      <span style="float:right;font-size:11px;color:#94a3b8;border:1px solid #334155;padding:4px 10px;border-radius:999px">SIMULATED · DEMO MODE</span>
    </div>
    <div style="padding:32px">
      <h1 style="margin:0 0 16px;font-size:22px;color:#ffffff">${title}</h1>
      ${bodyHtml}
    </div>
    <div style="padding:20px 32px;background:#080e1c;color:#64748b;font-size:12px;border-top:1px solid #1e293b">
      PropertyYield operates in Demo Mode for this workspace. All investments, shares and payouts are virtual and involve no real money.
    </div>
  </div>
</body></html>`;

export function buildRentPayoutEmail(input: {
  recipientName: string;
  amountLabel: string;
  propertyTitle: string;
  shares: number;
  periodLabel: string;
}) {
  const subject = `Rental income received: ${input.amountLabel} from ${input.propertyTitle}`;
  const text = `Hello ${input.recipientName},\n\nGreat news — your simulated rental distribution of ${input.amountLabel} for ${input.propertyTitle} (${input.periodLabel}) has been credited to your virtual wallet.\n\nShares held: ${input.shares.toLocaleString()}\n\nThis is a Demo Mode payout — no real money was transferred.\n\n— PropertyYield Investor Relations`;
  const html = shell(
    "Your rental income has arrived",
    `<p style="color:#cbd5e1;line-height:1.6">Hello ${input.recipientName},</p>
     <p style="color:#cbd5e1;line-height:1.6">Your simulated monthly rental distribution from <strong style="color:#fff">${input.propertyTitle}</strong> (${input.periodLabel}) is now in your virtual wallet.</p>
     <div style="background:#13213d;border:1px solid #2b3b5e;border-radius:14px;padding:20px;margin:24px 0;text-align:center">
       <div style="color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:1px">Credited to Virtual Wallet</div>
       <div style="color:#edb04a;font-size:32px;font-weight:800;margin-top:6px">${input.amountLabel}</div>
       <div style="color:#94a3b8;font-size:12px;margin-top:8px">${input.shares.toLocaleString()} shares held</div>
     </div>`
  );
  return { subject, text, html };
}

export function buildInvestmentConfirmationEmail(input: {
  recipientName: string;
  propertyTitle: string;
  shares: number;
  amountLabel: string;
  monthlyIncomeLabel: string;
  reference: string;
}) {
  const subject = `Order confirmed: ${input.shares.toLocaleString()} shares in ${input.propertyTitle}`;
  const text = `Hello ${input.recipientName},\n\nYour simulated investment in ${input.propertyTitle} is confirmed.\n\nShares acquired: ${input.shares.toLocaleString()}\nTotal invested (virtual): ${input.amountLabel}\nProjected monthly income: ${input.monthlyIncomeLabel}\nReference: ${input.reference}\n\n— PropertyYield (Demo Mode)`;
  const html = shell(
    "Investment confirmed",
    `<p style="color:#cbd5e1">Hello ${input.recipientName}, welcome to <strong style="color:#fff">${input.propertyTitle}</strong>!</p>
     <table style="width:100%;color:#cbd5e1;font-size:14px;border-collapse:collapse;margin-top:20px">
       <tr><td style="padding:10px 0;border-bottom:1px solid #1e293b">Shares acquired</td><td style="text-align:right;color:#fff;font-weight:600">${input.shares.toLocaleString()}</td></tr>
       <tr><td style="padding:10px 0;border-bottom:1px solid #1e293b">Investment amount</td><td style="text-align:right;color:#fff;font-weight:600">${input.amountLabel}</td></tr>
       <tr><td style="padding:10px 0;border-bottom:1px solid #1e293b">Est. monthly income</td><td style="text-align:right;color:#edb04a;font-weight:700">${input.monthlyIncomeLabel}</td></tr>
       <tr><td style="padding:10px 0">Reference</td><td style="text-align:right">${input.reference}</td></tr>
     </table>`
  );
  return { subject, text, html };
}

export function buildNewPropertyEmail(input: { property: Property }) {
  const subject = `New on PropertyYield: ${input.property.title} in ${input.property.city} (${input.property.expectedYield}% target yield)`;
  const text = `A new opportunity just listed: ${input.property.title} (${input.property.city}). Offering value: $${input.property.price.toLocaleString()} · Target net yield: ${input.property.expectedYield}% · Share price: $${input.property.sharePrice}. Explore it on PropertyYield Demo Mode.`;
  const html = shell(
    input.property.title,
    `<p style="color:#cbd5e1;line-height:1.6">${input.property.tagline}</p>
     <div style="color:#cbd5e1;font-size:14px;margin-top:16px">Location: <strong style="color:#fff">${input.property.city}, ${input.property.country}</strong></div>
     <div style="color:#edb04a;font-size:22px;font-weight:800;margin-top:12px">${input.property.expectedYield}% target net yield</div>`
  );
  return { subject, text, html };
}
