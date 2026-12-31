import { JOB_DESCRIPTION_MAX_LENGTH } from "@/lib/schemas";

export interface ExtractedJobResult {
  text: string;
  source: "selector" | "selection" | "body";
  siteLabel: string;
  pageTitle: string;
  pageUrl: string;
  wasTruncated: boolean;
}

function isRestrictedUrl(url: string): boolean {
  return (
    url.startsWith("chrome://") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:") ||
    url.startsWith("devtools://") ||
    url.startsWith("view-source:") ||
    url.startsWith("https://chrome.google.com/webstore") ||
    url.startsWith("https://chromewebstore.google.com")
  );
}

// Self-contained function serialized and executed inside the active tab.
function extractJobFromDocument(maxLength: number): ExtractedJobResult {
  const cleanText = (raw: string): string =>
    raw
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  const pickFirstText = (selectors: string[]): string => {
    for (const selector of selectors) {
      const el = document.querySelector<HTMLElement>(selector);
      const text = el?.innerText?.trim();
      if (text) return text;
    }
    return "";
  };

  const pickLongestText = (selectors: string[], minLength = 80): string => {
    let best = "";
    for (const selector of selectors) {
      const nodes = document.querySelectorAll<HTMLElement>(selector);
      for (const el of nodes) {
        const text = cleanText(el.innerText || "");
        if (text.length > best.length) {
          best = text;
        }
      }
      if (best.length >= minLength) {
        return best;
      }
    }
    return best.length >= minLength ? best : "";
  };

  const hostname = window.location.hostname.toLowerCase();
  const pageTitle = document.title || "";
  const pageUrl = window.location.href || "";

  type SiteRule = {
    label: string;
    match: (host: string) => boolean;
    titleSelectors?: string[];
    companySelectors?: string[];
    bodySelectors: string[];
  };

  const SITE_RULES: SiteRule[] = [
    {
      label: "LinkedIn",
      match: (h) => h.includes("linkedin.com"),
      titleSelectors: [
        ".job-details-jobs-unified-top-card__job-title h1",
        ".job-details-jobs-unified-top-card__job-title",
        ".top-card-layout__title",
        "h1",
      ],
      companySelectors: [
        ".job-details-jobs-unified-top-card__company-name",
        ".topcard__org-name-link",
      ],
      bodySelectors: [
        ".jobs-description__content",
        ".jobs-description-content__text",
        ".jobs-box__html-content",
        "#job-details",
        ".show-more-less-html__markup",
        ".description__text",
      ],
    },
    {
      label: "Indeed",
      match: (h) => h.includes("indeed.com"),
      titleSelectors: [
        ".jobsearch-JobInfoHeader-title",
        '[data-testid="jobsearch-JobInfoHeader-title"]',
        "h1",
      ],
      companySelectors: [
        '[data-testid="inlineHeader-companyName"]',
        ".jobsearch-InlineCompanyRating-companyHeader",
      ],
      bodySelectors: [
        "#jobDescriptionText",
        '[data-testid="jobsearch-JobComponent-description"]',
        ".jobsearch-JobComponent-description",
      ],
    },
    {
      label: "Greenhouse",
      match: (h) => h.includes("greenhouse.io"),
      titleSelectors: [".app-title", ".job__title h1", "h1"],
      companySelectors: [".company-name"],
      bodySelectors: [
        ".job__description",
        "#content",
        "#app_body",
        "main",
      ],
    },
    {
      label: "Lever",
      match: (h) => h.includes("lever.co"),
      titleSelectors: [".posting-headline h2", "h1", "h2"],
      bodySelectors: [
        '.posting-page [data-qa="job-description"]',
        ".posting-page .content",
        ".section-wrapper.page-full-width",
        "main",
      ],
    },
    {
      label: "Ashby",
      match: (h) => h.includes("ashbyhq.com"),
      titleSelectors: [".ashby-job-posting-heading", "h1"],
      bodySelectors: [
        ".ashby-job-posting-brief-description",
        '[class*="job-posting"] [id="overview"]',
        "#overview",
        "main",
      ],
    },
    {
      label: "Kariyer.net",
      match: (h) => h.includes("kariyer.net"),
      titleSelectors: [
        '[data-test="job-title"]',
        ".job-title",
        "h1",
      ],
      companySelectors: [
        '[data-test="company-name"]',
        ".company-name",
      ],
      bodySelectors: [
        '[data-test="job-detail-content"]',
        ".qualifications-and-job-description",
        ".job-detail-content",
        ".job-sub-detail",
        "#job-detail",
        "main",
      ],
    },
  ];

  const GENERIC_JOB_SELECTORS = [
    '[data-testid*="job-description"]',
    '[data-test*="job-description"]',
    '[id*="job-description"]',
    '[class*="job-description"]',
    '[class*="jobDescription"]',
    '[class*="posting-description"]',
  ];

  let rawText = "";
  let source: ExtractedJobResult["source"] = "body";
  let siteLabel = hostname.replace(/^www\./, "") || "Current Page";

  const matchedRule = SITE_RULES.find((rule) => rule.match(hostname));
  if (matchedRule) {
    siteLabel = matchedRule.label;
    const body = pickLongestText(matchedRule.bodySelectors, 80);
    if (body) {
      const headerParts = [
        matchedRule.titleSelectors ? pickFirstText(matchedRule.titleSelectors) : "",
        matchedRule.companySelectors
          ? pickFirstText(matchedRule.companySelectors)
          : "",
      ].filter(Boolean);

      const header = headerParts.join(" — ");
      rawText =
        header && !body.toLowerCase().startsWith(headerParts[0].toLowerCase())
          ? `${header}\n\n${body}`
          : body;
      source = "selector";
    }
  }

  if (!rawText) {
    const genericMatch = pickLongestText(GENERIC_JOB_SELECTORS, 120);
    if (genericMatch) {
      rawText = genericMatch;
      source = "selector";
    }
  }

  if (!rawText) {
    const selection = cleanText(window.getSelection()?.toString() || "");
    if (selection.length >= 40) {
      rawText = selection;
      source = "selection";
    }
  }

  if (!rawText) {
    const mainEl =
      document.querySelector<HTMLElement>("main") ??
      document.querySelector<HTMLElement>("article") ??
      document.body;
    rawText = cleanText(mainEl?.innerText || document.body?.innerText || "");
    source = "body";
  }

  const normalized = cleanText(rawText);
  const wasTruncated = normalized.length > maxLength;
  const text = wasTruncated
    ? normalized.slice(0, maxLength).trim()
    : normalized;

  return {
    text,
    source,
    siteLabel,
    pageTitle,
    pageUrl,
    wasTruncated,
  };
}

