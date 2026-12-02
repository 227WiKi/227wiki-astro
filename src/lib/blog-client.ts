import { navigate, type TransitionBeforeSwapEvent } from "astro:transitions/client";
import { defaultBlogCover } from "@/config/blog";

function registerOnce(key: string, setup: () => void) {
  const marker = Symbol.for(`227wiki.blog.${key}`);
  if (Object.hasOwn(document, marker)) return;
  Object.defineProperty(document, marker, { value: true });
  setup();
}

const motionPreference = "(prefers-reduced-motion: reduce)";
const articleSelector = "[data-blog-article]";
const bilingualSelector = "[data-blog-bilingual]";
const languageToggleSelector = "button[data-blog-lang-toggle]";

type LanguageState = {
  generation: number;
  noticeHideTimer?: number;
  activeNoticeListener?: (event: TransitionEvent) => void;
};

function clearNoticeHide(notice: HTMLElement, state: LanguageState) {
  window.clearTimeout(state.noticeHideTimer);
  state.noticeHideTimer = undefined;
  if (state.activeNoticeListener) {
    notice.removeEventListener("transitionend", state.activeNoticeListener);
    state.activeNoticeListener = undefined;
  }
}

function setNoticeVisible(notice: HTMLElement, visible: boolean, immediate: boolean, state: LanguageState) {
  clearNoticeHide(notice, state);
  notice.setAttribute("aria-hidden", String(!visible));

  if (immediate) {
    notice.dataset.instant = "true";
    notice.dataset.open = String(visible);
    notice.hidden = !visible;
    return;
  }

  delete notice.dataset.instant;
  notice.dataset.open = "false";
  if (visible) {
    notice.hidden = false;
    void notice.offsetHeight;
    notice.dataset.open = "true";
    return;
  }

  const generation = state.generation;
  const finishHide = () => {
    if (state.generation !== generation) return;
    clearNoticeHide(notice, state);
    notice.hidden = true;
  };
  state.activeNoticeListener = (event) => {
    if (event.target === notice && event.propertyName === "grid-template-rows") finishHide();
  };
  notice.addEventListener("transitionend", state.activeNoticeListener);
  state.noticeHideTimer = window.setTimeout(finishHide, 260);
}

function animatePanelIn(panel: HTMLElement, fadeOnly: boolean) {
  void panel.offsetWidth;
  panel.dataset.entering = fadeOnly ? "fade" : "true";
}

export function initBlogLanguageToggles() {
  registerOnce("language-toggles", () => {
    const states = new WeakMap<HTMLElement, LanguageState>();

    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>(languageToggleSelector);
      if (!button || button.disabled || button.closest("[inert]")) return;

      const article = button.closest<HTMLElement>(articleSelector);
      const root = button.closest<HTMLElement>(bilingualSelector) ?? article?.querySelector<HTMLElement>(bilingualSelector);
      if (!root) return;
      const original = root.querySelector<HTMLElement>('[data-blog-body-panel="original"]');
      const translated = root.querySelector<HTMLElement>('[data-blog-body-panel="translated"]');
      if (!original || !translated) return;

      let state = states.get(root);
      if (!state) {
        state = { generation: 0 };
        states.set(root, state);
      }
      state.generation++;

      const showTranslated = root.dataset.lang !== "translated";
      const reduceMotion = window.matchMedia(motionPreference).matches;
      const outgoing = showTranslated ? original : translated;
      const incoming = showTranslated ? translated : original;
      const anchorOffset = Math.round(window.innerHeight * 0.3);
      const outgoingRect = outgoing.getBoundingClientRect();
      const progress = (anchorOffset - outgoingRect.top) / outgoingRect.height;
      const inBody = progress > 0 && window.scrollY > 40 && outgoingRect.height > 0;

      root.dataset.lang = showTranslated ? "translated" : "original";
      const nextLabel = showTranslated ? "查看日文原文" : "查看中文译文";
      for (const toggle of (article ?? root).querySelectorAll<HTMLButtonElement>(languageToggleSelector)) {
        toggle.setAttribute("aria-pressed", String(showTranslated));
        if (toggle.hasAttribute("data-blog-lang-fab")) {
          toggle.setAttribute("aria-label", nextLabel);
          toggle.title = nextLabel;
        } else {
          toggle.textContent = nextLabel;
        }
      }
      const status = root.querySelector("[data-blog-lang-status]");
      if (status) status.textContent = showTranslated ? "中文译文" : "日文原文";
      const notice = root.querySelector<HTMLElement>("[data-blog-ai-notice]");
      if (notice) setNoticeVisible(notice, showTranslated, reduceMotion || inBody, state);

      delete outgoing.dataset.entering;
      outgoing.hidden = true;
      incoming.hidden = false;
      if (inBody) {
        const incomingRect = incoming.getBoundingClientRect();
        const target = incomingRect.top + window.scrollY + Math.min(1, progress) * incomingRect.height - anchorOffset;
        window.scrollTo({ top: Math.max(0, Math.round(target)), behavior: "instant" });
      }
      if (!reduceMotion) animatePanelIn(incoming, inBody);
    });

    document.addEventListener("animationend", (event) => {
      if (event.target instanceof HTMLElement && event.target.matches("[data-blog-body-panel]")) {
        delete event.target.dataset.entering;
      }
    });
  });
}

