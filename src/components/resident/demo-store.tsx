"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  rsvpTownhallAction,
  submitCommentAction,
  submitReportAction,
  submitTownhallViewAction,
  toggleSupportAction,
} from "@/lib/actions/resident";
import type { Issue, IssueCategory } from "@/lib/demo/issues";
import type { TenantConfig } from "@/lib/tenants/types";

export type ReportInput = {
  title: string;
  description: string;
  category: IssueCategory;
  areaId: string;
  hasPhoto: boolean;
  hasVoice: boolean;
};

type OtpInput = { phone: string; code: string };

type SupportResult =
  | {
      ok: true;
      supported: boolean;
      reachedThreshold: boolean;
      issue: Issue | null;
    }
  | { ok: false; error: string };

type IssueActionResult =
  | { ok: true; issue: Issue | null }
  | { ok: false; error: string };

type DemoValue = {
  tenant: TenantConfig;
  issues: Issue[];
  supported: string[];
  signedIn: boolean;
  addReport: (input: ReportInput, otp: OtpInput) => Promise<Issue>;
  toggleSupport: (issueId: string, otp?: OtpInput) => Promise<SupportResult>;
  rsvpTownhall: (
    townhallId: string,
    attending: boolean,
    otp?: OtpInput,
  ) => Promise<IssueActionResult>;
  submitTownhallView: (
    townhallId: string,
    viewText: string,
    otp?: OtpInput,
  ) => Promise<IssueActionResult>;
  submitComment: (
    issueId: string,
    body: string,
    otp?: OtpInput,
  ) => Promise<IssueActionResult>;
  isSupported: (issueId: string) => boolean;
  getIssue: (issueId: string) => Issue | undefined;
};

const DemoContext = createContext<DemoValue | null>(null);

export function DemoDataProvider({
  tenant,
  initialIssues,
  initialSupported,
  signedIn,
  children,
}: {
  tenant: TenantConfig;
  initialIssues: Issue[];
  initialSupported: string[];
  signedIn: boolean;
  children: ReactNode;
}) {
  const [issues, setIssues] = useState<Issue[]>(initialIssues);
  const [supported, setSupported] = useState<string[]>(initialSupported);
  const [isSignedIn, setIsSignedIn] = useState(signedIn);

  const addReport = async (input: ReportInput, otp: OtpInput) => {
    const result = await submitReportAction({
      tenantSlug: tenant.slug,
      report: input,
      phone: otp.phone,
      code: otp.code,
    });
    if (!result.ok) {
      throw new Error(result.error);
    }
    setIsSignedIn(true);
    setIssues((current) => [
      result.issue,
      ...current.filter((issue) => issue.id !== result.issue.id),
    ]);
    setSupported((current) =>
      current.includes(result.issue.id)
        ? current
        : [...current, result.issue.id],
    );
    return result.issue;
  };

  const toggleSupport = async (
    issueId: string,
    otp?: OtpInput,
  ): Promise<SupportResult> => {
    const result = await toggleSupportAction({
      tenantSlug: tenant.slug,
      issueId,
      phone: otp?.phone,
      code: otp?.code,
    });
    if (!result.ok) return result;

    setIsSignedIn(true);
    if (result.issue) {
      const updated = result.issue;
      setIssues((current) =>
        current.map((issue) => (issue.id === updated.id ? updated : issue)),
      );
    }
    setSupported((current) =>
      result.supported
        ? current.includes(issueId)
          ? current
          : [...current, issueId]
        : current.filter((id) => id !== issueId),
    );
    return result;
  };

  const rsvpTownhall = async (
    townhallId: string,
    attending: boolean,
    otp?: OtpInput,
  ): Promise<IssueActionResult> => {
    const result = await rsvpTownhallAction({
      tenantSlug: tenant.slug,
      townhallId,
      attending,
      phone: otp?.phone,
      code: otp?.code,
    });
    if (!result.ok) return result;

    setIsSignedIn(true);
    if (result.issue) {
      const updated = result.issue;
      setIssues((current) =>
        current.map((issue) => (issue.id === updated.id ? updated : issue)),
      );
    }
    return result;
  };

  const submitTownhallView = async (
    townhallId: string,
    viewText: string,
    otp?: OtpInput,
  ): Promise<IssueActionResult> => {
    const result = await submitTownhallViewAction({
      tenantSlug: tenant.slug,
      townhallId,
      viewText,
      phone: otp?.phone,
      code: otp?.code,
    });
    if (!result.ok) return result;

    setIsSignedIn(true);
    if (result.issue) {
      const updated = result.issue;
      setIssues((current) =>
        current.map((issue) => (issue.id === updated.id ? updated : issue)),
      );
    }
    return result;
  };

  const submitComment = async (
    issueId: string,
    body: string,
    otp?: OtpInput,
  ): Promise<IssueActionResult> => {
    const result = await submitCommentAction({
      tenantSlug: tenant.slug,
      issueId,
      body,
      phone: otp?.phone,
      code: otp?.code,
    });
    if (!result.ok) return result;

    setIsSignedIn(true);
    if (result.issue) {
      const updated = result.issue;
      setIssues((current) =>
        current.map((issue) => (issue.id === updated.id ? updated : issue)),
      );
    }
    return result;
  };

  const value: DemoValue = {
    tenant,
    issues,
    supported,
    signedIn: isSignedIn,
    addReport,
    toggleSupport,
    rsvpTownhall,
    submitTownhallView,
    submitComment,
    isSupported: (issueId) => supported.includes(issueId),
    getIssue: (issueId) => issues.find((issue) => issue.id === issueId),
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemoData(): DemoValue {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemoData must be used inside DemoDataProvider");
  return value;
}
