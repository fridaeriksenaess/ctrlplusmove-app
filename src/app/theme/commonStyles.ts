import { StyleSheet } from "react-native";
import colors from "./colors";

export const commonStyles = StyleSheet.create({
  // --- Section & Layout ---
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: 8,
    width: "90%",
    alignSelf: "center",
    marginTop: 24,
  },
  sectionCardContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionCardTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  sectionTitleCompact: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.textPrimary,
  },
  sectionControls: {
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  viewPlacement: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  preferenceContainer: {
    marginTop: 40,
    flex: 1,
    width: "100%",
    paddingBottom: 2,
  },
  preferenceCategory: {
    marginBottom: 16,
  },
  preferenceCategoryLast: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  centerContainer: {
    alignItems: "center",
  },

  // --- Schedule/Plan Layout ---
  scheduleContainer: {
    flex: 1,
    backgroundColor: "#EBF5FB",
  },
  scheduleHeaderContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 60,
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "space-between",
  },
  modeSwitchContainer: {
    flexDirection: "row",
    backgroundColor: "#D1E5F4",
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  modeButton: {
    flex: 1,
    padding: 8,
    borderRadius: 10,
  },
  modeButtonActive: {
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "600",
  },
  headerTitle2: {
    fontSize: 24,
    fontWeight: "600",
    alignSelf: "center",
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  // --- Stats & Timeline ---
  statContainer: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  timelineContainer: {
    width: "100%",
    marginTop: 20,
    marginBottom: 10,
  },
  timelineLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  timelineLabelText: {
    fontSize: 10,
    fontWeight: "600",
  },
  timelineTrack: {
    height: 18,
    borderRadius: 9,
    width: "100%",
    overflow: "hidden",
    position: "relative",
  },
  timelineBreak: {
    position: "absolute",
    height: "100%",
  },
  timelineCurrentIndicator: {
    position: "absolute",
    width: 1.5,
    height: "100%",
    zIndex: 30,
  },

  // --- DayCard Styles ---
  dayCardContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  dayCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  compactEventItem: {
    backgroundColor: "#EDF2F7",
    padding: 6,
    borderRadius: 6,
    marginBottom: 4,
    borderLeftWidth: 3,
  },
  compactEventTitle: {
    fontWeight: "bold",
    fontSize: 14,
  },
  compactEventTime: {
    fontSize: 12,
    color: "#666",
  },
  interruptToggleButton: {
    marginTop: 6,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
  },
  interruptToggleButtonActive: {
    backgroundColor: "#E8F5E9",
    borderColor: "#27AE60",
  },
  interruptToggleButtonInactive: {
    backgroundColor: "#FFF",
    borderColor: "#BDC3C7",
  },
  interruptToggleText: {
    fontSize: 12,
    fontWeight: "600",
  },
  interruptToggleTextActive: {
    color: "#1E8449",
  },
  interruptToggleTextInactive: {
    color: "#7F8C8D",
  },

  // --- Buttons & Tags ---
  primaryButton: {
    borderRadius: 8,
    width: "100%",
  },
  primaryButtonContent: {
    height: 48,
    paddingHorizontal: 8,
  },
  primaryButtonLabel: {
    fontSize: 12,
    width: "100%",
  },
  secondaryButton: {
    backgroundColor: "#95A5A6",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  compactHeaderButton: {
    paddingHorizontal: 12,
    height: 40,
    justifyContent: "center",
    marginRight: 0,
  },
  compactHeaderButtonLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    textTransform: "none",
  },
  tagContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    marginTop: 2,
  },
  tagButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 25,
    margin: 4,
    borderWidth: 2,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tagText: {
    fontSize: 12,
    fontWeight: "600",
  },
  logInSignUpButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  transparentButton: {
    backgroundColor: "transparent",
    borderRadius: 8,
  },

  // --- Inputs & Text ---
  inputLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  inputWrapper: {
    flex: 0.45,
  },
  bodyText: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  captionText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    textAlign: "center",
  },
  commentText: {
    fontSize: 16,
    marginTop: 8,
    color: colors.textPrimary,
    textAlign: "center",
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 16,
    marginTop: 8,
  },
  scheduleHeaderBlock: {
    marginBottom: 24,
  },
  scheduleHeaderInputsWrap: {
    position: "relative",
  },
  scheduleHeaderInfoAnchor: {
    position: "absolute",
    right: 6,
    top: -6,
    zIndex: 25,
  },
  scheduleHeaderInfoPressable: {
    borderRadius: 999,
    backgroundColor: colors.white,
  },
  scheduleHeaderInfoIcon: {
    margin: 0,
  },
  scheduleHeaderTooltip: {
    position: "absolute",
    top: 28,
    right: 0,
    width: 220,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    zIndex: 20,
  },
  scheduleHeaderTooltipText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  timeInputContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.white,
    padding: 10,
    borderRadius: 12,
    marginTop: 4,
    marginBottom: 6,
  },
  compactInput: {
    backgroundColor: colors.white,
    minHeight: 50,
    fontSize: 16,
    fontWeight: "bold",
  },
  compactInputOutline: {
    borderRadius: 16,
  },
  timeInputHelperText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  timeInputDefaultText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
  syncDescription: {
    textAlign: "center",
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  syncButton: {
    marginTop: 10,
    borderRadius: 12,
  },
  addBlockModalContainer: {
    backgroundColor: colors.white,
    margin: 20,
    borderRadius: 25,
    padding: 24,
    elevation: 5,
  },
  addBlockModalTitle: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
    color: "#333",
  },
  addBlockHelperText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 16,
  },
  addBlockTimeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  addBlockTimeColumn: {
    flex: 0.47,
  },
  addBlockLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  addBlockInputOutline: {
    borderRadius: 20,
  },
  addBlockInput: {
    backgroundColor: colors.white,
    height: 46,
  },
  addBlockInputContent: {
    fontSize: 17,
  },
  addBlockFieldHint: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
    marginLeft: 4,
  },
  addBlockFieldHintError: {
    color: "#C0392B",
  },
  addBlockWorkTypeSection: {
    marginBottom: 20,
  },
  addBlockWorkTypeAnchor: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#A5C8E4",
    borderRadius: 20,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 2,
    backgroundColor: colors.white,
    minHeight: 46,
  },
  addBlockWorkTypeText: {
    flex: 1,
    fontSize: 17,
    color: "#333",
  },
  addBlockWorkTypePlaceholder: {
    color: "#888",
  },
  addBlockChevronButton: {
    margin: 0,
  },
  addBlockSaveButton: {
    borderRadius: 10,
    width: "45%",
    alignSelf: "center",
    paddingVertical: 2,
  },
  addBlockSaveButtonLabel: {
    fontWeight: "bold",
    fontSize: 16,
  },
  inputGap: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 8,
  },
  textFieldContainer: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: colors.white,
  },

  searchBar: {
    backgroundColor: colors.ligthBlueBackground,
  },

  // --- Global UI elements ---
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 40,
    width: "90%",
    alignSelf: "center",
  },
  homeHeaderContainer: {
    marginTop: 72,
  },
  headerSection: {
    alignItems: "center",
  },
  headerActionContainer: {
    width: "90%",
    alignSelf: "center",
    marginTop: 48,
    alignItems: "flex-end",
    zIndex: 10,
  },
  logoutContainer: {
    width: "90%",
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 64,
    gap: 10,
  },
  logoutButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 1,
  },
  logoutButtonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoutButtonText: {
    fontSize: 12,
    lineHeight: 16,
    color: "white",
    fontWeight: "700",
    textAlignVertical: "center",
  },
  headerLogo: {
    width: 200,
    height: 80,
  },
  headerPrompt: {
    fontSize: 14,
    color: colors.primary,
    textAlign: "center",
    marginLeft: 12,
    flex: 1,
  },
  homeActivityCard: {
    marginTop: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },

  // --- Loading ---
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // --- Home / PlanCard ---
  homeScrollContent: {
    paddingBottom: 100,
    alignItems: "center",
  },
  planCardWrapper: {
    width: "90%",
    borderRadius: 15,
  },
  viewPlanButton: {
    backgroundColor: "#72AEE6",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  viewPlanButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 12,
  },
  planContentCenter: {
    alignItems: "center",
    marginBottom: 24,
  },
  timelineWrapper: {
    width: "100%",
    marginTop: 8,
  },
  planDivider: {
    backgroundColor: "#A9C9E8",
    height: 1,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
  },
  statValueText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
  statLabelText: {
    fontSize: 16,
    color: "#AAAAAA",
    marginTop: 8,
    textAlign: "center",
  },

  // --- Timeline ---
  timelineLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  timelineLabelTextAlt: {
    fontSize: 13,
    color: "#7F8C8D",
    fontWeight: "600",
  },
  timelineTrackOuter: {
    height: 18,
    width: "100%",
    backgroundColor: "#E3F2FD",
    borderRadius: 9,
    position: "relative",
    justifyContent: "center",
  },
  timelineTrackInner: {
    flex: 1,
    borderRadius: 9,
    overflow: "hidden",
    position: "relative",
  },
  timelineBreakBlock: {
    position: "absolute",
    backgroundColor: "#72AEE6",
    height: "100%",
  },
  timelineNowIndicator: {
    position: "absolute",
    top: -2,
    bottom: -2,
    width: 2.5,
    backgroundColor: "#000",
    zIndex: 10,
    borderRadius: 1,
  },

  // --- Schedule / Generate ---
  generateScrollStyle: {
    flex: 1,
    backgroundColor: colors.white,
  },
  generateScreen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  generateScrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  editScheduleScrollContent: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 150,
  },
  generateScrollContentStep2: {
    paddingTop: 62,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexGrow: 1, // CRITICAL: This allows the content to fill the screen
  },
  generateActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#F2F4F4", // Subtle separator line
  },
  generateButton: {
    backgroundColor: colors.primary,
    flex: 3,
    borderRadius: 12,
  },
  generateActionButtonContent: {
    minHeight: 38,
  },
  validationContainer: {
    backgroundColor: "#FDEDEC",
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F5B7B1",
  },
  generateValidationText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: "#943126",
    lineHeight: 18,
  },
  statusTextContainer: {
    marginVertical: 6,
    alignItems: "center",
  },
  generateStatusText: {
    textAlign: "center",
    marginTop: 0,
    marginBottom: 4,
    color: "#7F8C8D",
  },
  generateLoadingModal: {
    margin: 24,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: "center",
  },
  generateLoadingTitle: {
    marginTop: 16,
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
  },
  generateLoadingBody: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: "center",
  },
  generateLoadingStatus: {
    marginTop: 14,
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
    textAlign: "center",
  },
  generateLoadingQuote: {
    marginTop: 18,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
    textAlign: "center",
    fontStyle: "italic",
  },
  backToScheduleButton: {
    flex: 1,
    borderRadius: 12,
  },
  nextButton: {
    marginVertical: 20,
    marginTop: 8,
    borderRadius: 12,
  },
  editScheduleSaveButtonLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
    textTransform: "none",
  },
  editScheduleStickyBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: "#DCE8F5",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 10,
  },
  editScheduleStickyTextWrap: {
    flex: 1,
  },
  editScheduleStickyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  editScheduleStickySubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textSecondary,
  },
  editScheduleStickyButton: {
    minWidth: 150,
    borderRadius: 12,
  },
  scheduleContentFlex: {
    flex: 1,
  },
  modeSwitchText: {
    textAlign: "center",
  },

  // --- DayView ---
  dayViewScroll: {
    paddingHorizontal: 20,
  },
  dayNavRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  dayNavArrow: {
    padding: 8,
  },
  dayNavArrowText: {
    fontSize: 20,
    color: "#3498DB",
  },
  dayNavLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    color: "#2C3E50",
  },
  dayEventRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  dayEventTimeCol: {
    width: 65,
    paddingTop: 5,
  },
  dayEventTimeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#34495E",
  },
  dayEventDurationText: {
    fontSize: 11,
    color: "#95A5A6",
  },
  dayEventCardTouchable: {
    flex: 1,
  },
  dayEventCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 10,
    elevation: 3,
  },
  dayEventTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#2C3E50",
  },
  dayEventSubtitle: {
    fontSize: 13,
    color: "#7F8C8D",
    marginTop: 4,
  },
  dayViewEmpty: {
    textAlign: "center",
    marginTop: 40,
    color: "#7F8C8D",
  },

  // --- WeekView ---
  weekViewOuter: {
    flex: 1,
  },
  weekNavRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  weekNavArrow: {
    padding: 8,
  },
  weekNavArrowText: {
    fontSize: 20,
    color: "#3498DB",
  },
  weekNavLabel: {
    flex: 1,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "bold",
    color: "#2C3E50",
  },
  weekScrollContent: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  weekTimeCol: {
    width: 40,
    marginTop: 25,
  },
  weekTimeText: {
    fontSize: 10,
    color: "#999",
  },
  weekColumnsRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  weekDayColumnOuter: {
    alignItems: "center",
  },
  weekDayHeaderContainer: {
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  weekDayLabel: {
    fontSize: 12,
    fontWeight: "bold",
  },
  weekDayLabelToday: {
    color: "#3498DB",
  },
  weekDayLabelDefault: {
    color: "#2C3E50",
  },
  weekDayColumn: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  weekEventBlock: {
    position: "absolute",
    left: 2,
    right: 2,
    padding: 2,
    borderRadius: 2,
    borderLeftWidth: 3,
  },
  weekEventTitle: {
    fontSize: 8,
    fontWeight: "700",
  },
  progressBarStyling: {
    height: 24,
    borderRadius: 4,
    marginTop: 16,
    marginBottom: 16,
  },

  // --- Activity Completion Screen Specific ---
  completionContainer: {
    paddingHorizontal: 24,
    paddingVertical: 60,
    alignItems: "center",
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: 10,
    color: "#000",
  },
  completionSubtitle: {
    fontSize: 18,
    color: "#8E8E93",
    marginTop: 8,
    marginBottom: 30,
  },
  statsGridCard: {
    width: "100%",
    borderRadius: 15,
    backgroundColor: colors.white,
    elevation: 0,
    borderWidth: 1,
    borderColor: "#D1E1F5",
  },
  statsGridValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
  },
  statsGridLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  nextLevelStatusText: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginTop: 20,
  },
  messageBoxContainer: {
    width: "100%",
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#D1E1F5",
  },
  checkMarkIcon: {
    color: "#5B9D78",
  },
  claimRewardButton: {
    backgroundColor: "#5B9D78",
    borderRadius: 10,
    marginTop: 30,
    width: 200,
    height: 48,
    justifyContent: "center",
  },
  claimRewardLabel: {
    fontSize: 16,
    fontWeight: "600",
    textTransform: "none",
    color: colors.white,
  },
  achievementCard: {
    width: "90%",
    borderRadius: 15,
    backgroundColor: colors.white,
    marginTop: 25,
    elevation: 0,
    borderWidth: 1,
    borderColor: "#D1E1F5",
    alignSelf: "center",
  },
  achievementCardContent: {
    padding: 16,
    paddingBottom: 20,
  },
  achievementHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  achievementCountText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  achievementHelperText: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 14,
  },
  achievementToggleRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  achievementFilterButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#C8DDF0",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#F4F9FD",
  },
  achievementFilterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  achievementFilterButtonText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  achievementFilterButtonTextActive: {
    color: colors.white,
  },
  achievementBadgesFrame: {
    borderWidth: 1,
    borderColor: "#D1E1F5",
    borderRadius: 18,
    backgroundColor: "#FCFEFF",
    padding: 12,
  },
  achievementBadgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
  },
  achievementBadgeItem: {
    width: "48%",
    alignItems: "center",
  },
  achievementBadgeImageWrap: {
    position: "relative",
    marginBottom: 8,
  },
  achievementBadgeImage: {
    width: 86,
    height: 86,
  },
  achievementBadgeImageLocked: {
    opacity: 0.35,
  },
  achievementLockBadge: {
    position: "absolute",
    right: 2,
    top: 2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  achievementBadgeLabel: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 16,
    minHeight: 32,
  },
  achievementUnlockHint: {
    color: colors.textSecondary,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 15,
    marginTop: 4,
  },
  achievementUnlockedText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
  },
  achievementEmptyState: {
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 10,
  },
  achievementEmptyTitle: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  achievementEmptyText: {
    marginTop: 6,
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  achievementExpandButton: {
    marginTop: 12,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#EEF6FD",
  },
  achievementExpandButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "700",
  },
  seeAllAchievementsButton: {
    alignSelf: "stretch",
    borderRadius: 8,
    marginTop: 10,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 15,
    marginTop: 15,
    justifyContent: "flex-start",
  },

  // --- Current Activity Card ---
  currentActivityContainer: {
    marginTop: 48,
  },
  currentActivityHeaderContainer: {
    width: "100%",
  },
  currentActivityHeaderRightColumn: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },
  currentActivityHeaderText: {
    marginBottom: 8,
  },
  currentActivityHeaderSubtitle: {
    textAlign: "left",
    marginBottom: 8,
  },
  currentActivityBackButton: {
    alignSelf: "flex-start",
  },
  currentActivityProgressBar: {
    marginVertical: 8,
    height: 8,
    borderRadius: 4,
  },
  suggestedActivitiesCard: {
    marginTop: 32,
    marginBottom: 6,
  },
  suggestedActivitiesCardContent: {
    padding: 14,
    paddingBottom: 16,
  },
  suggestedSessionsList: {
    marginTop: 10,
    gap: 12,
    paddingRight: 8,
  },
  suggestedSessionItem: {
    width: 240,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D1E1F5",
    backgroundColor: "#F7FBFF",
    padding: 14,
  },
  suggestedSessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  suggestedSessionTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  suggestedSessionDuration: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
    backgroundColor: "#E7F1FB",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  suggestedSessionDescription: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  headerEditButton: {
    margin: -8,
  },
  modalContainer: {
    margin: 16,
    padding: 20,
    backgroundColor: "white",
    borderRadius: 12,
  },
}) as any;

export default commonStyles;
