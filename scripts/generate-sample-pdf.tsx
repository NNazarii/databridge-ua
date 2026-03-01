/**
 * DataBridge UA — Sample Report PDF Generator
 * Run: npx tsx scripts/generate-sample-pdf.tsx
 *
 * Generates: public/samples/sample-report-nova-post-en.pdf
 */

import React from 'react';
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  renderToBuffer,
} from '@react-pdf/renderer';
import * as fs   from 'node:fs';
import * as path from 'node:path';

// ── Palette ───────────────────────────────────────────────────────────────────

const BLUE    = '#2577eb';
const GREEN   = '#16a34a';
const GRAY_HI = '#111827';  // headings
const GRAY_MD = '#6b7280';  // labels / secondary
const GRAY_LO = '#f9fafb';  // subtle backgrounds
const BORDER  = '#e5e7eb';

// ── Styles ────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  // Base page
  page: {
    fontFamily:      'Helvetica',
    fontSize:        10,
    color:           GRAY_HI,
    backgroundColor: '#ffffff',
  },

  // ── Cover ─────────────────────────────────────────────────────────────────
  coverBanner: {
    backgroundColor: BLUE,
    paddingTop:      48,
    paddingBottom:   36,
    paddingLeft:     48,
    paddingRight:    48,
  },
  coverBrand: {
    fontSize:    22,
    fontFamily:  'Helvetica-Bold',
    color:       '#ffffff',
  },
  coverTagline: {
    fontSize: 11,
    color:    'rgba(255,255,255,0.75)',
    marginTop: 4,
  },
  coverBody: {
    paddingTop:    36,
    paddingLeft:   48,
    paddingRight:  48,
    paddingBottom: 48,
  },
  coverTitle: {
    fontSize:    26,
    fontFamily:  'Helvetica-Bold',
    color:       GRAY_HI,
    lineHeight:  1.25,
    marginBottom: 6,
  },
  coverSubtitle: {
    fontSize: 12,
    color:    GRAY_MD,
    marginBottom: 36,
  },
  infoBox: {
    backgroundColor: GRAY_LO,
    borderRadius:    8,
    padding:         24,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom:  10,
  },
  infoLabel: {
    width:    110,
    fontSize: 10,
    color:    GRAY_MD,
  },
  infoValue: {
    flex:       1,
    fontSize:   10,
    fontFamily: 'Helvetica-Bold',
    color:      GRAY_HI,
  },
  infoValueRed: {
    flex:       1,
    fontSize:   10,
    fontFamily: 'Helvetica-Bold',
    color:      '#dc2626',
  },
  coverRiskPill: {
    marginTop:          28,
    backgroundColor:    '#dcfce7',
    borderRadius:       20,
    paddingTop:         10,
    paddingBottom:      10,
    paddingLeft:        20,
    paddingRight:       20,
    alignSelf:          'flex-start',
  },
  coverRiskText: {
    fontSize:   13,
    fontFamily: 'Helvetica-Bold',
    color:      GREEN,
  },
  watermark: {
    position:  'absolute',
    top:       300,
    left:      50,
    transform: 'rotate(-35deg)',
  },
  watermarkText: {
    fontSize:   80,
    fontFamily: 'Helvetica-Bold',
    color:      '#eeeeee',
  },

  // ── Interior pages ─────────────────────────────────────────────────────────
  interior: {
    paddingTop:    36,
    paddingLeft:   48,
    paddingRight:  48,
    paddingBottom: 72,   // room for footer
  },
  pageHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'flex-end',
    borderBottomWidth:  2,
    borderBottomColor:  BLUE,
    borderBottomStyle:  'solid',
    paddingBottom:      10,
    marginBottom:       24,
  },
  pageTitle: {
    fontSize:   18,
    fontFamily: 'Helvetica-Bold',
    color:      GRAY_HI,
  },
  pageCompany: {
    fontSize: 9,
    color:    GRAY_MD,
  },

  // Section heading
  sectionHeading: {
    fontSize:    11,
    fontFamily:  'Helvetica-Bold',
    color:       GRAY_HI,
    marginTop:   20,
    marginBottom: 8,
  },

  // Risk score card
  riskCard: {
    flexDirection:      'row',
    alignItems:         'center',
    backgroundColor:    '#f0fdf4',
    borderRadius:       8,
    padding:            20,
    marginBottom:       24,
    borderLeftWidth:    4,
    borderLeftColor:    GREEN,
    borderLeftStyle:    'solid',
  },
  riskCircle: {
    width:           64,
    height:          64,
    borderRadius:    32,
    backgroundColor: GREEN,
    alignItems:      'center',
    justifyContent:  'center',
    marginRight:     20,
  },
  riskNumber: {
    fontSize:   22,
    fontFamily: 'Helvetica-Bold',
    color:      '#ffffff',
    textAlign:  'center',
  },
  riskOfTotal: {
    fontSize:  8,
    color:     'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  riskLevelText: {
    fontSize:   16,
    fontFamily: 'Helvetica-Bold',
    color:      GREEN,
  },
  riskSubText: {
    fontSize:  10,
    color:     GRAY_MD,
    marginTop: 3,
  },

  // Table
  thead: {
    flexDirection:    'row',
    backgroundColor:  GRAY_LO,
    borderBottomWidth:1,
    borderBottomColor:BORDER,
    borderBottomStyle:'solid',
    paddingTop:    8,
    paddingBottom: 8,
    paddingLeft:   12,
    paddingRight:  12,
  },
  th: {
    fontSize:   8,
    fontFamily: 'Helvetica-Bold',
    color:      GRAY_MD,
    textTransform: 'uppercase',
    flex:        1,
  },
  trow: {
    flexDirection:     'row',
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    borderBottomStyle: 'solid',
    paddingTop:    8,
    paddingBottom: 8,
    paddingLeft:   12,
    paddingRight:  12,
  },
  td: {
    flex:     1,
    fontSize: 10,
    color:    GRAY_HI,
  },
  tdMono: {
    flex:       1,
    fontSize:   9,
    color:      GRAY_MD,
    fontFamily: 'Courier',
  },

  // Badge
  badgeClear: {
    backgroundColor: '#dcfce7',
    borderRadius:    10,
    paddingTop:      2,
    paddingBottom:   2,
    paddingLeft:     8,
    paddingRight:    8,
    fontSize:        9,
    fontFamily:      'Helvetica-Bold',
    color:           GREEN,
    alignSelf:       'flex-start',
  },

  // Info box (blue tint)
  infoBlue: {
    backgroundColor: '#eff6ff',
    borderRadius:    6,
    padding:         14,
    marginBottom:    16,
  },
  infoBlueText: {
    fontSize:   10,
    color:      '#1e40af',
    lineHeight: 1.6,
  },
  // Info box (green tint)
  infoGreen: {
    backgroundColor: '#f0fdf4',
    borderRadius:    6,
    padding:         14,
    marginBottom:    16,
  },
  infoGreenText: {
    fontSize:   10,
    color:      '#15803d',
    lineHeight: 1.6,
  },
  // Info box (yellow tint — disclaimer)
  infoYellow: {
    backgroundColor: '#fef9c3',
    borderRadius:    6,
    padding:         14,
    marginTop:       16,
  },
  infoYellowText: {
    fontSize:   8,
    color:      '#92400e',
    lineHeight: 1.5,
  },

  // Footer
  footer: {
    position:     'absolute',
    bottom:       28,
    left:         48,
    right:        48,
    borderTopWidth:  1,
    borderTopColor:  BORDER,
    borderTopStyle:  'solid',
    paddingTop:      8,
    flexDirection:   'row',
    justifyContent:  'space-between',
  },
  footerLeft: {
    fontSize:   8,
    fontFamily: 'Helvetica-Bold',
    color:      GRAY_MD,
  },
  footerRight: {
    fontSize: 8,
    color:    GRAY_MD,
  },
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function Footer({ page }: { page: number }) {
  return (
    <View style={s.footer}>
      <Text style={s.footerLeft}>⚠ SAMPLE REPORT — DataBridge UA</Text>
      <Text style={s.footerRight}>
        databridge-ua.vercel.app · Page {page} of 3
      </Text>
    </View>
  );
}