const fabSelector = "[data-blog-reader-fab]";

function observeFab(fab: HTMLElement) {
  const article = fab.closest(articleSelector) ?? document;
  const langBar = article.querySelector<HTMLElement>("[data-blog-lang-bar]");

  function updateVisibility() {
    const visible = window.scrollY >= 40 && (langBar
      ? langBar.getBoundingClientRect().bottom <= 64
      : window.scrollY >= 240);
    if (fab.dataset.visible === String(visible) && fab.inert === !visible) return;
    if (!visible && document.activeElement instanceof HTMLElement && fab.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    fab.dataset.visible = String(visible);
    fab.inert = !visible;
    fab.setAttribute("aria-hidden", String(!visible));
  }

  let frame = 0;
  function scheduleUpdate() {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      updateVisibility();
    });
  }

  const observer = langBar && "IntersectionObserver" in window
    ? new IntersectionObserver(updateVisibility, { rootMargin: "-64px 0px 0px 0px" })
    : undefined;
  if (observer && langBar) observer.observe(langBar);
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  updateVisibility();

  return {
    updateVisibility,
    disconnect() {
      observer?.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.cancelAnimationFrame(frame);
    },
  };
}

export function initBlogReaderFab() {
  registerOnce("reader-fab", () => {
    let activeFab: HTMLElement | null = null;
    let observation: ReturnType<typeof observeFab> | undefined;

    function cleanup() {
      observation?.disconnect();
      observation = undefined;
      activeFab = null;
    }

    function setupFab() {
      const fab = document.querySelector<HTMLElement>(fabSelector);
      if (fab === activeFab) {
        observation?.updateVisibility();
        return;
      }
      cleanup();
      if (fab) {
        activeFab = fab;
        observation = observeFab(fab);
      }
    }

    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>("button[data-blog-scroll-top]");
      if (!button || button.disabled || !button.closest(fabSelector) || button.closest("[inert]")) return;
      window.scrollTo({ top: 0, behavior: window.matchMedia(motionPreference).matches ? "auto" : "smooth" });
    });
    document.addEventListener("astro:before-swap", cleanup);
    document.addEventListener("astro:after-swap", setupFab);
    document.addEventListener("astro:page-load", setupFab);
    setupFab();
  });
}

const jumpFormSelector = "form[data-blog-page-jump]";
const jumpInputSelector = 'input[name="page"]';

function pageJumpSettings(form: HTMLFormElement) {
  const { pageFirst, pageTemplate, totalPages } = form.dataset;
  const max = Number(totalPages);
  if (!pageFirst || !pageTemplate?.includes("__PAGE__") || !Number.isSafeInteger(max) || max < 1) return;
  return { pageFirst, pageTemplate, max };
}

export function initBlogPageJump() {
  registerOnce("page-jump", () => {
    function revealForms(doc: Document) {
      for (const form of doc.querySelectorAll<HTMLFormElement>(jumpFormSelector)) {
        if (pageJumpSettings(form) && form.querySelector(jumpInputSelector)) form.hidden = false;
      }
    }

    document.addEventListener("input", ({ target }) => {
      if (target instanceof HTMLInputElement && target.matches(jumpInputSelector) && target.form?.matches(jumpFormSelector)) {
        target.setCustomValidity("");
        target.removeAttribute("aria-invalid");
      }
    });
    // Handle the jump before ClientRouter's default form navigation.
    document.addEventListener("submit", (event) => {
      const form = event.target;
      if (event.defaultPrevented || !(form instanceof HTMLFormElement) || !form.matches(jumpFormSelector)) return;
      event.preventDefault();
      const input = form.querySelector<HTMLInputElement>(jumpInputSelector);
      const settings = pageJumpSettings(form);
      if (!input || !settings) return;
      const { pageFirst, pageTemplate, max } = settings;
      const raw = input.value.trim();
      const page = /^\d+$/.test(raw) ? Number(raw) : NaN;
      if (!Number.isSafeInteger(page) || page < 1 || page > max) {
        input.setCustomValidity(`请输入 1 到 ${max} 之间的页码`);
        input.setAttribute("aria-invalid", "true");
        input.reportValidity();
        return;
      }
      const target = page === 1 ? pageFirst : pageTemplate.replace("__PAGE__", String(page));
      void navigate(target, { sourceElement: event.submitter ?? form });
    }, true);
    document.addEventListener("astro:before-swap", ({ newDocument }: TransitionBeforeSwapEvent) => revealForms(newDocument));
    document.addEventListener("astro:after-swap", () => revealForms(document));
    document.addEventListener("astro:page-load", () => revealForms(document));
    revealForms(document);
  });
}

