import { comparisons } from "./study.js";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRightIcon,
  DownloadIcon,
  FileIcon,
  MailIcon,
  MarkGithubIcon,
  XIcon,
} from "@primer/octicons-react";
import {
  CV_CONTENT,
  CV_FR_CONTENT,
  CV_CERTIFICATES,
  CERTIFICATES,
  CERTIFICATE_DOCUMENTS,
  DOCUMENTS,
  LETTER_CONTENT,
  documentById,
  documentFamily,
} from "./documentData.js";
import {
  CAPABILITY_GROUPS,
  CONTACT,
  NAV_ITEMS,
  PROJECTS,
  ROOT_REPOSITORY_URL,
  WORKFLOW_STEPS,
} from "./siteData.js";

const featuredProjects = PROJECTS.filter((project) => project.featured).sort((a, b) => a.number.localeCompare(b.number));
const additionalProjects = PROJECTS.filter((project) => !project.featured).sort((a, b) => a.number.localeCompare(b.number));
const browserProjects = PROJECTS.filter((project) => project.demoUrl?.startsWith("/projects/") || project.url.startsWith("/projects/")).sort((a, b) => a.number.localeCompare(b.number));

function repositoryHandoffProject() {
  if (typeof window === "undefined") return null;

  const projectId = new URLSearchParams(window.location.search).get("repository");
  return PROJECTS.find(({ id }) => id === projectId && ["evidencedesk", "api-contract-guard", "toolcall-replay", "entity-resolution-workbench", "postgres-migration-rehearsal"].includes(id)) ?? null;
}

