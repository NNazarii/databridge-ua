// ── Helpers ───────────────────────────────────────────────────

function getRiskColor(score: number): string {
  if (score <= 30) return '#16A34A';
  if (score <= 60) return '#D97706';
  return '#DC2626';
}

function getRiskBgColor(level: string): string {
  if (level === 'low')      return '#F0FDF4';
  if (level === 'medium')   return '#FFFBEB';
  if (level === 'high')     return '#FFF7ED';
  return '#FEF2F2'; // critical
}

function getRiskBorderColor(level: string): string {
  if (level === 'low')    return '#16A34A';
  if (level === 'medium') return '#D97706';
  if (level === 'high')   return '#EA580C';
  return '#DC2626';
}

// ── Report Ready Template ─────────────────────────────────────

export interface ReportReadyParams {
  companyName:  string;
  edrpou:       string;
  riskScore:    number;
  riskLevel:    string;
  keyFindings:  string[];
  downloadUrl:  string;
  dashboardUrl: string;
}

export function reportReadyEmailHTML(params: ReportReadyParams): string {
  const {
    companyName, edrpou, riskScore, riskLevel,
    keyFindings, downloadUrl, dashboardUrl,
  } = params;

  const riskColor       = getRiskColor(riskScore);
  const riskBgColor     = getRiskBgColor(riskLevel);
  const riskBorderColor = getRiskBorderColor(riskLevel);
  const riskLevelUpper  = riskLevel.toUpperCase();

  const findingsRows = keyFindings.map(finding => `
    <tr>
      <td style="padding: 6px 0; vertical-align: top;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr>
            <td style="width: 24px; vertical-align: top; padding-top: 1px;">
              <span style="color: #16A34A; font-size: 15px; font-weight: bold;">&#10003;</span>
            </td>
            <td style="color: #374151; font-size: 14px; line-height: 1.5;">
              ${escapeHtml(finding)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Compliance Report Ready — DataBridge UA</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F3F4F6; font-family: Arial, Helvetica, sans-serif; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">

  <!-- Outer wrapper -->
  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #F3F4F6; padding: 24px 0;">
    <tr>
      <td align="center">

        <!-- Email container -->
        <table cellpadding="0" cellspacing="0" border="0" width="600" style="max-width: 600px; background-color: #FFFFFF; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">

          <!-- HEADER -->
          <tr>
            <td style="background-color: #1E3A5F; padding: 30px 32px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td>
                    <p style="margin: 0; color: #FFFFFF; font-size: 24px; font-weight: bold; letter-spacing: -0.5px;">DataBridge UA</p>
                    <p style="margin: 6px 0 0; color: rgba(255,255,255,0.75); font-size: 12px;">Ukrainian Company Compliance Intelligence</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding: 32px;">

              <!-- Title -->
              <h1 style="margin: 0 0 12px; color: #1E3A5F; font-size: 22px; font-weight: bold; line-height: 1.3;">
                Your Compliance Report is Ready
              </h1>

              <!-- Intro paragraph -->
              <p style="margin: 0 0 24px; color: #4B5563; font-size: 15px; line-height: 1.6;">
                Your compliance verification report for <strong style="color: #111827;">${escapeHtml(companyName)}</strong>
                (EDRPOU: <strong style="color: #111827;">${escapeHtml(edrpou)}</strong>) has been generated and is ready for download.
              </p>

              <!-- Risk Score Card -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 28px;">
                <tr>
                  <td align="center">
                    <table cellpadding="0" cellspacing="0" border="0"
                      style="background-color: ${riskBgColor}; border: 1.5px solid ${riskBorderColor}; border-radius: 8px; padding: 20px 32px; min-width: 200px;">
                      <tr>
                        <td align="center">
                          <p style="margin: 0 0 6px; color: #6B7280; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.8px;">Risk Score</p>
                          <p style="margin: 0 0 8px;">
                            <span style="color: ${riskColor}; font-size: 48px; font-weight: bold; line-height: 1;">${riskScore}</span>
                            <span style="color: #9CA3AF; font-size: 18px; margin-left: 4px;">/ 100</span>
                          </p>
                          <span style="display: inline-block; background-color: ${riskColor}; color: #FFFFFF; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.8px; padding: 4px 14px; border-radius: 99px;">
                            ${riskLevelUpper} RISK
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Key Findings -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 28px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 12px; color: #1E3A5F; font-size: 16px; font-weight: bold;">Key Findings</p>
                    <table cellpadding="0" cellspacing="0" border="0" width="100%"
                      style="background-color: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 6px; padding: 12px 16px;">
                      <tbody>
                        ${findingsRows}
                      </tbody>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Primary CTA -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 16px;">
                <tr>
                  <td align="center">
                    <a href="${downloadUrl}"
                      style="display: inline-block; background-color: #1E3A5F; color: #FFFFFF; font-size: 16px; font-weight: bold; text-decoration: none; padding: 16px 40px; border-radius: 8px; letter-spacing: 0.2px;">
                      Download Report (PDF)
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Secondary link -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="${dashboardUrl}"
                      style="color: #2577EB; font-size: 14px; text-decoration: none; font-weight: 500;">
                      View in Dashboard &#8594;
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 24px 32px; border-top: 1px solid #E5E7EB;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td>
                    <p style="margin: 0 0 6px; color: #6B7280; font-size: 13px;">This report was generated by <strong>DataBridge UA</strong>.</p>
                    <p style="margin: 0 0 12px; color: #6B7280; font-size: 13px;">
                      Questions? Contact <a href="mailto:support@databridge.eu" style="color: #2577EB; text-decoration: none;">support@databridge.eu</a>
                    </p>
                    <p style="margin: 0 0 12px; color: #9CA3AF; font-size: 11px; line-height: 1.5;">
                      This email contains confidential compliance information.<br>
                      If you received this in error, please delete it immediately.
                    </p>
                    <p style="margin: 0; color: #9CA3AF; font-size: 11px;">&copy; 2026 DataBridge UA. All rights reserved.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
        <!-- /Email container -->

      </td>
    </tr>
  </table>
  <!-- /Outer wrapper -->

</body>
</html>`;
}

// ── Payment Confirmation Template ─────────────────────────────

export interface PaymentConfirmationParams {
  planName: string;
  amount:   string;
}

export function paymentConfirmationEmailHTML(params: PaymentConfirmationParams): string {
  const { planName, amount } = params;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Confirmed — DataBridge UA</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F3F4F6; font-family: Arial, Helvetica, sans-serif;">

  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #F3F4F6; padding: 24px 0;">
    <tr>
      <td align="center">
        <table cellpadding="0" cellspacing="0" border="0" width="600" style="max-width: 600px; background-color: #FFFFFF; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">

          <!-- HEADER -->
          <tr>
            <td style="background-color: #1E3A5F; padding: 30px 32px;">
              <p style="margin: 0; color: #FFFFFF; font-size: 24px; font-weight: bold;">DataBridge UA</p>
              <p style="margin: 6px 0 0; color: rgba(255,255,255,0.75); font-size: 12px;">Ukrainian Company Compliance Intelligence</p>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding: 32px;">

              <!-- Checkmark icon -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <div style="display: inline-block; width: 56px; height: 56px; background-color: #F0FDF4; border-radius: 50%; text-align: center; line-height: 56px;">
                      <span style="color: #16A34A; font-size: 28px; font-weight: bold;">&#10003;</span>
                    </div>
                  </td>
                </tr>
              </table>

              <h1 style="margin: 0 0 12px; color: #1E3A5F; font-size: 22px; font-weight: bold; text-align: center;">
                Payment Confirmed!
              </h1>
              <p style="margin: 0 0 24px; color: #4B5563; font-size: 15px; line-height: 1.6; text-align: center;">
                Thank you for subscribing to the <strong style="color: #111827;">${escapeHtml(planName)}</strong> plan.<br>
                Your payment of <strong style="color: #111827;">${escapeHtml(amount)}</strong> has been processed successfully.
              </p>

              <!-- Plan info box -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 28px;">
                <tr>
                  <td style="background-color: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 6px; padding: 16px 20px;">
                    <p style="margin: 0 0 4px; color: #1E40AF; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px;">Active Plan</p>
                    <p style="margin: 0; color: #1E3A5F; font-size: 20px; font-weight: bold;">${escapeHtml(planName)}</p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="center">
                    <a href="https://databridge-ua.vercel.app/dashboard"
                      style="display: inline-block; background-color: #1E3A5F; color: #FFFFFF; font-size: 16px; font-weight: bold; text-decoration: none; padding: 16px 40px; border-radius: 8px;">
                      Go to Dashboard &#8594;
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background-color: #F8FAFC; padding: 24px 32px; border-top: 1px solid #E5E7EB;">
              <p style="margin: 0 0 6px; color: #6B7280; font-size: 13px;">Thank you for choosing <strong>DataBridge UA</strong>.</p>
              <p style="margin: 0 0 12px; color: #6B7280; font-size: 13px;">
                Questions? Contact <a href="mailto:support@databridge.eu" style="color: #2577EB; text-decoration: none;">support@databridge.eu</a>
              </p>
              <p style="margin: 0; color: #9CA3AF; font-size: 11px;">&copy; 2026 DataBridge UA. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
}

// ── Utility ───────────────────────────────────────────────────

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