function Watermark() {
  return (
    <View style={s.watermark}>
      <Text style={s.watermarkText}>SAMPLE</Text>
    </View>
  );
}

// ── Document ──────────────────────────────────────────────────────────────────

function SampleReport() {
  return (
    <Document
      title="DataBridge UA — Nova Post Compliance Report (Sample)"
      author="DataBridge UA"
      subject="Company Compliance Verification Report"
      keywords="compliance, sanctions, AML, Ukraine, Nova Post"
    >
      {/* ══════════════════════════════════════════════════════════
          PAGE 1 — COVER
          ══════════════════════════════════════════════════════════ */}
      <Page size="A4" style={s.page}>

        {/* Blue banner */}
        <View style={s.coverBanner}>
          <Text style={s.coverBrand}>DataBridge UA</Text>
          <Text style={s.coverTagline}>Ukrainian Company Compliance Intelligence</Text>
        </View>

        <View style={s.coverBody}>
          <Text style={s.coverTitle}>
            Company Compliance{'\n'}Verification Report
          </Text>
          <Text style={s.coverSubtitle}>
            AML · Sanctions · Ownership · Financial Summary
          </Text>

          {/* Info table */}
          <View style={s.infoBox}>
            {(
              [
                ['Company',   'Nova Post (Нова Пошта)',             false],
                ['EDRPOU',    '32945678',                           false],
                ['Sector',    'Logistics & Courier Services',       false],
                ['Language',  'English',                            false],
                ['Generated', 'March 2026',                         false],
                ['Report',    'SAMPLE — Not for commercial use',    true ],
              ] as [string, string, boolean][]
            ).map(([label, value, isRed]) => (
              <View key={label} style={s.infoRow}>
                <Text style={s.infoLabel}>{label}:</Text>
                <Text style={isRed ? s.infoValueRed : s.infoValue}>{value}</Text>
              </View>
            ))}
          </View>

          {/* Risk preview pill */}
          <View style={s.coverRiskPill}>
            <Text style={s.coverRiskText}>
              ✓  Risk Score: 22/100  —  LOW RISK
            </Text>
          </View>
        </View>

        <Watermark />
      </Page>

      {/* ══════════════════════════════════════════════════════════
          PAGE 2 — EXECUTIVE SUMMARY
          ══════════════════════════════════════════════════════════ */}
      <Page size="A4" style={s.page}>
        <View style={s.interior}>

          {/* Page header */}
          <View style={s.pageHeader}>
            <Text style={s.pageTitle}>Executive Summary</Text>
            <Text style={s.pageCompany}>Nova Post (Нова Пошта) · EDRPOU 32945678</Text>
          </View>

          {/* Risk score card */}
          <View style={s.riskCard}>
            <View style={s.riskCircle}>
              <Text style={s.riskNumber}>22</Text>
              <Text style={s.riskOfTotal}>/100</Text>
            </View>
            <View>
              <Text style={s.riskLevelText}>LOW RISK</Text>
              <Text style={s.riskSubText}>No sanctions matches · Clean ownership structure</Text>
              <Text style={[s.riskSubText, { marginTop: 2 }]}>
                Score below 30 indicates minimal compliance risk
              </Text>
            </View>
          </View>

          {/* Sanctions Screening */}
          <Text style={s.sectionHeading}>Sanctions Screening</Text>
          <View>
            <View style={s.thead}>
              <Text style={[s.th, { flex: 2 }]}>Sanctions List</Text>
              <Text style={s.th}>Screening Result</Text>
            </View>
            {(
              [
                ['OFAC SDN (USA)',           '✅  Clear — No matches'],
                ['EU Consolidated List',     '✅  Clear — No matches'],
                ['UK HM Treasury List',      '✅  Clear — No matches'],
                ['UA NAZK Registry',         '✅  Clear — No matches'],
              ] as [string, string][]
            ).map(([list, result]) => (
              <View key={list} style={s.trow}>
                <Text style={[s.td, { flex: 2 }]}>{list}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.badgeClear}>{result}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Key Findings */}
          <Text style={s.sectionHeading}>Key Findings</Text>
          <View style={s.infoBlue}>
            <Text style={s.infoBlueText}>
              Nova Post is one of Ukraine&apos;s largest private courier and logistics companies,
              founded in 2001 and headquartered in Kyiv. The company passed all sanctions
              screening checks with no matches across OFAC, EU, UK, and Ukrainian registries.{'\n\n'}
              Ownership structure is transparent and fully disclosed. No beneficial owner appears
              on any international watchlist. Court record search returned no active criminal
              proceedings or significant civil disputes.
            </Text>
          </View>

          {/* Company Information */}
          <Text style={s.sectionHeading}>Company Information</Text>
          <View>
            <View style={s.thead}>
              <Text style={s.th}>Field</Text>
              <Text style={s.th}>Value</Text>
            </View>
            {(
              [
                ['Legal Status',  'Active — LLC'],
                ['Founded',       '2001, Kyiv, Ukraine'],
                ['Sector',        'Logistics & Courier Services'],
                ['Headquarters',  'Kyiv, Boryspilska St 9, 02099'],
                ['Employees',     '~35,000 (2023)'],
                ['Website',       'novaposhta.ua'],
              ] as [string, string][]
            ).map(([field, value]) => (
              <View key={field} style={s.trow}>
                <Text style={[s.td, { color: GRAY_MD }]}>{field}</Text>
                <Text style={s.td}>{value}</Text>
              </View>
            ))}
          </View>

        </View>
        <Footer page={2} />
        <Watermark />
      </Page>

      {/* ══════════════════════════════════════════════════════════
          PAGE 3 — DETAILED ANALYSIS
          ══════════════════════════════════════════════════════════ */}
      <Page size="A4" style={s.page}>
        <View style={s.interior}>

          {/* Page header */}
          <View style={s.pageHeader}>
            <Text style={s.pageTitle}>Detailed Analysis</Text>
            <Text style={s.pageCompany}>Nova Post (Нова Пошта) · EDRPOU 32945678</Text>
          </View>

          {/* Founders & Beneficial Owners */}
          <Text style={s.sectionHeading}>Founders & Beneficial Owners</Text>
          <View>
            <View style={s.thead}>
              <Text style={[s.th, { flex: 2 }]}>Name</Text>
              <Text style={s.th}>Role</Text>
              <Text style={s.th}>Share</Text>
              <Text style={s.th}>Country</Text>
            </View>
            {(
              [
                ['Viacheslav Klymov',       'CEO',          '25%', 'Ukraine'],
                ['Volodymyr Popereshniuk',  'Co-founder',   '35%', 'Ukraine'],
                ['Kateryna Rozhkova',       'Board Member', '15%', 'Ukraine'],
              ] as [string, string, string, string][]
            ).map(([name, role, share, country]) => (
              <View key={name} style={s.trow}>
                <Text style={[s.td, { flex: 2, fontFamily: 'Helvetica-Bold' }]}>{name}</Text>
                <Text style={s.td}>{role}</Text>
                <Text style={s.td}>{share}</Text>
                <Text style={s.td}>{country}</Text>
              </View>
            ))}
          </View>

          {/* Financial Summary */}
          <Text style={s.sectionHeading}>Financial Summary</Text>
          <View>
            <View style={s.thead}>
              <Text style={s.th}>Year</Text>
              <Text style={s.th}>Revenue</Text>
              <Text style={s.th}>Net Income</Text>
              <Text style={s.th}>Employees</Text>
            </View>
            {(
              [
                ['2023', '\u20B442.1B', '\u20B43.8B', '35,000'],
                ['2022', '\u20B435.7B', '\u20B42.9B', '32,000'],
                ['2021', '\u20B428.4B', '\u20B42.1B', '28,000'],
              ] as [string, string, string, string][]
            ).map(([year, rev, inc, emp]) => (
              <View key={year} style={s.trow}>
                <Text style={[s.td, { fontFamily: 'Helvetica-Bold' }]}>{year}</Text>
                <Text style={s.td}>{rev}</Text>
                <Text style={s.td}>{inc}</Text>
                <Text style={s.td}>{emp}</Text>
              </View>
            ))}
          </View>

          {/* Legal Proceedings */}
          <Text style={s.sectionHeading}>Legal Proceedings</Text>
          <View style={s.infoGreen}>
            <Text style={s.infoGreenText}>
              ✅  No active court cases found. Database search across the Unified Court Register
              of Ukraine returned no criminal proceedings, significant civil disputes, or
              enforcement actions against the company or its principals.
            </Text>
          </View>

          {/* AML / PEP */}
          <Text style={s.sectionHeading}>AML / PEP Screening</Text>
          <View style={s.infoGreen}>
            <Text style={s.infoGreenText}>
              ✅  No beneficial owner or director identified as a Politically Exposed Person (PEP).
              No adverse media results matching the company or its key personnel.
              Transaction monitoring indicators: Normal.
            </Text>
          </View>

          {/* Disclaimer */}
          <View style={s.infoYellow}>
            <Text style={s.infoYellowText}>
              DISCLAIMER: This is a SAMPLE report for demonstration purposes only. Data shown is
              illustrative and may not reflect current corporate status. DataBridge UA does not
              warrant the accuracy or completeness of sample data. Full verified reports are
              generated in real-time from official Ukrainian government registries.{'\n'}
              Full reports available at: databridge-ua.vercel.app
            </Text>
          </View>

        </View>
        <Footer page={3} />
        <Watermark />
      </Page>

    </Document>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const outDir  = path.join(process.cwd(), 'public', 'samples');
  const outFile = path.join(outDir, 'sample-report-nova-post-en.pdf');

  fs.mkdirSync(outDir, { recursive: true });

  console.log('Generating sample PDF...');
  const buffer = await renderToBuffer(<SampleReport />);
  fs.writeFileSync(outFile, buffer);

  const sizeKB = Math.round(fs.statSync(outFile).size / 1024);
  console.log(`Done: ${outFile} (${sizeKB} KB)`);
}

main().catch((err: unknown) => {
  console.error('Error:', err);
  process.exit(1);
});
