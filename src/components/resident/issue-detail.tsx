"use client";

import Link from "next/link";
import { useState } from "react";
import {
  flagCommentAction,
  flagIssueAction,
  requestOtpAction,
  submitAppealAction,
} from "@/lib/actions/resident";
import type { TenantConfig } from "@/lib/tenants/types";
import { useDemoData } from "./demo-store";
import { useI18n } from "./i18n";
import { CategoryArt } from "./issue-card";
import { Icon } from "./icons";
import {
  Card,
  primaryButton,
  ProgressBar,
  secondaryButton,
  StepTracker,
} from "./ui";

export default function IssueDetail({
  tenant,
  issueId,
}: {
  tenant: TenantConfig;
  issueId: string;
}) {
  const {
    getIssue,
    toggleSupport,
    isSupported,
    rsvpTownhall,
    submitTownhallView,
    submitComment,
  } = useDemoData();
  const { t } = useI18n();
  const issue = getIssue(issueId);
  const [justSupported, setJustSupported] = useState(false);
  const [showViewForm, setShowViewForm] = useState(false);
  const [viewDraft, setViewDraft] = useState<string | null>(null);
  const [viewSent, setViewSent] = useState(false);
  const [rsvpPending, setRsvpPending] = useState(false);
  const [viewPending, setViewPending] = useState(false);
  const [verifyIntent, setVerifyIntent] = useState<
    "support" | "rsvp" | "view" | "comment" | null
  >(null);
  const [pendingAttending, setPendingAttending] = useState(true);
  const [pendingViewText, setPendingViewText] = useState("");
  const [pendingCommentText, setPendingCommentText] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentPending, setCommentPending] = useState(false);
  const [commentSent, setCommentSent] = useState(false);
  const [reportedComments, setReportedComments] = useState<string[]>([]);
  const [commentFlagReasons, setCommentFlagReasons] = useState<
    Record<string, string>
  >({});
  const [showAllComments, setShowAllComments] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [helpful, setHelpful] = useState<"yes" | "no" | null>(null);
  const [appealReason, setAppealReason] = useState("");
  const [appealPending, setAppealPending] = useState(false);
  const [appealSent, setAppealSent] = useState(false);
  const [flagReason, setFlagReason] = useState("");
  const [flagPending, setFlagPending] = useState(false);
  const [flagSent, setFlagSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [supportPending, setSupportPending] = useState(false);
  const [showVerify, setShowVerify] = useState(false);
  const [verifyPhone, setVerifyPhone] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyCodeSent, setVerifyCodeSent] = useState(false);
  const [verifyDemoCode, setVerifyDemoCode] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [verifyPending, setVerifyPending] = useState(false);
  const base = `/${tenant.slug}`;
  const viewText = viewDraft ?? issue?.townhall?.myView ?? "";
  const comments = issue?.comments ?? [];
  const visibleComments = showAllComments ? comments : comments.slice(0, 3);
  const townhall = issue?.townhall;
  const mapUrl = townhall
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${townhall.venue} ${townhall.address}`,
      )}`
    : null;
  const whatsappReminder =
    townhall && tenant.whatsapp
      ? `https://wa.me/${tenant.whatsapp}?text=${encodeURIComponent(
          t("townhall.reminderMessage", {
            date: townhall.date,
            venue: townhall.venue,
          }),
        )}`
      : null;

  if (!issue) {
    return (
      <Card className="p-6 text-center">
        <Icon name="file" size={40} className="mx-auto text-muted" />
        <h1 className="mt-3 text-xl font-bold text-ink">
          {t("issues.empty")}
        </h1>
        <Link href={`${base}/issues`} className={primaryButton("mt-5")}>
          {t("common.back")}
        </Link>
      </Card>
    );
  }

  const area = tenant.areas.find((item) => item.id === issue.areaId);
  const supported = isSupported(issue.id);
  const remaining = Math.max(0, issue.threshold - issue.supporters);
  const currentStep =
    issue.status === "answered" ? 4 : issue.status === "townhall_scheduled" ? 3 : 2;
  const frozenAtThreshold =
    issue.frozen && issue.status === "collecting" && remaining <= 0;

  const statusTitle = frozenAtThreshold
    ? t("issue.statusFrozen")
    : issue.status === "answered"
      ? t("issue.statusAnswered")
      : issue.status === "townhall_scheduled"
        ? t("issue.statusTownhall")
        : t("issue.statusCollecting");

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: issue?.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // User cancelled the share sheet.
    }
  }

  async function handleSupport() {
    if (!issue) return;
    setSupportPending(true);
    const result = await toggleSupport(issue.id);
    setSupportPending(false);
    if (result.ok) {
      setJustSupported(result.supported);
      return;
    }
    if (result.error === "AUTH_REQUIRED") {
      setVerifyIntent("support");
      setShowVerify(true);
      return;
    }
    setVerifyError(t("support.error"));
  }

  async function handleRsvp() {
    if (!issue?.townhall) return;
    const attending = !issue.townhall.myRsvp;
    setRsvpPending(true);
    const result = await rsvpTownhall(issue.townhall.id, attending);
    setRsvpPending(false);
    if (result.ok) return;
    if (result.error === "AUTH_REQUIRED") {
      setPendingAttending(attending);
      setVerifyIntent("rsvp");
      setShowVerify(true);
      return;
    }
    setVerifyError(t("support.error"));
  }

  async function handleSubmitView() {
    if (!issue?.townhall) return;
    const text = viewText.trim();
    if (text.length < 2) return;
    setViewPending(true);
    const result = await submitTownhallView(issue.townhall.id, text);
    setViewPending(false);
    if (result.ok) {
      setViewDraft(null);
      setViewSent(true);
      return;
    }
    if (result.error === "AUTH_REQUIRED") {
      setPendingViewText(text);
      setVerifyIntent("view");
      setShowVerify(true);
      return;
    }
    setVerifyError(t("support.error"));
  }

  async function sendVerifyCode() {
    setVerifyError("");
    setVerifyPending(true);
    const result = await requestOtpAction(verifyPhone);
    setVerifyPending(false);
    if (!result.ok) {
      setVerifyError(t("report.otpSendError"));
      return;
    }
    setVerifyDemoCode(result.demoCode ?? "");
    setVerifyCodeSent(true);
  }

  async function verifyAndContinue() {
    if (!issue) return;
    setVerifyError("");
    setVerifyPending(true);

    if (verifyIntent === "support") {
      const result = await toggleSupport(issue.id, {
        phone: verifyPhone,
        code: verifyCode,
      });
      setVerifyPending(false);
      if (!result.ok) {
        setVerifyError(t("support.error"));
        return;
      }
      setShowVerify(false);
      setJustSupported(result.supported);
      return;
    }

    if (verifyIntent === "rsvp" && issue.townhall) {
      const result = await rsvpTownhall(
        issue.townhall.id,
        pendingAttending,
        { phone: verifyPhone, code: verifyCode },
      );
      setVerifyPending(false);
      if (!result.ok) {
        setVerifyError(t("support.error"));
        return;
      }
      setShowVerify(false);
      return;
    }

    if (verifyIntent === "view" && issue.townhall) {
      const result = await submitTownhallView(
        issue.townhall.id,
        pendingViewText,
        { phone: verifyPhone, code: verifyCode },
      );
      setVerifyPending(false);
      if (!result.ok) {
        setVerifyError(t("support.error"));
        return;
      }
      setShowVerify(false);
      setViewDraft(null);
      setViewSent(true);
      return;
    }

    if (verifyIntent === "comment") {
      const result = await submitComment(issue.id, pendingCommentText, {
        phone: verifyPhone,
        code: verifyCode,
      });
      setVerifyPending(false);
      if (!result.ok) {
        setVerifyError(t("support.error"));
        return;
      }
      setShowVerify(false);
      setCommentText("");
      setCommentSent(true);
      return;
    }

    setVerifyPending(false);
  }

  async function handleFlag() {
    if (!issue || flagReason.trim().length < 4) return;
    setFlagPending(true);
    const result = await flagIssueAction({
      tenantSlug: tenant.slug,
      issueId: issue.id,
      reason: flagReason.trim(),
      details: "",
    });
    setFlagPending(false);
    if (result.ok) {
      setFlagSent(true);
      setFlagReason("");
    }
  }

  async function handleAppeal() {
    if (!issue || appealReason.trim().length < 8) return;
    setAppealPending(true);
    const result = await submitAppealAction({
      tenantSlug: tenant.slug,
      issueId: issue.id,
      reason: appealReason.trim(),
    });
    setAppealPending(false);
    if (result.ok) {
      setAppealSent(true);
      setAppealReason("");
    }
  }

  async function handleSubmitComment() {
    if (!issue || commentText.trim().length < 2) return;
    const body = commentText.trim();
    setCommentPending(true);
    const result = await submitComment(issue.id, body);
    setCommentPending(false);
    if (result.ok) {
      setCommentText("");
      setCommentSent(true);
      return;
    }
    if (result.error === "AUTH_REQUIRED") {
      setPendingCommentText(body);
      setVerifyIntent("comment");
      setShowVerify(true);
      return;
    }
  }

  async function handleFlagComment(commentId: string) {
    const reason = (commentFlagReasons[commentId] ?? "").trim();
    if (reason.length < 4) return;
    const result = await flagCommentAction({
      tenantSlug: tenant.slug,
      commentId,
      reason,
    });
    if (result.ok) {
      setReportedComments((current) => [...current, commentId]);
      setCommentFlagReasons((current) => ({ ...current, [commentId]: "" }));
    }
  }

  return (
    <div className="pb-24">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`${base}/issues`}
          className="flex min-h-11 items-center gap-2 text-base font-bold text-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Icon name="arrowLeft" size={22} />
          {t("common.back")}
        </Link>
        <button
          type="button"
          onClick={share}
          className="flex min-h-11 items-center gap-2 rounded-none border border-line px-3 text-base font-bold text-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Icon name="share" size={22} />
          {t("common.share")}
        </button>
      </div>

      {copied && (
        <p role="status" className="mt-2 text-base font-semibold text-support">
          {t("issue.copied")}
        </p>
      )}

      <div className="mt-4">
        <p className="text-base font-semibold text-muted">{area?.name}</p>
        <h1 className="mt-1 font-heading text-2xl font-bold leading-tight text-ink">
          {issue.title}
        </h1>
        <p className="mt-1 text-base text-muted">{tenant.name}</p>
        {issue.assisted && (
          <p className="mt-2 rounded-none bg-[#FEF3C7] px-3 py-2 text-base font-semibold text-[#92400E]">
            {t("issue.assisted")}
          </p>
        )}
      </div>

      <Card className="mt-4 border-primary/30 bg-[#E7F1F5] p-5">
        <p className="text-base font-bold text-primary">
          {statusTitle}
        </p>
        <p className="mt-2 text-2xl font-bold text-ink">
          {Math.min(issue.supporters, issue.threshold)} {t("common.of")}{" "}
          {issue.threshold} {t("common.neighbours")}
        </p>
        <div className="mt-3">
          <ProgressBar
            value={Math.min(issue.supporters, issue.threshold)}
            max={issue.threshold}
            label={`${issue.supporters} of ${issue.threshold}`}
          />
        </div>
        <p className="mt-3 text-lg font-semibold text-ink">
          {issue.status === "collecting"
            ? remaining > 0
              ? t("issues.moreNeeded", { count: remaining })
              : t("issues.townhallCalled")
            : issue.status === "townhall_scheduled"
              ? issue.townhall?.date
              : issue.response?.publishedAt}
        </p>
      </Card>

      <CategoryArt
        category={issue.category}
        className="mt-4 h-40 w-full rounded-none"
      />

      <div className="mt-6">
        <StepTracker
          current={currentStep as 1 | 2 | 3 | 4}
          labels={[
            t("issue.reported"),
            t("issue.support"),
            t("issue.discuss"),
            t("issue.answer"),
          ]}
        />
      </div>

      <section className="mt-6">
        <h2 className="font-heading text-xl font-bold text-ink">
          {t("issue.whatProblem")}
        </h2>
        <p className="mt-2 text-lg leading-relaxed text-ink">
          {issue.description}
        </p>
      </section>

      {issue.townhall && (
        <Card className="mt-6 p-5">
          <h2 className="font-heading text-xl font-bold text-ink">
            {t("issue.townhall")}
          </h2>
          <p className="mt-2 text-lg font-bold text-ink">
            {issue.townhall.date}
          </p>
          <p className="text-base text-muted">
            {issue.townhall.time} · {issue.townhall.venue}
          </p>
          <p className="mt-1 text-base text-muted">{issue.townhall.address}</p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center gap-1 text-base font-semibold text-primary underline underline-offset-4"
              >
                <Icon name="map" size={20} />
                {t("townhall.openMap")}
              </a>
            )}
            {whatsappReminder && (
              <a
                href={whatsappReminder}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center text-base font-semibold text-primary underline underline-offset-4"
              >
                {t("townhall.remindWhatsApp")}
              </a>
            )}
            {tenant.phone && (
              <a
                href={`tel:${tenant.phone.replace(/\s/g, "")}`}
                className="flex min-h-11 items-center gap-1 text-base font-semibold text-primary underline underline-offset-4"
              >
                <Icon name="phone" size={20} />
                {t("townhall.callOffice")}
              </a>
            )}
          </div>

          <div className="mt-4">
            <h3 className="text-base font-bold text-ink">
              {t("townhall.whatHappens")}
            </h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-base text-muted">
              <li>{t("townhall.point1")}</li>
              <li>{t("townhall.point2")}</li>
              <li>{t("townhall.point3")}</li>
            </ol>
          </div>

          <p className="mt-3 text-base font-semibold text-support">
            {t("townhall.rsvpCount", { count: issue.townhall.rsvpCount })}
          </p>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={handleRsvp}
              disabled={rsvpPending}
              className={
                issue.townhall.myRsvp ? secondaryButton() : primaryButton()
              }
            >
              <Icon name="check" size={24} />
              {rsvpPending
                ? t("common.loading")
                : issue.townhall.myRsvp
                  ? t("issue.rsvpDone")
                  : t("issue.rsvp")}
            </button>
            {issue.townhall.myRsvp && (
              <p className="rounded-none bg-[#DCFCE7] p-3 text-base font-semibold text-success">
                {t("issue.rsvpConfirmed")}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowViewForm((current) => !current)}
              className={secondaryButton()}
            >
              {t("issue.cantCome")}
            </button>
          </div>

          <p className="mt-3 text-base text-muted">
            {t("townhall.helpGettingThere")}
          </p>

          {issue.townhall.myView && !showViewForm && (
            <p className="mt-3 rounded-none bg-[#E7F1F5] p-3 text-base leading-snug text-ink">
              <span className="font-bold">{t("issue.yourView")}: </span>
              {issue.townhall.myView}
            </p>
          )}

          {issue.townhall.proposals.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <h3 className="text-base font-bold text-ink">
                {t("townhall.proposals")}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-base leading-snug text-muted">
                {issue.townhall.proposals.map((proposal) => (
                  <li key={proposal}>{proposal}</li>
                ))}
              </ul>
            </div>
          )}

          {showViewForm && (
            <div className="mt-4 border-t border-line pt-4">
              <label
                htmlFor="view-text"
                className="block text-base font-bold text-ink"
              >
                {t("issue.yourView")}
              </label>
              <textarea
                id="view-text"
                rows={3}
                value={viewText}
                onChange={(event) => setViewDraft(event.target.value)}
                placeholder={t("report.descriptionPlaceholder")}
                className="mt-2 w-full rounded-none border-2 border-line bg-surface px-4 py-3 text-lg text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
              />
              <button
                type="button"
                disabled={viewPending || viewText.trim().length < 2}
                onClick={handleSubmitView}
                className={primaryButton("mt-3")}
              >
                {viewPending ? t("common.loading") : t("issue.sendView")}
              </button>
              {(viewSent || issue.townhall.myView) && (
                <p className="mt-2 text-base font-semibold text-support">
                  {t("issue.viewSent")}
                </p>
              )}
            </div>
          )}
        </Card>
      )}

      {issue.status !== "collecting" && (
        <Card className="mt-6 p-5">
          <h2 className="font-heading text-xl font-bold text-ink">
            {t("comment.discussion")}
          </h2>
          <p className="mt-1 text-base text-muted">
            {comments.length === 0 ? t("comment.empty") : null}
          </p>
          <div className="mt-3 space-y-3">
            {visibleComments.map((comment) => (
              <article
                key={comment.id}
                className="rounded-none border border-line bg-[#F2F3F4] p-4"
              >
                <p className="text-base font-bold text-ink">
                  {comment.isMine
                    ? t("comment.you")
                    : comment.author || t("comment.aNeighbour")}
                </p>
                <p className="mt-1 text-base leading-relaxed text-ink">
                  {comment.body}
                </p>
                <p className="mt-1 text-[0.9rem] text-muted">
                  {comment.createdAt}
                </p>
                {!comment.isMine && (
                  <details className="mt-2">
                    <summary className="cursor-pointer list-none text-[0.9rem] font-semibold text-muted [&::-webkit-details-marker]:hidden">
                      {t("comment.report")}
                    </summary>
                    <label
                      htmlFor={`comment-flag-${comment.id}`}
                      className="mt-2 block text-[0.9rem] text-muted"
                    >
                      {t("comment.reason")}
                    </label>
                    <textarea
                      id={`comment-flag-${comment.id}`}
                      rows={2}
                      value={commentFlagReasons[comment.id] ?? ""}
                      onChange={(event) =>
                        setCommentFlagReasons((current) => ({
                          ...current,
                          [comment.id]: event.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-none border border-line px-3 py-2 text-base"
                    />
                    <button
                      type="button"
                      onClick={() => handleFlagComment(comment.id)}
                      className="mt-1 min-h-10 rounded-none border border-line px-3 text-[0.9rem] font-semibold text-ink"
                    >
                      {t("moderation.send")}
                    </button>
                    {reportedComments.includes(comment.id) && (
                      <p className="mt-1 text-[0.9rem] font-semibold text-support">
                        {t("comment.thanks")}
                      </p>
                    )}
                  </details>
                )}
              </article>
            ))}
          </div>

          {comments.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllComments((current) => !current)}
              className="mt-3 flex min-h-11 w-full items-center justify-center rounded-none border border-line px-4 text-base font-semibold text-primary"
            >
              {showAllComments
                ? t("comment.showLess")
                : t("comment.readAll", { count: comments.length })}
            </button>
          )}

          {issue.status === "answered" ? (
            <p className="mt-5 rounded-none bg-[#E7F1F5] p-4 text-base font-semibold text-ink">
              {t("comment.closed")}
            </p>
          ) : (
            <>
              <label
                htmlFor="comment-text"
                className="mt-5 block text-base font-bold text-ink"
              >
                {t("comment.placeholder")}
              </label>
              <textarea
                id="comment-text"
                rows={3}
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                className="mt-2 w-full rounded-none border-2 border-line px-4 py-3 text-lg text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
              />
              <button
                type="button"
                onClick={handleSubmitComment}
                disabled={commentPending || commentText.trim().length < 2}
                className={secondaryButton("mt-2")}
              >
                {commentPending ? t("common.loading") : t("comment.post")}
              </button>
              {commentSent && (
                <p className="mt-2 text-base font-semibold text-support">
                  {t("comment.posted")}
                </p>
              )}
            </>
          )}
        </Card>
      )}

      {issue.resolution && (
        <Card className="mt-6 border-[#BBF7D0] bg-[#F0FDF4] p-5">
          <h2 className="font-heading text-xl font-bold text-ink">
            {t("issue.resolution")}
          </h2>
          <p className="mt-2 text-lg leading-relaxed text-ink">
            {issue.resolution.summary}
          </p>
          <p className="mt-2 text-base text-muted">
            {t("response.who")}: {issue.resolution.owner}
          </p>
          {issue.resolution.nextCheckAt && (
            <p className="text-base text-muted">
              {t("response.nextCheck")}: {issue.resolution.nextCheckAt}
            </p>
          )}
        </Card>
      )}

      {issue.response && (
        <Card className="mt-6 border-[#BBF7D0] p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-[#DCFCE7] px-3 py-1 text-base font-bold text-success">
              <Icon name="check" size={18} />
              {t("response.verified")}
            </span>
            <span className="text-base font-semibold text-muted">
              {issue.response.publishedAt}
            </span>
          </div>
          <h2 className="mt-3 font-heading text-2xl font-bold text-ink">
            {t("response.answerFrom", { office: tenant.name })}
          </h2>
          <p className="mt-1 text-base font-semibold text-success">
            {t("response.status")}: {issue.response.status}
          </p>

          <h3 className="mt-4 text-base font-bold text-ink">
            {t("response.what")}
          </h3>
          <p className="mt-1 text-lg leading-relaxed text-ink">
            {issue.response.summary}
          </p>

          <h3 className="mt-4 text-base font-bold text-ink">
            {t("response.who")}
          </h3>
          <p className="mt-1 text-lg text-ink">{issue.response.agency}</p>

          <p className="mt-3 text-base text-muted">
            {t("response.nextCheck")}: {issue.response.nextCheck}
          </p>

          {issue.response.replies && issue.response.replies.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <h3 className="text-base font-bold text-ink">
                {t("response.rightOfReply")}
              </h3>
              <div className="mt-2 space-y-2">
                {issue.response.replies.map((reply) => (
                  <div
                    key={`${reply.officeName}-${reply.publishedAt}-${reply.text}`}
                    className="rounded-none border border-line bg-[#F2F3F4] p-4"
                  >
                    <p className="text-base font-bold text-ink">
                      {reply.officeName}
                    </p>
                    <p className="mt-1 text-base leading-relaxed text-muted">
                      {reply.text}
                    </p>
                    <p className="mt-1 text-[0.9rem] text-muted">
                      {reply.publishedAt}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowLetter((current) => !current)}
            className={secondaryButton("mt-4")}
          >
            {t("response.full")}
          </button>
          {showLetter && (
            <div className="mt-3 rounded-none border border-line bg-[#F2F3F4] p-4 text-base leading-relaxed text-muted">
              {issue.response.summary} {issue.response.nextCheck}
            </div>
          )}

          <div className="mt-5 border-t border-line pt-4">
            <p className="text-base font-bold text-ink">{t("issue.helpful")}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHelpful("yes")}
                aria-pressed={helpful === "yes"}
                className={helpful === "yes" ? primaryButton() : secondaryButton()}
              >
                {t("common.yes")}
              </button>
              <button
                type="button"
                onClick={() => setHelpful("no")}
                aria-pressed={helpful === "no"}
                className={helpful === "no" ? primaryButton() : secondaryButton()}
              >
                {t("common.no")}
              </button>
            </div>
            {helpful && (
              <p role="status" className="mt-2 text-base font-semibold text-support">
                {t("common.done")}
              </p>
            )}
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <p className="text-base font-bold text-ink">
              {t("issue.notResolved")}
            </p>
            <label
              htmlFor="appeal-reason"
              className="mt-2 block text-base font-semibold text-ink"
            >
              {t("issue.askAgain")}
            </label>
            <textarea
              id="appeal-reason"
              rows={3}
              value={appealReason}
              onChange={(event) => setAppealReason(event.target.value)}
              placeholder={t("issue.appealPlaceholder")}
              className="mt-2 w-full rounded-none border-2 border-line bg-surface px-4 py-3 text-lg text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            <button
              type="button"
              onClick={handleAppeal}
              disabled={appealPending || appealReason.trim().length < 8}
              className={secondaryButton("mt-2")}
            >
              {appealPending ? t("common.loading") : t("issue.askAgain")}
            </button>
            {appealSent && (
              <p className="mt-2 text-base font-semibold text-support">
                {t("issue.askSent")}
              </p>
            )}
          </div>
        </Card>
      )}

      <details className="mt-6 rounded-none border border-line bg-surface p-5">
        <summary className="cursor-pointer list-none text-base font-bold text-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
          {t("moderation.report")}
        </summary>
        <label
          htmlFor="flag-reason"
          className="mt-4 block text-base font-semibold text-ink"
        >
          {t("moderation.reason")}
        </label>
        <textarea
          id="flag-reason"
          rows={3}
          value={flagReason}
          onChange={(event) => setFlagReason(event.target.value)}
          className="mt-2 w-full rounded-none border-2 border-line bg-surface px-4 py-3 text-lg text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <button
          type="button"
          onClick={handleFlag}
          disabled={flagPending || flagReason.trim().length < 4}
          className={secondaryButton("mt-3")}
        >
          {flagPending ? t("common.loading") : t("moderation.send")}
        </button>
        {flagSent && (
          <p className="mt-2 text-base font-semibold text-support">
            {t("moderation.thanks")}
          </p>
        )}
      </details>

      {issue.status === "collecting" && (
        <div className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-background/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto max-w-2xl">
            <button
              type="button"
              onClick={handleSupport}
              disabled={supportPending}
              className={supported ? secondaryButton() : primaryButton()}
            >
              <Icon name={supported ? "check" : "hand"} size={26} />
              {supportPending
                ? t("common.loading")
                : supported
                  ? t("issue.youSupported")
                  : t("issue.supportButton")}
            </button>
            {justSupported && supported && remaining <= 0 && (
              <p
                role="status"
                className="mt-2 text-center text-base font-bold text-support"
              >
                {t("issues.townhallCalled")}
              </p>
            )}
          </div>
        </div>
      )}

      {showVerify && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 pb-24 sm:items-center"
        >
          <div className="w-full max-w-md rounded-none bg-surface p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2
                id="verify-title"
                className="font-heading text-2xl font-bold leading-tight text-ink"
              >
                {t("support.verifyTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setShowVerify(false)}
                aria-label={t("common.close")}
                className="flex size-11 shrink-0 items-center justify-center rounded-none border border-line text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Icon name="x" size={24} />
              </button>
            </div>
            <p className="mt-2 text-base leading-snug text-muted">
              {t("support.verifyBody")}
            </p>
            <p className="mt-1 text-base text-muted">
              {t("report.rememberPhone")}
            </p>

            <label
              htmlFor="verify-phone"
              className="mt-4 block text-base font-bold text-ink"
            >
              {t("report.phoneLabel")}
            </label>
            <input
              id="verify-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={verifyPhone}
              onChange={(event) => {
                setVerifyPhone(event.target.value);
                setVerifyCodeSent(false);
                setVerifyError("");
              }}
              placeholder={t("report.phonePlaceholder")}
              className="mt-2 min-h-14 w-full rounded-none border-2 border-line bg-surface px-4 text-lg font-semibold text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            />

            {!verifyCodeSent ? (
              <button
                type="button"
                onClick={sendVerifyCode}
                disabled={verifyPending}
                className={primaryButton("mt-3")}
              >
                {verifyPending ? t("common.loading") : t("support.sendCode")}
              </button>
            ) : (
              <>
                <label
                  htmlFor="verify-code"
                  className="mt-4 block text-base font-bold text-ink"
                >
                  {t("report.otpLabel")}
                </label>
                <input
                  id="verify-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={verifyCode}
                  onChange={(event) => {
                    setVerifyCode(event.target.value.replace(/\D/g, ""));
                    setVerifyError("");
                  }}
                  placeholder="000000"
                  className="mt-2 min-h-14 w-full rounded-none border-2 border-line bg-surface px-4 text-2xl font-bold tracking-[0.3em] text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
                />
                {verifyDemoCode && (
                  <p className="mt-2 text-base font-semibold text-warning">
                    {t("report.demoCode", { code: verifyDemoCode })}
                  </p>
                )}
                <button
                  type="button"
                  onClick={verifyAndContinue}
                  disabled={verifyPending}
                  className={primaryButton("mt-3")}
                >
                  {verifyPending ? t("common.loading") : t("report.verify")}
                </button>
              </>
            )}

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-3">
              <a
                href={`tel:${tenant.phone.replace(/\s/g, "")}`}
                className="flex min-h-11 items-center text-base font-semibold text-primary underline underline-offset-4"
              >
                {t("report.callInstead")}
              </a>
              <Link
                href={`${base}/help`}
                className="flex min-h-11 items-center text-base font-semibold text-primary underline underline-offset-4"
              >
                {t("report.noPhone")}
              </Link>
            </div>

            {verifyError && (
              <p role="alert" className="mt-3 text-base font-semibold text-danger">
                {verifyError}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