function ProjectStatus({ status }) {
  return (
    <span className="project-status" data-status={status}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}

export function closeMobileMenu(event) {
  const trigger = event.currentTarget;
  const details = trigger.closest("details");
  if (!details) return false;

  details.open = false;
  const href = trigger.getAttribute("href") ?? "";
  const targetId = href.startsWith("#") ? decodeURIComponent(href.slice(1)) : "";
  const destination = targetId ? document.getElementById(targetId) : null;
  if (destination && typeof destination.focus === "function") {
    destination.focus({ preventScroll: true });
  } else {
    details.querySelector("summary")?.focus({ preventScroll: true });
  }
  return true;
}

export function dismissMobileMenuOnEscape(event) {
  const details = event.currentTarget;
  if (event.key !== "Escape" || !details.open) return false;

  event.preventDefault();
  details.open = false;
  details.querySelector("summary")?.focus({ preventScroll: true });
  return true;
}

export function nextDocumentTabIndex(key, currentIndex, count) {
  if (!Number.isInteger(currentIndex) || !Number.isInteger(count) || count < 1 || currentIndex < 0 || currentIndex >= count) return null;
  if (key === "ArrowLeft") return (currentIndex - 1 + count) % count;
  if (key === "ArrowRight") return (currentIndex + 1) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

export function finalizeDocumentViewerClose(dialog, trigger, onDismiss, body) {
  if (dialog?.open) dialog.close();
  body.classList.remove("document-viewer-open");
  onDismiss();
  trigger?.focus({ preventScroll: true });
}

function HeaderLinks({ className = "", label, onNavigate }) {
  return (
    <nav className={className} aria-label={label}>
      {NAV_ITEMS.map((item) => (
        <a href={item.href} key={item.href} onClick={onNavigate}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

function SiteHeader() {
  return (
    <header className="site-header">
      <a className="wordmark" href="#top">
        <span>AM</span>
        <span aria-hidden="true">/</span>
        <span>26</span>
        <span className="sr-only">Ardian Mehaj, back to top</span>
      </a>

      <HeaderLinks className="desktop-nav" label="Primary navigation" />

      <a className="header-contact" href={`mailto:${CONTACT.email}`}>
        Email me
        <ArrowRightIcon size={16} aria-hidden="true" />
      </a>

      <details className="mobile-menu" onKeyDown={dismissMobileMenuOnEscape}>
        <summary>Menu</summary>
        <div className="mobile-panel">
          <HeaderLinks
            className="mobile-nav"
            label="Mobile navigation"
            onNavigate={closeMobileMenu}
          />
          <a className="mobile-email" href={`mailto:${CONTACT.email}`} onClick={closeMobileMenu}>
            Email me
            <ArrowRightIcon size={16} aria-hidden="true" />
          </a>
        </div>
      </details>
    </header>
  );
}



function HeroMotion() {
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const section = stage?.closest(".intro");

    if (!stage || !section || typeof window.matchMedia !== "function") return undefined;

    let frame = null;
    let pointerMotionIsActive = false;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateTilt(event) {
      if (frame !== null) window.cancelAnimationFrame(frame);

      frame = window.requestAnimationFrame(() => {
        const bounds = section.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));

        stage.style.setProperty("--motion-rotate-x", `${(0.5 - y) * 9}deg`);
        stage.style.setProperty("--motion-rotate-y", `${(x - 0.5) * 11}deg`);
        stage.style.setProperty("--motion-shift-x", `${(x - 0.5) * 18}px`);
        stage.style.setProperty("--motion-shift-y", `${(y - 0.5) * 14}px`);
      });
    }

    function resetTilt() {
      if (frame !== null) window.cancelAnimationFrame(frame);
      stage.style.removeProperty("--motion-rotate-x");
      stage.style.removeProperty("--motion-rotate-y");
      stage.style.removeProperty("--motion-shift-x");
      stage.style.removeProperty("--motion-shift-y");
    }

    function startPointerMotion() {
      if (pointerMotionIsActive) return;
      pointerMotionIsActive = true;
      section.addEventListener("pointermove", updateTilt);
      section.addEventListener("pointerleave", resetTilt);
    }

    function stopPointerMotion() {
      if (!pointerMotionIsActive) return;
      pointerMotionIsActive = false;
      section.removeEventListener("pointermove", updateTilt);
      section.removeEventListener("pointerleave", resetTilt);
      resetTilt();
    }

    function syncMotionPreference() {
      if (motionPreference.matches) stopPointerMotion();
      else startPointerMotion();
    }

    syncMotionPreference();
    motionPreference.addEventListener("change", syncMotionPreference);

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      stopPointerMotion();
      motionPreference.removeEventListener("change", syncMotionPreference);
    };
  }, []);

  return (
    <div className="hero-motion" ref={stageRef} aria-hidden="true">
      <span className="hero-motion-axis hero-motion-axis--horizontal" />
      <span className="hero-motion-axis hero-motion-axis--vertical" />
      <div className="hero-motion-stack">
        <span className="hero-motion-plane hero-motion-plane--cobalt" />
        <span className="hero-motion-plane hero-motion-plane--orange" />
        <span className="hero-motion-plane hero-motion-plane--paper">
          <i>IDEA</i>
          <i>SYSTEM</i>
        </span>
      </div>
    </div>
  );
}

function Flagship() {
  const project = CV_CONTENT.projects[0];
  return (
    <section id="x288" className="x288" aria-labelledby="x288-title">
      <div className="page-grid">
        <div className="x288-copy">
          <p className="x288-kicker">GPU inference · CUDA and Python</p>
          <h2 id="x288-title">{project.name} <span>v2.3.0</span></h2>
          <p>I built a local API for four Qwen3 models, from 0.6B to 8B. The decoder uses patterns from earlier responses to suggest several tokens, then checks them together on the GPU.</p>
          <p>For Qwen3-8B, I compared the new decoder with the v2.2 controller adapted to the same 4-bit transformer weights. All 192 runs of the new decoder matched the tokens generated one at a time at the same precision.</p>
          <div className="x288-links">
            <a href={project.url}>Source code</a>
            <a href={project.demoUrl}>Report (PDF)</a>
            <a href="https://github.com/LuxuriantTech/X288/blob/v2.3.0/results/summary-2.3.json">Measurements</a>
          </div>
        </div>
        <figure className="x288-chart">
          <figcaption>Qwen3-8B · RTX 4070 Ti</figcaption>
          <p>64 prompts · 3 runs each · 48 tokens maximum</p>
          <table aria-label="Qwen3-8B performance on one RTX 4070 Ti">
            <thead>
              <tr><th scope="col">Metric</th><th scope="col">Baseline</th><th scope="col">v2.3.0</th><th scope="col">Change</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Decode (tokens/s)</th><td>81.02</td><td>91.08</td><td>+12.41%</td></tr>
              <tr><th scope="row">GPU energy (J/token)</th><td>3.7268</td><td>3.2375</td><td>−13.13%</td></tr>
            </tbody>
          </table>
          <p>Decode speed excludes the first token. GPU energy includes prompt processing. Only 4 of 64 replies reached a stop marker within the limit.</p>
          <details>
            <summary>What changed with longer replies?</summary>
            <p>With a 256-token limit on 12 of the same prompts, 11 replies reached a stop marker. Decoding averaged 80.61 tokens/s (+7.55%) and GPU energy per token fell 10.63%.</p>
            <a href="https://github.com/LuxuriantTech/X288/blob/v2.3.0/results/long23-8B.json">Follow-up data</a>
          </details>
        </figure>
      </div>
    </section>
  );
}

function Intro({ onOpenDocument }) {
  return (
    <section className="intro" aria-labelledby="intro-title">
      <HeroMotion />
      <div className="intro-grid page-grid">
        <p className="intro-kicker"><span>Computer Science · OPIT</span><span>Brussels, Belgium</span></p>
        <div className="intro-title">
          <p>Junior software developer · Python &amp; TypeScript</p>
          <h1 id="intro-title">Ardian Mehaj<br /><span>Backend, AI &amp; data</span></h1>
          <p className="intro-description">I build APIs and data tools in Python and TypeScript. My current project, Ardoise X288, measures how decoding choices affect speed and GPU energy use.</p>
          <div className="intro-actions">
            <a className="primary-action" href="#x288">Explore X288 <ArrowRightIcon size={18} aria-hidden="true" /></a>
            <button className="secondary-action" type="button" onClick={(event) => onOpenDocument("cv", event.currentTarget)}>
              <FileIcon size={18} aria-hidden="true" /> View my CV
            </button>
            <a className="github-action" href={CONTACT.github} target="_blank" rel="noopener noreferrer">
              <MarkGithubIcon size={18} aria-hidden="true" /> GitHub
            </a>
          </div>
        </div>
        <aside className="availability" aria-label="Role and availability">
          <p className="availability-status"><span aria-hidden="true" />Open to roles &amp; internships</p>
          <p>Remote from Belgium</p>
          <a className="availability-certificates" href="#certificates">5 IBM professional certificates</a>
          <p>BSc (Hons) Computer Science<br />OPIT · First year</p>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </aside>
      </div>
    </section>
  );
}

function RepositoryHandoff({ project }) {
  useEffect(() => { window.location.replace(project.url); }, [project.url]);
  return <main className="legacy-repository page-grid"><h1>{project.name}</h1><a href={project.url}>Open repository on GitHub</a></main>;
}

function useScrollProgress() {
  useEffect(() => {
    const root = document.documentElement;
    let scrollFrame = null;
    let lastScrollY = window.scrollY;
    let scrollDirection = "down";

    function updateScrollProgress() {
      scrollFrame = null;
      const nextScrollY = window.scrollY;
      if (Math.abs(nextScrollY - lastScrollY) > 2) {
        scrollDirection = nextScrollY < lastScrollY ? "up" : "down";
        root.dataset.scrollDirection = scrollDirection;
      }
      lastScrollY = nextScrollY;
      const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollRange > 0 ? Math.min(1, nextScrollY / scrollRange) : 0;
      root.style.setProperty("--scroll-progress", String(progress));
    }

    function queueScrollProgress() {
      if (scrollFrame === null) scrollFrame = window.requestAnimationFrame(updateScrollProgress);
    }

    updateScrollProgress();
    window.addEventListener("scroll", queueScrollProgress, { passive: true });
    window.addEventListener("resize", queueScrollProgress);

    return () => {
      if (scrollFrame !== null) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", queueScrollProgress);
      window.removeEventListener("resize", queueScrollProgress);
      root.removeAttribute("data-scroll-direction");
      root.style.removeProperty("--scroll-progress");
    };
  }, []);
}

function useControlPressFeedback() {
  useEffect(() => {
    const timers = new Set();

    function registerPress(target) {
      target.classList.remove("is-pressing");
      void target.offsetWidth;
      target.classList.add("is-pressing");

      const timer = window.setTimeout(() => {
        target.classList.remove("is-pressing");
        timers.delete(timer);
      }, 320);
      timers.add(timer);
    }

    function findControl(event) {
      if (!(event.target instanceof Element)) return null;
      return event.target.closest("button:not(:disabled), a[href], summary");
    }

    function handlePointerDown(event) {
      if (event.button !== 0) return;
      const control = findControl(event);
      if (control) registerPress(control);
    }

    function handleKeyDown(event) {
      if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
      const control = findControl(event);
      if (control) registerPress(control);
    }

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);
}

function DocumentDeck({ onOpenDocument }) {
  return (
    <button
      className="document-deck"
      type="button"
      onClick={(event) => onOpenDocument("cv", event.currentTarget)}
      aria-label="Open Ardian Mehaj's CV in the portfolio"
    >
      <span className="document-shadow" aria-hidden="true" />
      <span className="document-paper document-paper--letter" aria-hidden="true">
        <span>02</span>
        <strong>LETTER</strong>
        <i />
        <i />
        <i />
      </span>
      <span className="document-paper document-paper--cv" aria-hidden="true">
        <span>01 · PUBLIC EDITION</span>
        <strong>ARDIAN<br />MEHAJ</strong>
        <em>CV / 2026</em>
        <i />
        <i />
        <i />
      </span>
      <span className="document-deck-hint" aria-hidden="true">
        Open the file
        <ArrowRightIcon size={18} />
      </span>
    </button>
  );
}

function Documents({ onOpenDocument }) {
  return (
    <section className="documents-section" id="documents" tabIndex={-1} aria-labelledby="documents-title">
      <div className="documents-layout page-grid">
        <div className="documents-copy">
          <p className="section-label">Documents</p>
          <h2 id="documents-title">My CV and motivation.</h2>
          <p className="documents-lead">
            A closer look at my projects, experience and plans. Read here or download a PDF.
          </p>

          <div className="document-list" aria-label="Career documents">
            {DOCUMENTS.map((document) => (
              <button
                type="button"
                key={document.id}
                onClick={(event) => onOpenDocument(document.id, event.currentTarget)}
              >
                <span>{document.index}</span>
                <span>
                  <small>{document.eyebrow}</small>
                  <strong>{document.title}</strong>
                </span>
                <ArrowRightIcon size={20} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <DocumentDeck onOpenDocument={onOpenDocument} />
      </div>
    </section>
  );
}

function CvDocument({ language = "en" }) {
  const cv = language === "fr" ? CV_FR_CONTENT : CV_CONTENT;
  const labels = language === "fr"
    ? {
        edition: "CV public · 2026",
        profile: "Profil",
        projects: "Projets sélectionnés",
        experience: "Expérience",
        education: "Formation",
        certificates: "Certificats",
        tools: "Compétences techniques",
        languages: "Langues et disponibilité",
      }
    : {
        edition: "Public CV · 2026",
        profile: "Profile",
        projects: "Selected projects",
        experience: "Experience",
        education: "Education",
        certificates: "Certificates",
        tools: "Technical skills",
        languages: "Languages and availability",
      };
  return (
    <article className="document-page document-page--cv" id="document-panel" role="tabpanel" lang={language} aria-labelledby={language === "fr" ? "document-tab-cv-fr" : "document-tab-cv"}>
      <header className="document-page-header">
        <div>
          <p className="document-page-kicker">{labels.edition}</p>
          <h2>Ardian Mehaj</h2>
          <p>{cv.role}</p>
        </div>
        <address>
          <span>{cv.location}</span>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href="https://ardianmehaj.dev/">ardianmehaj.dev</a>
          <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">
            github.com/LuxuriantTech
          </a>
          <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn / Ardian Mehaj
          </a>
        </address>
      </header>

      <section className="document-block">
        <h3>{labels.profile}</h3>
        <p>{cv.profile}</p>
      </section>

      <section className="document-block">
        <h3>{labels.projects}</h3>
        <div className="document-projects">
          {cv.projects.map((project) => (
            <div key={project.name}>
              <h4>{project.name}</h4>
              <p className="document-meta">{project.meta}</p>
              <p>{project.detail}</p>
              <p>
                <a href={project.url} target="_blank" rel="noopener noreferrer"
                  aria-label={`${language === "fr" ? "Code source de" : "Source code for"} ${project.name}`}>
                  {language === "fr" ? "Code source" : "Source code"}
                </a>
                {" · "}
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer"
                  aria-label={`${project.demoLabel} · ${project.name}`}>{project.demoLabel}</a>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="document-block document-block--tools">
        <h3>{labels.tools}</h3>
        <p>{cv.tools}</p>
      </section>

      <section className="document-block document-block--columns">
        <div>
          <h3>{labels.experience}</h3>
          {cv.experience.map((experience) => (
            <div className="document-compact-item" key={experience.name}>
              <h4>
                {experience.url
                  ? <a href={experience.url} target="_blank" rel="noopener noreferrer">{experience.name}</a>
                  : experience.name}
              </h4>
              <p className="document-meta">{experience.meta}</p>
              <p>{experience.detail}</p>
            </div>
          ))}
        </div>
        <div>
          <h3>{labels.certificates}</h3>
          {CV_CERTIFICATES.map((certificate) => (
            <p className="document-certificate" key={certificate.id}>
              <a href={certificate.url} target="_blank" rel="noopener noreferrer">{certificate.title}</a>
              <br />{certificate.issuer} · Coursera
            </p>
          ))}
        </div>
      </section>

      <section className="document-block">
        <h3>{labels.education}</h3>
        {cv.education.map((education) => (
          <div className="document-compact-item" key={education.name}>
            <h4>{education.name}</h4>
            <p className="document-meta">{education.meta}</p>
            <p>{education.detail}</p>
          </div>
        ))}
      </section>

      <section className="document-block">
        <h3>{labels.languages}</h3>
        <p>{cv.languages} {cv.availability}</p>
      </section>
    </article>
  );
}

function LetterDocument() {
  return (
    <article className="document-page document-page--letter" id="document-panel" role="tabpanel" aria-labelledby="document-tab-letter">
      <header className="document-page-header">
        <div>
          <p className="document-page-kicker">General motivation · 2026</p>
          <h2>Ardian Mehaj</h2>
        </div>
        <address>
          <span>Brussels, Belgium</span>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">
            github.com/LuxuriantTech
          </a>
        </address>
      </header>

      <div className="letter-copy">
        <p className="letter-subject">{LETTER_CONTENT.subject}</p>
        <p>{LETTER_CONTENT.salutation}</p>
        {LETTER_CONTENT.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>{LETTER_CONTENT.closing}</p>
        <p><strong>Ardian Mehaj</strong></p>
      </div>
    </article>
  );
}

function CertificateDocument({ certificate }) {
  const [previewFailed, setPreviewFailed] = useState(false);

  return (
    <article
      className="document-page document-page--certificate"
      id="document-panel"
      role="tabpanel"
      aria-labelledby={`document-tab-${certificate.id}`}
    >
      <header className="certificate-preview-heading">
        <p className="document-page-kicker">{certificate.issuer} · {certificate.dateLabel}</p>
        <h3>{certificate.title}</h3>
      </header>
      {previewFailed ? (
        <div className="certificate-preview-error" role="status">
          <p>The certificate preview could not be loaded.</p>
          <a href={certificate.pdfPath} target="_blank" rel="noopener noreferrer">Open the original PDF</a>
        </div>
      ) : (
        <img
          className="certificate-preview-image"
          src={certificate.previewPath}
          width={certificate.previewWidth}
          height={certificate.previewHeight}
          alt={`Preview of the ${certificate.title} certificate issued by ${certificate.issuer}`}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          onError={() => setPreviewFailed(true)}
        />
      )}
      <div className="certificate-preview-links">
        {!previewFailed ? <a href={certificate.pdfPath} target="_blank" rel="noopener noreferrer">Open PDF</a> : null}
        <a href={certificate.url} target="_blank" rel="noopener noreferrer">Verify on Coursera <ArrowRightIcon size={17} aria-hidden="true" /></a>
      </div>
    </article>
  );
}

function readDocumentOrigin(trigger) {
  if (!(trigger instanceof Element)) return null;

  const originElement = trigger.querySelector("svg") ?? trigger;
  const bounds = originElement.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;

  return {
    left: bounds.left,
    top: bounds.top,
    width: bounds.width,
    height: bounds.height,
  };
}

function DocumentViewer({ activeDocumentId, originRect, lastTriggerRef, onSelect, onDismiss }) {
  const dialogRef = useRef(null);
  const closeTimerRef = useRef(null);
  const tabRefs = useRef([]);
  const [slideDirection, setSlideDirection] = useState("forward");
  const activeDocument = documentById(activeDocumentId);
  const activeFamily = documentFamily(activeDocumentId);
  const activeDocuments = activeFamily === "certificate" ? CERTIFICATE_DOCUMENTS : DOCUMENTS;

  function updateFlightGeometry(preferredOrigin = originRect) {
    const dialog = dialogRef.current;
    const page = dialog?.querySelector(".document-page");
    const canvas = dialog?.querySelector(".document-viewer-canvas");
    if (!dialog || !page || !canvas) return false;

    const liveOrigin = readDocumentOrigin(lastTriggerRef.current);
    const source = liveOrigin ?? preferredOrigin;
    if (!source) return false;

    const pageBounds = page.getBoundingClientRect();
    const canvasBounds = canvas.getBoundingClientRect();
    const targetLeft = Math.max(pageBounds.left, canvasBounds.left);
    const targetTop = Math.max(pageBounds.top, canvasBounds.top);
    const targetRight = Math.min(pageBounds.right, canvasBounds.right);
    const targetBottom = Math.min(pageBounds.bottom, canvasBounds.bottom);
    const targetWidth = Math.max(1, targetRight - targetLeft);
    const targetHeight = Math.max(1, targetBottom - targetTop);
    const sourceCenterX = source.left + source.width / 2;
    const sourceCenterY = source.top + source.height / 2;
    const targetCenterX = targetLeft + targetWidth / 2;
    const targetCenterY = targetTop + targetHeight / 2;
    const sourceSize = Math.max(40, source.width, source.height);
    const scale = Math.max(0.045, Math.min(0.16, sourceSize / Math.max(targetWidth, targetHeight)));
    const rotation = Math.max(-3.5, Math.min(3.5, (sourceCenterX / window.innerWidth - 0.5) * 7));

    dialog.style.setProperty("--document-flight-left", `${targetLeft}px`);
    dialog.style.setProperty("--document-flight-top", `${targetTop}px`);
    dialog.style.setProperty("--document-flight-width", `${targetWidth}px`);
    dialog.style.setProperty("--document-flight-height", `${targetHeight}px`);
    dialog.style.setProperty("--document-flight-x", `${sourceCenterX - targetCenterX}px`);
    dialog.style.setProperty("--document-flight-y", `${sourceCenterY - targetCenterY}px`);
    dialog.style.setProperty("--document-flight-scale", scale.toFixed(4));
    dialog.style.setProperty("--document-flight-rotate", `${rotation.toFixed(2)}deg`);
    return true;
  }

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!activeDocumentId || !dialog) return undefined;

    if (!dialog.open) dialog.showModal();
    document.body.classList.add("document-viewer-open");
    updateFlightGeometry(originRect);
    void dialog.offsetWidth;
    dialog.dataset.flightReady = "true";
    void dialog.offsetWidth;
    dialog
      .querySelector('.document-tabs [role="tab"][aria-selected="true"]')
      ?.focus({ preventScroll: true });
    return undefined;
  }, [Boolean(activeDocumentId)]);

  useEffect(() => {
    if (!activeDocumentId) return undefined;

    const syncGeometry = () => updateFlightGeometry(originRect);
    window.addEventListener("resize", syncGeometry);
    window.visualViewport?.addEventListener("resize", syncGeometry);

    return () => {
      window.removeEventListener("resize", syncGeometry);
      window.visualViewport?.removeEventListener("resize", syncGeometry);
    };
  }, [activeDocumentId, originRect]);

  useEffect(
    () => () => {
      document.body.classList.remove("document-viewer-open");
      window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  if (!activeDocumentId) return null;

  function finishClose() {
    finalizeDocumentViewerClose(dialogRef.current, lastTriggerRef.current, onDismiss, document.body);
  }

  function requestClose() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.classList.contains("is-closing")) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishClose();
      return;
    }

    updateFlightGeometry(originRect);
    dialog.classList.add("is-closing");
    closeTimerRef.current = window.setTimeout(finishClose, 240);
  }

  function selectDocument(nextDocumentId) {
    if (nextDocumentId === activeDocumentId) return;

    const currentIndex = activeDocuments.findIndex(({ id }) => id === activeDocumentId);
    const nextIndex = activeDocuments.findIndex(({ id }) => id === nextDocumentId);
    setSlideDirection(nextIndex >= currentIndex ? "forward" : "back");
    onSelect(nextDocumentId);
  }

  function moveBetweenTabs(event, currentIndex) {
    const nextIndex = nextDocumentTabIndex(event.key, currentIndex, activeDocuments.length);
    if (nextIndex === null) return;

    event.preventDefault();
    tabRefs.current[nextIndex]?.focus();
    selectDocument(activeDocuments[nextIndex].id);
  }

  return (
    <dialog
      className="document-viewer"
      ref={dialogRef}
      data-direction={slideDirection}
      data-family={activeFamily}
      aria-labelledby="document-viewer-title"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div className="document-flight" aria-hidden="true">
        <span>{activeDocument.index} · PUBLIC FILE</span>
        <strong>{activeDocument.shortLabel}</strong>
        <i />
        <i />
        <i />
      </div>
      <div className="document-viewer-shell">
        <header className="document-viewer-toolbar">
          <div>
            <p>AM / FILES</p>
            <h2 id="document-viewer-title">{activeDocument.shortLabel}</h2>
          </div>

          <div className="document-tabs" role="tablist" aria-label="Choose a document">
          {activeDocuments.map((document, index) => (
              <button
                type="button"
                role="tab"
                id={"document-tab-" + document.id}
                aria-controls="document-panel"
                aria-selected={activeDocumentId === document.id}
                tabIndex={activeDocumentId === document.id ? 0 : -1}
                key={document.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                onClick={() => selectDocument(document.id)}
                onKeyDown={(event) => moveBetweenTabs(event, index)}
              >
                {document.shortLabel}
              </button>
            ))}
          </div>

          <div className="document-viewer-actions">
            <a href={activeDocument.pdfPath} download={activeDocument.fileName}>
              <DownloadIcon size={17} aria-hidden="true" />
              Download PDF
            </a>
            <button type="button" onClick={requestClose} aria-label="Close document viewer">
              <XIcon size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="document-viewer-canvas">
          {activeFamily === "certificate" ? (
            <CertificateDocument key={activeDocumentId} certificate={activeDocument} />
          ) : activeDocumentId === "letter" ? (
            <LetterDocument key="letter" />
          ) : (
            <CvDocument key={activeDocumentId} language={activeDocumentId === "cv-fr" ? "fr" : "en"} />
          )}
        </div>
      </div>
    </dialog>
  );
}

function ProjectVisual({ project }) {
  if (project.id === "retail-data-platform") {
    return (
      <a href={project.demoUrl} className="case-visual case-visual--retail">
        <span className="case-visual__eyebrow">Sample sales file · 9 rows</span>
        <span className="retail-total"><small>Sales from 8 valid rows</small>€5,006.10</span>
        <span className="retail-stripe" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>
        <span className="retail-key"><span>8 included</span><span>1 rejected</span></span>
        <span className="case-visual__footer">Find the rejected row <ArrowRightIcon size={19} aria-hidden="true" /></span>
      </a>
    );
  }
  if (project.id === "evidencedesk") {
    return (
      <a href={project.demoUrl} className="case-visual case-visual--evidence">
        <span className="case-visual__eyebrow">Recorded answers · EvidenceDesk E4</span>
        <span className="score-question">Did better citations lead to more correct answers?</span>
        <span className="score-row"><span>Citation precision</span><strong>20% → 40%</strong></span>
        <span className="score-row"><span>Correct and supported</span><strong>2/18 → 2/18</strong></span>
        <span className="case-visual__footer">Check the cited passages <ArrowRightIcon size={19} aria-hidden="true" /></span>
      </a>
    );
  }

  return (
    <a href={project.demoUrl} className="contract-workflow" aria-label="Try API Contract Guard: compare a change to an API contract">
      <span className="section-label">One change. An existing client.</span>
      <span className="contract-inputs"><span>Before<br /><strong>GET /orders</strong><br />No query parameter</span><span>After<br /><strong>+ region</strong><br />Required parameter</span></span>
      <span className="contract-compare">Could an existing request break? <ArrowRightIcon size={22} aria-hidden="true" /></span>
      <span className="contract-outputs"><span>JSON report</span><span>HTML report</span></span>
      <span className="contract-footnote">Run the comparison and inspect the reported change.</span>
    </a>
  );
}

function ProjectCase({ project }) {
  return (
    <article className="case-file" id={project.id}>
      <div className="case-rule" aria-hidden="true"><span /><span /><span /></div>
      <header className="project-heading">
        <div><p className="section-label">{project.number} / {project.category}</p><h3>{project.name}</h3></div>
        <ProjectStatus status={project.status} />
      </header>
      <p className="project-summary">{project.summary}</p>
      <p className="project-stack">{project.stack}</p>
      <p className="project-demo-mode">{project.demoMode}</p>
      <div className="project-body">
        <ProjectVisual project={project} />
        <div className="project-notes">
          <p className="project-limit"><strong>Scope</strong>{project.shortLimit}</p>
          <div className="project-proof"><strong>What you can inspect</strong><p>{project.proof}</p>{project.repositoryEvidenceUrl ? <a href={project.repositoryEvidenceUrl} target="_blank" rel="noopener noreferrer">{project.evidenceLinkLabel ?? "Read the validation record"} <ArrowRightIcon size={16} aria-hidden="true" /></a> : null}</div>
          <div className="project-links">
            <a className="primary-action" href={project.demoUrl} data-project-transition={project.name}>{project.actionLabel ?? `Try ${project.name}`} <ArrowRightIcon size={18} aria-hidden="true" /></a>
            <a href={project.url} target="_blank" rel="noopener noreferrer">View public source <MarkGithubIcon size={18} aria-hidden="true" /></a>
          </div>
          <details className="project-checks">
            <summary>Design, role and validation</summary>
            <dl>
              <div><dt>Try this</dt><dd>{project.example}</dd></div>
              <div><dt>Design choice</dt><dd>{project.decision}</dd></div>
              <div><dt>{project.contributionLabel ?? "My role, with AI assistance"}</dt><dd>{project.contribution}</dd></div>
            </dl>
            <p>{project.works}</p><p>{project.limit}</p>
            {project.repositorySourceUrl ? <p>Follow the <a href={project.repositorySourceUrl} target="_blank" rel="noopener noreferrer">decision code</a>, <a href={project.repositoryTestUrl} target="_blank" rel="noopener noreferrer">focused test</a>, then run <code>{project.localCommand}</code> from the public repository.</p> : null}
          </details>
        </div>
      </div>
    </article>
  );
}

const projectTopics = ["All", ...new Set(additionalProjects.map(project => project.topic))];

function Work() {
  const [topic, setTopic] = useState("All");
  const visibleProjects = additionalProjects.filter(project => topic === "All" || project.topic === topic);
  return (
    <section className="work-section" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="section-heading page-grid">
        <p className="section-label">Selected work</p>
        <h2 id="work-title">Interactive projects</h2>
        <p>Change the sample data and see how each tool responds. <a className="work-jump" href="#project-index">Browse {additionalProjects.length} more projects <ArrowRightIcon size={16} aria-hidden="true" /></a></p>
      </div>
      <nav className="selected-project-nav page-grid" aria-label="Selected projects">
        {featuredProjects.map(project => <a key={project.id} href={project.demoUrl}><span>{project.number}</span>{project.name}<ArrowRightIcon size={18} aria-hidden="true" /></a>)}
      </nav>
      <p className="demo-context page-grid">Compare two API contracts, check a sales file and inspect the saved answers from a document assistant. All examples use synthetic data.</p>
      <div className="case-list page-grid">{featuredProjects.map((project) => <ProjectCase project={project} key={project.id} />)}</div>
      <nav className="demo-launchpad page-grid" aria-label="Try the engineering demos">
        <div className="demo-launchpad-heading"><strong>All eight demos</strong><a href="/projects/">Choose a demo <ArrowRightIcon size={16} aria-hidden="true" /></a></div>
        <div className="demo-launchpad-links">
          {browserProjects.map(project => <a key={project.id} href={project.demoUrl || project.url}><span>{project.name}</span><ArrowRightIcon size={18} aria-hidden="true" /></a>)}
        </div>
      </nav>
      <div id="project-index" tabIndex={-1} className="project-index page-grid" aria-labelledby="project-index-title">
        <div className="index-heading">
          <p className="section-label">Further work</p>
          <h3 id="project-index-title">Project library</h3>
          <div className="topic-filter" role="group" aria-label="Filter projects by topic">
            {projectTopics.map(label => (
              <button key={label} type="button" aria-pressed={topic === label}
                aria-controls="project-results" onClick={() => setTopic(label)}>{label}</button>
            ))}
          </div>
          <p className="project-count" role="status">{visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"}</p>
        </div>
        <div className="index-list" id="project-results">
          {visibleProjects.map((project) => (
            <article className="index-entry" key={project.id} id={project.id}>
              <span className="index-number">{project.number}</span>
              <span className="index-name"><a href={project.demoUrl || project.url} target={(project.demoUrl || project.url).startsWith("http") ? "_blank" : undefined} rel={(project.demoUrl || project.url).startsWith("http") ? "noopener noreferrer" : undefined}>{project.name} <ArrowRightIcon size={16} aria-hidden="true" /></a><small>{project.category}</small><ProjectStatus status={project.status} /></span>
              <span className="index-copy">{project.summary}<small>{project.scope}</small></span>
              <span className="index-actions"><a href={project.demoUrl || project.url} target={(project.demoUrl || project.url).startsWith("http") ? "_blank" : undefined} rel={(project.demoUrl || project.url).startsWith("http") ? "noopener noreferrer" : undefined}>{project.demoUrl ? "Open demo" : "Read case"}</a>{project.demoUrl && project.url !== project.demoUrl && project.url.startsWith("https://github.com/") ? <a href={project.url} target="_blank" rel="noopener noreferrer">View source</a> : null}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Research() {
  const [selected, setSelected] = useState(1);
  const metric = comparisons[selected];
  return (
    <section className="research" id="research" tabIndex={-1} aria-labelledby="study-title">
      <div className="study-layout page-grid">
        <div className="study-copy">
          <p className="section-label">Project evaluation · EvidenceDesk E4</p>
          <h2 id="study-title">Both versions supported the same 2 correct answers out of 18</h2>
          <p>E4 compares two versions of EvidenceDesk on 28 synthetic questions. The documents resolve 18. A correct answer also needs a matching citation. The other ten are ambiguous or lack enough evidence.</p>
          <p>Neither version met the quality targets. The second version stopped answering <a href="/projects/evidencedesk/?group=withheld#follow-up-evaluation">five questions the documents could resolve</a>.</p>
          <div className="study-links">
            <a href="/projects/evidencedesk/#follow-up-evaluation">Inspect all 28 cases</a>
            <a href="https://github.com/LuxuriantTech/evidencedesk/tree/6a42e9f70453c6c0f64e528d2625210eaa90c021/docs/evaluations/answer-quality-20261023/e4" target="_blank" rel="noopener noreferrer">Protocol &amp; results</a>
            <a href="/projects/evidencedesk/evaluation-followup.json" download>Data (JSON)</a>
          </div>
        </div>
        <div className="study-figure">
          <div className="metric-table" role="group" aria-label="Select an E4 result to inspect">
            <div className="metric-grid metric-head" aria-hidden="true">
              <span>Measure</span><span>First version</span><span>Second version</span>
            </div>
            {[1, 0, 2].map((i) => {
              const { label, counts } = comparisons[i];
              return <button key={label} type="button" className="metric-grid" aria-pressed={i === selected}
                onClick={() => setSelected(i)} aria-controls="metric-detail">
                <strong>{label}</strong>
                {counts.map(([correct, total], j) => (
                  <span key={j}>
                    <span className="metric-sr">{j ? "Second version" : "First version"}</span>
                    <b>{Number((100 * correct / total).toFixed(1))}%</b>
                    <small>{`${correct} of ${total}`}</small>
                  </span>
                ))}
              </button>;
            })}
          </div>
          <div className="study-note" id="metric-detail" aria-live="polite" aria-atomic="true">
            <p>{metric.explanation}</p>
            <a href={`/projects/evidencedesk/${metric.link}#follow-up-evaluation`}>{metric.action} →</a>
          </div>
        </div>
      </div>
      <div className="lab-links page-grid">
        <h3 className="section-label">Try the experiments · In French</h3>
        <div>
          <a href="/results/evidencedesk/" hrefLang="fr">Inspect 24 new EvidenceDesk cases ↗</a>
          <p>What happens when a log has no reading at the requested time? Compare recorded answers from a separate development set.</p>
        </div>
        <div>
          <a href="/results/navigation/" hrefLang="fr">Test four navigation strategies ↗</a>
          <p>Move a wall, replay a route and compare the robots. The simulator also runs 900 routes across 90 synthetic maps.</p>
        </div>
      </div>
    </section>
  );
}

function Method() {
  return (
    <section className="method-section" id="method" tabIndex={-1} aria-labelledby="method-title">
      <div className="method-layout page-grid">
        <div className="method-intro">
          <p className="section-label">How I work</p>
          <h2 id="method-title">Frame the problem. Check the result.</h2>
          <p>
            I use coding assistants for implementation. I define the expected behaviour,
            inspect what changed, run the result and record what remains uncertain.
          </p>
          <p>These are personal projects, not commercial deployments. I am continuing to develop independent programming skills and want code review and practical feedback in my first team.</p>

        </div>

        <ol className="method-steps" data-reveal>
          {WORKFLOW_STEPS.map((step) => (
            <li key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
          <dl className="contribution-boundaries">
            <div><dt>My responsibility</dt><dd>Scope the task, state the expected result, inspect the behaviour and make the final publication decision.</dd></div>
            <div><dt>AI assistance</dt><dd>Implementation, test preparation, code review and investigation. Each case above explains my contribution and its limits.</dd></div>
            <div><dt>What I am learning</dt><dd>Writing more code independently and weighing technical options with feedback from experienced developers.</dd></div>
          </dl>
          <aside className="method-current">
            <span>A starting point in a team</span>
            <p>Give me a scoped issue, an expected result and code review. I can reproduce the problem, work through a fix and explain what I checked.</p>
          </aside>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section className="skills-section" id="skills" tabIndex={-1} aria-labelledby="skills-title">
      <div className="section-heading page-grid">
        <p className="section-label">Working set</p>
        <h2 id="skills-title">Tools behind the work.</h2>
        <p>
          These are tools I have used in personal projects and can discuss through the examples above.
        </p>
      </div>

      <dl className="skills-list page-grid">
        {CAPABILITY_GROUPS.map((group, index) => (
          <div key={group.title}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <dt>{group.title}</dt>
            <dd>{group.items.join(" · ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Certificates({ onOpenDocument }) {
  return (
    <section className="certificates-section" id="certificates" tabIndex={-1} aria-labelledby="certificates-title">
      <div className="section-heading page-grid">
        <p className="section-label">Education</p>
        <h2 id="certificates-title">Certificates.</h2>
        <p>View each Coursera certificate, download the original PDF or verify it on Coursera.</p>
      </div>
      <ul className="certificate-list page-grid">
        {CERTIFICATES.map((certificate) => (
          <li key={certificate.id}>
            <div className="certificate-issuer">
              <span>{certificate.issuer}</span>
              <time dateTime={certificate.issued}>{certificate.dateLabel}</time>
            </div>
            <div className="certificate-detail">
              <h3>{certificate.title}</h3>
              <p>{certificate.topics}</p>
            </div>
            <button type="button" onClick={(event) => onOpenDocument(certificate.id, event.currentTarget)}>
              View certificate <ArrowRightIcon size={18} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function About() {
  return (
    <section className="about-section" id="about" tabIndex={-1} aria-labelledby="about-title">
      <div className="about-layout page-grid">
        <p className="section-label">About</p>
        <div>
          <h2 id="about-title">Computer science at OPIT.</h2>
          <p className="about-lead">
            How much can I run on a 12 GB graphics card? That question got me testing Qwen locally, comparing quantisation, memory use and response times on my RTX 4070 Ti.
          </p>
        </div>
        <div className="about-copy">
          <p>
            My online BSc (Hons) Computer Science at OPIT began in September 2026. My first-year courses cover programming, computer architecture and networks.
          </p>
          <p>
            I co-founded <a href="https://mehajandtaing.me/" target="_blank" rel="noopener noreferrer">Mehaj &amp; Taing</a> to help small businesses automate everyday tasks. My own projects focus on how people can check an AI answer or trace a decision back to its data.
          </p>
          <p>
            I live in Brussels and speak French, Albanian and English. My English score is EF SET C2 overall (77/100, 18 September 2026).
          </p>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="contact-section" id="contact" aria-labelledby="contact-title">
      <div className="contact-layout page-grid">
        <p className="section-label">Next step</p>
        <h2 id="contact-title">Let’s work together.</h2>
        <p>
          I’m looking for a fully remote internship or junior role in backend development, applied AI or data science from Belgium. I’d love to hear what your team is building.
        </p>
        <a className="contact-email" href={`mailto:${CONTACT.email}`}>
          <MailIcon size={22} aria-hidden="true" />
          <span>{CONTACT.email}</span>
          <ArrowRightIcon size={22} aria-hidden="true" />
        </a>
        <div className="contact-links" aria-label="Profile links">
          <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">
            <MarkGithubIcon size={18} aria-hidden="true" />
            GitHub
          </a>
          <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}

function PortfolioExperience() {
  const [activeDocumentId, setActiveDocumentId] = useState(null);
  const [documentOrigin, setDocumentOrigin] = useState(null);
  const lastDocumentTriggerRef = useRef(null);
  useScrollProgress();
  useControlPressFeedback();

  // A direct link can be resolved before React has mounted its destination.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || window.scrollY) return;
    const target = document.getElementById(hash.slice(1));
    if (!target || !target.matches("main, section, article")) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled || window.location.hash !== hash || window.scrollY) return;
      target.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => { cancelled = true; };
  }, []);

  function openDocument(documentId, trigger) {
    lastDocumentTriggerRef.current = trigger;
    setDocumentOrigin(readDocumentOrigin(trigger));
    setActiveDocumentId(documentId);
  }

  function dismissDocument() {
    setActiveDocumentId(null);
    setDocumentOrigin(null);
  }

  return (
    <div className="site-shell" id="top">
      <div className="site-content site-content--ready">
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <SiteHeader />
        <main id="main-content" tabIndex="-1">
          <Intro onOpenDocument={openDocument} />
          <Flagship />
          <Work />
          <Research />
          <Method />
          <Skills />
          <Certificates onOpenDocument={openDocument} />
          <Documents onOpenDocument={openDocument} />
          <About />
          <Contact />
        </main>
        <footer className="site-footer page-grid">
          <p>© 2026 Ardian Mehaj</p>
          <p>Brussels, Belgium</p>
          <a href={ROOT_REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
            Portfolio source
          </a>
        </footer>
        <DocumentViewer
          activeDocumentId={activeDocumentId}
          originRect={documentOrigin}
          lastTriggerRef={lastDocumentTriggerRef}
          onSelect={setActiveDocumentId}
          onDismiss={dismissDocument}
        />
      </div>
    </div>
  );
}

export function App() {
  const handoffProject = repositoryHandoffProject();

  return handoffProject ? (
    <RepositoryHandoff project={handoffProject} />
  ) : (
    <PortfolioExperience />
  );
}
