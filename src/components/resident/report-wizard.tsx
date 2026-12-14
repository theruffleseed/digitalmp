"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { requestOtpAction } from "@/lib/actions/resident";
import {
  categoryOrder,
  type Issue,
  type IssueCategory,
} from "@/lib/demo/issues";
import type { TranslationKey } from "@/lib/i18n/dictionary";
import type { TenantConfig } from "@/lib/tenants/types";
import { useDemoData } from "./demo-store";
import { useI18n } from "./i18n";
import { usePreferences } from "./preferences";
import { Icon, type IconName } from "./icons";
import {
  Card,
  primaryButton,
  quietButton,
  secondaryButton,
  StepDots,
} from "./ui";

const categoryIcon: Record<IssueCategory, IconName> = {
  road: "road",
  drain: "drain",
  light: "light",
  waste: "waste",
  safety: "safety",
  other: "other",
};

const categoryKey: Record<IssueCategory, TranslationKey> = {
  road: "categories.road",
  drain: "categories.drain",
  light: "categories.light",
  waste: "categories.waste",
  safety: "categories.safety",
  other: "categories.other",
};

type Stage = "form" | "otp" | "success";

export default function ReportWizard({ tenant }: { tenant: TenantConfig }) {
  const { t } = useI18n();
  const { addReport } = useDemoData();
  const { areaId: preferredAreaId, setAreaId: persistAreaId } = usePreferences();
  const base = `/${tenant.slug}`;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [category, setCategory] = useState<IssueCategory | null>(null);
  const [areaId, setAreaId] = useState(preferredAreaId);
  const [locationNote, setLocationNote] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [helping, setHelping] = useState(false);
  const [stage, setStage] = useState<Stage>("form");
  const [otp, setOtp] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [requestingOtp, setRequestingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<Issue | null>(null);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [recording, setRecording] = useState(false);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, stage]);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  useEffect(() => {
    return () => {
      if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    };
  }, [voiceUrl]);

  useEffect(() => {
    return () => {
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const selectedArea = tenant.areas.find((area) => area.id === areaId);
  const hasText = description.trim().length > 0;
  const hasContent = Boolean(photoUrl || voiceUrl || hasText);
  const phoneDigits = phone.replace(/\D/g, "");
  const phoneValid = phoneDigits.length >= 9;

  function goNext() {
    setError("");
    if (step === 1 && !category) {
      setError(t("report.step1Hint"));
      return;
    }
    if (step === 2 && !areaId) {
      setError(t("report.chooseArea"));
      return;
    }
    if (step === 3 && !hasContent) {
      setError(t("report.needOne"));
      return;
    }
    setStep((current) => (current < 4 ? ((current + 1) as 1 | 2 | 3 | 4) : current));
  }

  function goBack() {
    setError("");
    if (stage === "otp") {
      setStage("form");
      return;
    }
    setStep((current) => (current > 1 ? ((current - 1) as 1 | 2 | 3 | 4) : current));
  }

  function chooseCurrentLocation() {
    setLocationNote("");
    if (!navigator.geolocation) {
      setLocationNote(t("report.locationError"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        setLocationNote(t("report.locationAdded"));
      },
      () => setLocationNote(t("report.locationError")),
      { timeout: 8000 },
    );
  }

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
  }

  function removePhoto() {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function startRecording() {
    setVoiceError("");
    if (
      typeof MediaRecorder === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setVoiceError(t("report.voiceUnsupported"));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setVoiceUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
      };
      recorder.start();
      recorderRef.current = recorder;
      streamRef.current = stream;
      setRecording(true);
    } catch {
      setVoiceError(t("report.voiceUnsupported"));
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
  }

  function removeVoice() {
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    setVoiceUrl(null);
  }

  async function submitPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!phoneValid) {
      setError(t("report.phoneError"));
      return;
    }
    setRequestingOtp(true);
    const result = await requestOtpAction(phone);
    setRequestingOtp(false);
    if (!result.ok) {
      setError(t("report.otpSendError"));
      return;
    }
    setDemoCode(result.demoCode ?? "");
    setStage("otp");
  }

  async function verifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!category || !selectedArea) return;
    setVerifying(true);
    try {
      const issue = await addReport(
        {
          title: `${t(categoryKey[category])} in ${selectedArea.shortName}`,
          description:
            description.trim() ||
            (photoUrl ? "Photo report." : "Voice report."),
          category,
          areaId,
          hasPhoto: Boolean(photoUrl),
          hasVoice: Boolean(voiceUrl),
        },
        { phone, code: otp },
      );
      setSubmitted(issue);
      setStage("success");
    } catch {
      setError(t("report.wrongCode"));
    } finally {
      setVerifying(false);
    }
  }

  function reset() {
    setStep(1);
    setCategory(null);
    setAreaId("");
    setLocationNote("");
    setDescription("");
    setPhone("");
    setHelping(false);
    setStage("form");
    setOtp("");
    setDemoCode("");
    setRequestingOtp(false);
    setVerifying(false);
    setError("");
    setSubmitted(null);
    removePhoto();
    removeVoice();
  }

  if (stage === "success" && submitted) {
    return (
      <div>
        <div className="rounded-none border border-[#BBF7D0] bg-[#F0FDF4] p-5 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success text-white">
            <Icon name="check" size={36} />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold leading-tight text-ink">
            {t("report.successTitle")}
          </h1>
          <p className="mt-2 text-lg text-muted">{t("report.successBody")}</p>
        </div>

        <div className="mt-5 space-y-3">
          <Link href={`${base}/issues/${submitted.id}`} className={primaryButton()}>
            {t("common.view")}
          </Link>
          <Link href={`${base}/my`} className={secondaryButton()}>
            {t("report.viewReports")}
          </Link>
          <button type="button" onClick={reset} className={quietButton()}>
            {t("report.reportAnother")}
          </button>
        </div>
      </div>
    );
  }

  if (stage === "otp") {
    return (
      <div>
        <button
          type="button"
          onClick={goBack}
          className="mb-4 flex min-h-11 items-center gap-2 text-base font-bold text-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Icon name="arrowLeft" size={22} />
          {t("common.back")}
        </button>
        <h1 className="font-heading text-3xl font-bold text-ink">
          {t("report.otpTitle")}
        </h1>
        <p className="mt-2 text-lg text-muted">
          {t("report.otpBody")} {phone}
        </p>
        <Card className="mt-5 p-5">
          <form onSubmit={verifyOtp}>
            <label
              htmlFor="otp"
              className="block text-base font-bold text-ink"
            >
              {t("report.otpLabel")}
            </label>
            <input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value.replace(/\D/g, ""));
                setError("");
              }}
              className="mt-2 min-h-16 w-full rounded-none border-2 border-line bg-surface px-4 text-3xl font-bold tracking-[0.3em] text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
              placeholder="000000"
            />
            {demoCode && (
              <p className="mt-2 text-base font-semibold text-warning">
                {t("report.demoCode", { code: demoCode })}
              </p>
            )}
            {error && (
              <p role="alert" className="mt-3 text-base font-semibold text-danger">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={verifying}
              className={primaryButton("mt-5")}
            >
              {verifying ? t("common.loading") : t("report.verify")}
            </button>
          </form>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-3">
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
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="flex min-h-11 items-center justify-between gap-3">
        {step > 1 ? (
          <button
            type="button"
            onClick={goBack}
            className="flex min-h-11 items-center gap-2 text-base font-bold text-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Icon name="arrowLeft" size={22} />
            {t("common.back")}
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
        <span className="ml-auto text-base font-semibold text-muted">
          {t("common.stepOf", { step })}
        </span>
      </div>
      <div className="mt-3">
        <StepDots current={step} />
      </div>

      {step === 1 && (
        <section className="mt-6">
          <h1 className="font-heading text-3xl font-bold leading-tight text-ink">
            {t("report.step1")}
          </h1>
          <p className="mt-2 text-lg text-muted">{t("report.step1Hint")}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {categoryOrder.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setCategory(item);
                  setError("");
                }}
                aria-pressed={category === item}
                className={`flex min-h-28 flex-col items-center justify-center gap-2 rounded-none border-2 p-3 text-center transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  category === item
                    ? "border-primary bg-[#E7F1F5] text-primary"
                    : "border-line bg-surface text-ink"
                }`}
              >
                <Icon name={categoryIcon[item]} size={32} />
                <span className="text-base font-bold leading-tight">
                  {t(categoryKey[item])}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="mt-6">
          <h1 className="font-heading text-3xl font-bold leading-tight text-ink">
            {t("report.step2")}
          </h1>
          <p className="mt-2 text-lg text-muted">{t("report.step2Hint")}</p>
          <button
            type="button"
            onClick={chooseCurrentLocation}
            className={secondaryButton("mt-5")}
          >
            <Icon name="pin" size={26} />
            {t("report.useLocation")}
          </button>
          {locationNote && (
            <p className="mt-2 text-base font-semibold text-support">
              {locationNote}
            </p>
          )}
          <div className="mt-6">
            <label
              htmlFor="report-area"
              className="block text-base font-bold text-ink"
            >
              {t("report.chooseArea")}
            </label>
            <select
              id="report-area"
              value={areaId}
              onChange={(event) => {
                setAreaId(event.target.value);
                persistAreaId(event.target.value);
                setError("");
              }}
              className="mt-2 min-h-14 w-full rounded-none border-2 border-line bg-surface px-4 text-lg font-semibold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <option value="">{t("report.orChoose")}</option>
              {tenant.areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="mt-6">
          <h1 className="font-heading text-3xl font-bold leading-tight text-ink">
            {t("report.step3")}
          </h1>
          <p className="mt-2 text-lg text-muted">{t("report.step3Hint")}</p>

          <div className="mt-5 space-y-4">
            <Card className="p-4">
              <input
                ref={fileRef}
                id="report-photo"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={choosePhoto}
                className="sr-only"
              />
              {photoUrl ? (
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoUrl}
                    alt=""
                    className="max-h-64 w-full rounded-none object-cover"
                  />
                  <div className="mt-3 flex gap-2">
                    <label
                      htmlFor="report-photo"
                      className={secondaryButton("cursor-pointer")}
                    >
                      {t("report.retakePhoto")}
                    </label>
                    <button
                      type="button"
                      onClick={removePhoto}
                      className={secondaryButton()}
                    >
                      {t("report.remove")}
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="report-photo"
                  className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-none border-2 border-dashed border-primary bg-[#E7F1F5] text-primary"
                >
                  <Icon name="camera" size={38} />
                  <span className="text-lg font-bold">{t("report.takePhoto")}</span>
                </label>
              )}
            </Card>

            <Card className="p-4">
              {voiceUrl ? (
                <div>
                  <audio controls src={voiceUrl} className="w-full" />
                  <p className="mt-2 text-base font-semibold text-support">
                    {t("report.voiceAdded")}
                  </p>
                  <button
                    type="button"
                    onClick={removeVoice}
                    className={secondaryButton("mt-3")}
                  >
                    {t("report.remove")}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={recording ? stopRecording : startRecording}
                  className={recording ? primaryButton() : secondaryButton()}
                >
                  <Icon name="mic" size={26} />
                  {recording ? t("report.stopRecording") : t("report.speak")}
                </button>
              )}
              {recording && (
                <p className="mt-2 text-base font-semibold text-danger">
                  {t("report.recording")}
                </p>
              )}
              {voiceError && (
                <p className="mt-2 text-base font-semibold text-danger">
                  {voiceError}
                </p>
              )}
            </Card>

            <div>
              <label
                htmlFor="report-description"
                className="block text-base font-bold text-ink"
              >
                {t("report.descriptionLabel")}
              </label>
              <textarea
                id="report-description"
                rows={4}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setError("");
                }}
                placeholder={t("report.descriptionPlaceholder")}
                className="mt-2 w-full resize-y rounded-none border-2 border-line bg-surface px-4 py-3 text-lg leading-relaxed text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
              />
            </div>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="mt-6">
          <h1 className="font-heading text-3xl font-bold leading-tight text-ink">
            {t("report.step4")}
          </h1>
          <p className="mt-2 text-lg text-muted">{t("report.step4Hint")}</p>

          <Card className="mt-5 p-5">
            <h2 className="text-base font-bold text-muted">
              {t("report.yourReport")}
            </h2>
            <p className="mt-2 text-xl font-bold text-ink">
              {category ? t(categoryKey[category]) : ""}
            </p>
            <p className="mt-1 text-lg text-muted">{selectedArea?.name}</p>
            {description && (
              <p className="mt-3 text-lg leading-relaxed text-ink">
                {description}
              </p>
            )}
            {photoUrl && (
              <p className="mt-3 text-base font-semibold text-support">
                {t("report.takePhoto")} ✓
              </p>
            )}
            {voiceUrl && (
              <p className="mt-2 text-base font-semibold text-support">
                {t("report.voiceAdded")}
              </p>
            )}
          </Card>

          <form onSubmit={submitPhone} className="mt-5">
            <label
              htmlFor="phone"
              className="block text-base font-bold text-ink"
            >
              {t("report.phoneLabel")}
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                setError("");
              }}
              placeholder={t("report.phonePlaceholder")}
              className="mt-2 min-h-14 w-full rounded-none border-2 border-line bg-surface px-4 text-lg font-semibold text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            <p className="mt-2 text-base leading-snug text-muted">
              {t("report.phoneHint")}
            </p>
            <p className="mt-2 text-base text-muted">
              {t("report.rememberPhone")}
            </p>
            <p className="mt-2 text-base font-semibold text-warning">
              {t("report.demoNote")}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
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

            <label className="mt-4 flex min-h-12 items-center gap-3 text-base font-semibold text-ink">
              <input
                type="checkbox"
                checked={helping}
                onChange={(event) => setHelping(event.target.checked)}
                className="size-6 shrink-0 accent-[#2B2F33]"
              />
              {t("report.helping")}
            </label>

            {error && (
              <p role="alert" className="mt-3 text-base font-semibold text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={requestingOtp}
              className={primaryButton("mt-5")}
            >
              {requestingOtp
                ? t("common.loading")
                : t("report.sendReport")}
            </button>
          </form>
        </section>
      )}

      {error && step !== 4 && (
        <p role="alert" className="mt-4 text-base font-semibold text-danger">
          {error}
        </p>
      )}

      {step < 4 && (
        <button type="button" onClick={goNext} className={primaryButton("mt-6")}>
          {t("common.next")}
        </button>
      )}
    </div>
  );
}