export async function extractJobFromActiveTab(): Promise<ExtractedJobResult> {
  if (
    typeof chrome === "undefined" ||
    !chrome.tabs?.query ||
    !chrome.scripting?.executeScript
  ) {
    throw new Error(
      "Page extraction is only available inside the Chrome Extension."
    );
  }

  const [activeTab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (!activeTab?.id) {
    throw new Error("Could not find an active browser tab.");
  }

  if (activeTab.url && isRestrictedUrl(activeTab.url)) {
    throw new Error(
      "Cannot read Chrome system pages. Open a job posting tab and try again."
    );
  }

  if (activeTab.url && activeTab.url.startsWith("file://")) {
    throw new Error(
      "Cannot read local file:// tabs unless 'Allow access to file URLs' is enabled in chrome://extensions."
    );
  }

  let results: chrome.scripting.InjectionResult<ExtractedJobResult>[];
  try {
    results = await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: extractJobFromDocument,
      args: [JOB_DESCRIPTION_MAX_LENGTH],
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err ?? "");
    if (raw.toLowerCase().includes("cannot access")) {
      throw new Error(
        "Chrome blocked reading this page. Reload the extension in chrome://extensions or copy-paste the job description."
      );
    }
    throw err;
  }

  const payload = results[0]?.result;
  if (!payload || !payload.text) {
    throw new Error(
      "No readable text was found on this page. Try highlighting the job description or pasting it manually."
    );
  }

  return payload;
}
