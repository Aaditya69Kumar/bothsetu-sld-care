import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRight,
  ChevronLeft,
  ClipboardCheck,
  Download,
  FileText,
  Printer,
  UserPlus,
} from 'lucide-react-native';
import {
  DEMO_CHILDREN,
  DEMO_REPORT,
  ScreeningReport,
  useStore,
} from '../store/useStore';
import {
  AREA_METADATA,
  SCREENING_KIT_INTRO,
  ScreeningArea,
  formatSummaryLine,
  getResultLevel,
} from '../lib/screeningKit';
import { exportScreeningReportPdf, printScreeningReport } from '../lib/pdfReport';
import { showAlert } from '../lib/alerts';
import { COLORS } from '../theme';
import BottomNav from './BottomNav';

function getScoreForArea(report: ScreeningReport, area: ScreeningArea): number | null {
  if (area === 'dyslexia') return report.dyslexia_score;
  if (area === 'dysgraphia') return report.dysgraphia_score;
  return report.dyscalculia_score;
}

export default function ScreeningReportScreen() {
  const {
    activeReport,
    selectedChildId,
    setSelectedChildId,
    children,
    user,
    goBack,
    setScreen,
    setActiveNavTab,
    loadScreeningReport,
    showOnboardingTour,
  } = useStore();

  const [showFullTemplate, setShowFullTemplate] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const child = children.find((c) => c.id === selectedChildId) || children[0];
  const effectiveChildId =
    child?.id || (user.isGuest ? 'child_demo_aarav' : 'quick_test');
  const isTourPreview = showOnboardingTour && !child && !activeReport;

  useEffect(() => {
    if (!showOnboardingTour && effectiveChildId) {
      loadScreeningReport(effectiveChildId);
    }
  }, [effectiveChildId, loadScreeningReport, showOnboardingTour]);

  const report = activeReport || (user.isGuest || isTourPreview ? DEMO_REPORT : null);

  const handleExportPdf = async () => {
    if (!report) return;
    setExporting(true);
    try {
      await exportScreeningReportPdf(report);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch (err: any) {
      showAlert('PDF Export Failed', err?.message || 'Could not generate PDF report.');
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = async () => {
    if (!report) return;
    try {
      await printScreeningReport(report);
    } catch (err: any) {
      showAlert('Print Failed', err?.message || 'Could not print report.');
    }
  };

  if (!report) {
    return (
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.emptyHeader}>
            <Pressable onPress={goBack} style={styles.backBtn}>
              <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
            </Pressable>
            <Text style={styles.emptyPageTitle}>Screening Result</Text>
          </View>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <ClipboardCheck size={28} color={COLORS.green} strokeWidth={2.2} />
            </View>
            <Text style={styles.emptyTitle}>No Screening Result Yet</Text>
            <Text style={styles.emptyDesc}>
              Complete the Dyslexia, Dysgraphia, Dyscalculia, or combined All-in-One checklist to generate and save a full screening report.
            </Text>
            <Pressable onPress={() => setScreen('choose-test')} style={styles.emptyPrimary}>
              <Text style={styles.emptyPrimaryText}>Take a Screening Test</Text>
              <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.2} />
            </Pressable>
            {children.length === 0 && !user.isGuest && (
              <Pressable onPress={() => setScreen('add-child')} style={styles.emptySecondary}>
                <UserPlus size={16} color={COLORS.green} />
                <Text style={styles.emptySecondaryText}>+ Add Child Profile First</Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  const effectiveChild = child || DEMO_CHILDREN[0];
  const displayName =
    report.details?.child_name || report.child_name || effectiveChild.full_name;
  const displayAge = report.details?.age || effectiveChild.age || 8;
  const assessedAreas: ScreeningArea[] =
    report.assessed_areas && report.assessed_areas.length > 0
      ? report.assessed_areas
      : (['dyslexia', 'dysgraphia', 'dyscalculia'] as ScreeningArea[]).filter(
          (a) => getScoreForArea(report, a) !== null && getScoreForArea(report, a) !== undefined
        );
  const displayedAreas = assessedAreas.filter((area) => {
    const score = getScoreForArea(report, area);
    return score !== null && score !== undefined;
  });

  const reportDetails = report.details || {
    child_name: displayName,
    age: displayAge,
    class_grade: effectiveChild.class_grade || 'Not specified',
    language_of_instruction: effectiveChild.preferred_language || 'English',
    date: report.test_date || 'Today',
    respondent_name: user.name || 'Parent/Teacher',
    respondent_role: user.role || 'Parent',
    known_duration: 'At least 6 months',
  };

  const signsNoticed = report.signs_noticed || [];
  const nextSteps =
    report.next_steps && report.next_steps.length > 0
      ? report.next_steps
      : [
          ...assessedAreas.map((area) => {
            const score = getScoreForArea(report, area) ?? 0;
            return `${AREA_METADATA[area].shortTitle}: ${getResultLevel(score).nextStep}.`;
          }),
          SCREENING_KIT_INTRO.visionHearingStep,
        ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable onPress={goBack} style={styles.backBtn}>
            <ChevronLeft size={20} color={COLORS.green} strokeWidth={2.4} />
          </Pressable>
          <View style={styles.topRight}>
            {isTourPreview && (
              <View style={styles.samplePill}>
                <Text style={styles.sampleText}>Sample Result</Text>
              </View>
            )}
            <Pressable onPress={handlePrint} style={styles.printBtn}>
              <Printer size={18} color={COLORS.green} strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>

        {children.length > 1 && (
          <View style={styles.childChips}>
            {children.map((c) => {
              const active = c.id === effectiveChildId;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => setSelectedChildId(c.id)}
                  style={[styles.childChip, active && styles.childChipActive]}
                >
                  <Text style={[styles.childChipText, active && { color: '#FFFFFF' }]}>
                    {c.full_name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View>
          <Text style={styles.heading}>Screening result</Text>
          <Text style={styles.subtitle}>
            {displayName}, age {displayAge} • {report.test_type} • {report.test_date}
          </Text>
        </View>

        <View style={styles.cardsWrap}>
          {displayedAreas.map((area) => {
            const meta = AREA_METADATA[area];
            const score = getScoreForArea(report, area) ?? 0;
            const info = getResultLevel(score);
            const pct = Math.min(100, Math.max(4, Math.round((score / 30) * 100)));
            const fillColor =
              score >= 18 ? COLORS.red : score >= 10 ? COLORS.amber : COLORS.greenBar;

            return (
              <View key={area} style={styles.areaCard}>
                <Text style={styles.areaLabel}>{meta.cardLabel}</Text>
                <View style={styles.areaRow}>
                  <Text style={styles.areaLevel}>{info.level}</Text>
                  <Text style={styles.areaPoints}>{score} of 30 points</Text>
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: fillColor }]} />
                </View>
                <Text style={styles.areaStep}>{info.shortNextStep}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>This is not a diagnosis.</Text>
          <Text style={styles.noticeBody}>{SCREENING_KIT_INTRO.shortNotice}</Text>
        </View>

        <View style={styles.templateCard}>
          <Pressable
            onPress={() => setShowFullTemplate((v) => !v)}
            style={styles.templateHeader}
          >
            <View style={styles.templateLeft}>
              <FileText size={16} color={COLORS.green} />
              <Text style={styles.templateTitle}>Full Report Details</Text>
            </View>
            <Text style={styles.toggleText}>{showFullTemplate ? 'Hide' : 'Show'}</Text>
          </Pressable>

          {showFullTemplate && (
            <View style={styles.templateBody}>
              <View style={styles.tplSection}>
                <Text style={styles.tplHeading}>1. DETAILS</Text>
                <View style={styles.detailsGrid}>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Child: </Text>
                    <Text style={styles.detailVal}>{reportDetails.child_name}</Text>
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Age: </Text>
                    <Text style={styles.detailVal}>{reportDetails.age}</Text>
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Class: </Text>
                    <Text style={styles.detailVal}>{reportDetails.class_grade || '—'}</Text>
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Language: </Text>
                    <Text style={styles.detailVal}>
                      {reportDetails.language_of_instruction || '—'}
                    </Text>
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Date: </Text>
                    <Text style={styles.detailVal}>{reportDetails.date}</Text>
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Answered by: </Text>
                    <Text style={styles.detailVal}>
                      {reportDetails.respondent_role}
                      {reportDetails.respondent_name ? ` (${reportDetails.respondent_name})` : ''}
                    </Text>
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailKey}>Known child for: </Text>
                    <Text style={styles.detailVal}>{reportDetails.known_duration}</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.tplSection}>
                <Text style={styles.tplHeading}>2. SUMMARY</Text>
                {assessedAreas.map((area) => {
                  const score = getScoreForArea(report, area) ?? 0;
                  return (
                    <View key={area} style={styles.summaryRow}>
                      <Text style={styles.bodyText}>{formatSummaryLine(area, score)}</Text>
                    </View>
                  );
                })}
              </View>

              <View style={styles.tplSection}>
                <Text style={styles.tplHeading}>3. SIGNS NOTICED (ANSWERED &ldquo;OFTEN&rdquo;)</Text>
                {signsNoticed.length > 0 ? (
                  signsNoticed.map((sign) => (
                    <View key={sign.id} style={styles.signRow}>
                      <View style={styles.signTag}>
                        <Text style={styles.signTagText}>
                          {(AREA_METADATA[sign.area]?.shortTitle || sign.area).toUpperCase()} #
                          {sign.number}
                        </Text>
                      </View>
                      <Text style={[styles.bodyText, { flex: 1 }]}>{sign.question}</Text>
                    </View>
                  ))
                ) : (
                  <View style={styles.mutedBox}>
                    <Text style={styles.mutedText}>
                      No questions were answered &ldquo;Often&rdquo; in this test.
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.tplSection}>
                <Text style={styles.tplHeading}>4. STRENGTHS</Text>
                <View style={styles.strengthBox}>
                  <Text style={styles.bodyText}>
                    {report.strengths?.trim() || 'No strengths note was added for this screening.'}
                  </Text>
                </View>
              </View>

              <View style={styles.tplSection}>
                <Text style={styles.tplHeading}>5. NEXT STEPS</Text>
                {nextSteps.map((step, idx) => (
                  <Text key={idx} style={styles.bodyText}>
                    •  {step}
                  </Text>
                ))}
              </View>

              <View style={[styles.tplSection, styles.tplNotice]}>
                <Text style={styles.tplHeading}>6. NOTICE</Text>
                <Text style={styles.tplNoticeText}>
                  {report.notice || SCREENING_KIT_INTRO.reportNotice}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.bottomActions}>
          <Pressable
            onPress={handleExportPdf}
            disabled={exporting}
            style={styles.downloadBtn}
          >
            <Download size={18} color={COLORS.green} strokeWidth={2.4} />
            <Text style={styles.downloadText}>
              {exporting ? 'Generating PDF...' : downloaded ? 'PDF Downloaded ✓' : 'Download full report (PDF)'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setActiveNavTab('services');
              setScreen('services');
            }}
            style={styles.specialistBtn}
          >
            <Text style={styles.specialistText}>Find a specialist</Text>
          </Pressable>
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 24, gap: 14 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.creamBtn, alignItems: 'center', justifyContent: 'center' },
  printBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.creamBtn, alignItems: 'center', justifyContent: 'center' },
  samplePill: { backgroundColor: COLORS.greenLight, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  sampleText: { color: COLORS.green, fontSize: 12.5, fontWeight: '700' },
  childChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  childChip: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.borderInput, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5 },
  childChipActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  childChipText: { fontSize: 13, fontWeight: '600', color: '#37493D' },
  heading: { fontSize: 26, fontWeight: '700', color: COLORS.text },
  subtitle: { fontSize: 15.5, color: COLORS.textSecondary, marginTop: 2 },
  cardsWrap: { gap: 12 },
  areaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  areaLabel: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  areaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  areaLevel: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  areaPoints: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  barTrack: { height: 10, backgroundColor: '#EDF2EC', borderRadius: 5, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5 },
  areaStep: { fontSize: 14, fontWeight: '500', color: COLORS.textSecondary },
  noticeCard: {
    backgroundColor: COLORS.cardSoft,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderWarm,
    gap: 4,
  },
  noticeTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  noticeBody: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  templateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  templateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 15,
    backgroundColor: '#FAF9F6',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF3EC',
  },
  templateLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  templateTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  toggleText: { fontSize: 14, fontWeight: '600', color: COLORS.green },
  templateBody: { padding: 18, gap: 16 },
  tplSection: { gap: 6 },
  tplHeading: { fontSize: 13.5, fontWeight: '700', color: COLORS.green, letterSpacing: 0.4 },
  detailsGrid: {
    backgroundColor: COLORS.cardSoft,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ECE5D9',
    padding: 12,
    gap: 4,
  },
  detailLine: { fontSize: 14, color: COLORS.text },
  detailKey: { color: COLORS.subtle },
  detailVal: { fontWeight: '700', color: COLORS.text },
  summaryRow: { backgroundColor: '#FAF9F6', borderRadius: 12, borderWidth: 1, borderColor: '#EEF3EC', padding: 10 },
  bodyText: { fontSize: 14, color: '#37493D', lineHeight: 20 },
  signRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(254,242,242,0.7)',
    borderWidth: 1,
    borderColor: COLORS.redBorder,
    borderRadius: 12,
    padding: 10,
  },
  signTag: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.redBorder,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  signTagText: { fontSize: 12, fontWeight: '700', color: '#991B1B' },
  mutedBox: { backgroundColor: COLORS.cardSoft, borderRadius: 12, padding: 10 },
  mutedText: { fontSize: 14, color: COLORS.muted, fontStyle: 'italic' },
  strengthBox: {
    backgroundColor: 'rgba(235,247,238,0.65)',
    borderWidth: 1,
    borderColor: '#CDE5D3',
    borderRadius: 12,
    padding: 12,
  },
  tplNotice: { borderTopWidth: 1, borderTopColor: '#EEF3EC', paddingTop: 10 },
  tplNoticeText: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 19 },
  bottomActions: { gap: 10, marginTop: 2 },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 14,
  },
  downloadText: { fontSize: 15.5, fontWeight: '700', color: COLORS.green },
  specialistBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5D9',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
  },
  specialistText: { fontSize: 15.5, fontWeight: '600', color: COLORS.text },
  emptyHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  emptyPageTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
  },
  emptyIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: COLORS.greenLight, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 21, fontWeight: '700', color: COLORS.text },
  emptyDesc: { fontSize: 15.5, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22 },
  emptyPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.green,
    borderRadius: 999,
    paddingVertical: 14,
    width: '100%',
    marginTop: 6,
  },
  emptyPrimaryText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '600' },
  emptySecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.creamBtn,
    borderRadius: 999,
    paddingVertical: 12,
    width: '100%',
  },
  emptySecondaryText: { color: COLORS.green, fontSize: 13.5, fontWeight: '600' },
});