export function initBlogImageFallback() {
  registerOnce("image-fallback", () => {
    const selector = "img[data-blog-cover], .blog-prose img";
    function useFallback(img: HTMLImageElement) {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";
      img.removeAttribute("srcset");
      if (img.getAttribute("src") !== defaultBlogCover) img.src = defaultBlogCover;
    }

    function sweepFailedImages() {
      for (const img of document.querySelectorAll<HTMLImageElement>(selector)) {
        if (img.complete && img.naturalWidth === 0 && (img.getAttribute("src") || img.getAttribute("srcset"))) {
          useFallback(img);
        }
      }
    }

    document.addEventListener("error", (event) => {
      if (event.target instanceof HTMLImageElement && event.target.matches(selector)) useFallback(event.target);
    }, true);
    document.addEventListener("astro:after-swap", sweepFailedImages);
    document.addEventListener("astro:page-load", sweepFailedImages);
    sweepFailedImages();
  });
}

export function initBlogHeader() {
  registerOnce("header", () => {
    function closeOpenMenus(root: HTMLElement) {
      root.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        menu.open = false;
      });
      root.querySelectorAll<HTMLElement>("[popover]").forEach((el) => {
        if (typeof el.hidePopover === "function" && el.matches(":popover-open")) {
          el.hidePopover();
        }
      });
    }

    function setupNavSwitch() {
      const stage = document.querySelector<HTMLElement>("[data-nav-mode]");
      const blogBar = stage?.querySelector<HTMLElement>('[data-nav-bar="blog"]');
      const wikiBar = stage?.querySelector<HTMLElement>('[data-nav-bar="wiki"]');
      const toWiki = blogBar?.querySelector<HTMLButtonElement>('[data-nav-switch="wiki"]');
      const toBlog = wikiBar?.querySelector<HTMLButtonElement>('[data-nav-switch="blog"]');
      if (!stage || !blogBar || !wikiBar || !toWiki || !toBlog || stage.hasAttribute("data-nav-ready")) return;

      stage.setAttribute("data-nav-ready", "");
      toWiki.hidden = false;

      function switchTo(mode: "blog" | "wiki", next: HTMLElement, previous: HTMLElement, focusTarget: HTMLButtonElement) {
        closeOpenMenus(previous);
        next.inert = false;
        next.removeAttribute("aria-hidden");
        stage?.setAttribute("data-nav-mode", mode);
        toWiki?.setAttribute("aria-expanded", String(mode === "wiki"));
        toBlog?.setAttribute("aria-expanded", String(mode === "blog"));
        focusTarget.focus({ preventScroll: true });
        previous.inert = true;
        previous.setAttribute("aria-hidden", "true");
      }

      toWiki.addEventListener("click", () => switchTo("wiki", wikiBar, blogBar, toBlog));
      toBlog.addEventListener("click", () => switchTo("blog", blogBar, wikiBar, toWiki));
    }

    function navMode(doc: Document) {
      return doc.querySelector<HTMLElement>("[data-nav-mode]")?.dataset.navMode === "blog" ? "blog" : "wiki";
    }

    document.addEventListener("astro:before-swap", (event: TransitionBeforeSwapEvent) => {
      const { newDocument } = event;
      const toWiki = newDocument.querySelector<HTMLButtonElement>('[data-nav-switch="wiki"]');
      // Reserve the button's space before the browser captures the incoming header.
      if (toWiki) toWiki.hidden = false;

      const fromMode = navMode(document);
      const toMode = navMode(newDocument);
      const root = newDocument.documentElement;
      if (fromMode === toMode) {
        delete root.dataset.headerTransition;
      } else {
        root.dataset.headerTransition = `to-${toMode}`;
      }
    });
    document.addEventListener("astro:after-swap", setupNavSwitch);
    document.addEventListener("astro:page-load", setupNavSwitch);
    setupNavSwitch();
  });
}

export function initBlogClient() {
  initBlogLanguageToggles();
  initBlogReaderFab();
  initBlogPageJump();
  initBlogImageFallback();
}
