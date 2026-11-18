"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HiMenuAlt3 } from "react-icons/hi";
import Link from "next/link";
import { fallbackSettings, type SiteSettings } from "@/lib/settings";

/** `flag: null` berarti link selalu tampil. */
const NAV_ITEMS = [
  { href: "/#hero", label: "Home", flag: null },
  { href: "/#about", label: "About", flag: "about_enabled" },
  { href: "/#skills", label: "Skills", flag: "skills_enabled" },
  { href: "/projects", label: "Project Lab", flag: "projects_enabled" },
  { href: "/#certificates", label: "Certificates", flag: null },
  { href: "/#contact", label: "Contact", flag: "contact_enabled" },
  { href: "/cv", label: "CV", flag: "cv_enabled" },
] as const;

function setFallbackOpen(menu: HTMLUListElement, button: HTMLButtonElement, open: boolean) {
  menu.toggleAttribute("data-fallback-open", open);
  button.setAttribute("aria-expanded", String(open));
}

function dismissMenu(menu: HTMLUListElement, button: HTMLButtonElement) {
  if (typeof menu.hidePopover === "function" && menu.matches(":popover-open")) {
    menu.hidePopover();
  } else if (menu.hasAttribute("data-fallback-open")) {
    setFallbackOpen(menu, button, false);
  }
}

function installPopoverFallback(nav: HTMLElement, menu: HTMLUListElement, button: HTMLButtonElement) {
  const isOpen = () => menu.hasAttribute("data-fallback-open");
  const toggle = (event: MouseEvent) => {
    event.preventDefault();
    setFallbackOpen(menu, button, !isOpen());
  };
  const handlePointerDown = (event: PointerEvent) => {
    if (isOpen() && event.target instanceof Node && !nav.contains(event.target)) {
      setFallbackOpen(menu, button, false);
    }
  };
  const handleEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !isOpen()) return;
    event.preventDefault();
    setFallbackOpen(menu, button, false);
    button.focus();
  };

  setFallbackOpen(menu, button, false);
  button.addEventListener("click", toggle);
  document.addEventListener("pointerdown", handlePointerDown);
  document.addEventListener("keydown", handleEscape);
  return () => {
    button.removeEventListener("click", toggle);
    document.removeEventListener("pointerdown", handlePointerDown);
    document.removeEventListener("keydown", handleEscape);
  };
}

export default function Navbar({
  settings = fallbackSettings,
  currentPage,
}: {
  settings?: SiteSettings;
  currentPage?: "/#hero" | "/projects";
}) {
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const navLinks = NAV_ITEMS.filter((item) => item.flag === null || settings[item.flag]);
  const showAdminLink = settings.admin_link_enabled;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const row = rowRef.current;
    const nav = navRef.current;
    const button = menuButtonRef.current;
    const menu = menuRef.current;
    if (!header || !row || !nav || !button || !menu) return;

    const hasPopover = Object.hasOwn(HTMLElement.prototype, "popover");
    header.toggleAttribute("data-popover-fallback", !hasPopover);
    const removeFallback = hasPopover ? undefined : installPopoverFallback(nav, menu, button);
    let previousWidth = -1;

    function updateLayout() {
      if (!header || !row || !nav || !button || !menu) return;
      row.style.setProperty("--site-menu-top", `${row.offsetHeight}px`);
      const width = nav.getBoundingClientRect().width;
      const isWide = header.hasAttribute("data-wide");
      const shouldMeasure = isWide || width > previousWidth;
      previousWidth = width;
      if (!shouldMeasure) return;

      // Measure the same list at its inline width without closing an open popover.
      header.setAttribute("data-measuring", "");
      const fits = menu.getBoundingClientRect().width <= width;
      header.removeAttribute("data-measuring");
      if (fits === isWide) return;

      const active = document.activeElement;
      const focusedLink = active instanceof HTMLElement && menu.contains(active) ? active : null;
      header.toggleAttribute("data-wide", fits);
      if (fits) {
        menu.removeAttribute("popover");
        if (!hasPopover) setFallbackOpen(menu, button, false);
        if (focusedLink || active === button) {
          (focusedLink ?? menu.querySelector("a"))?.focus({ preventScroll: true });
        }
      } else {
        menu.setAttribute("popover", "auto");
        if (focusedLink) button.focus({ preventScroll: true });
      }
    }

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(row);
    observer.observe(nav);
    observer.observe(menu);
    return () => {
      observer.disconnect();
      removeFallback?.();
    };
  }, [settings]);

  function closeMenu() {
    if (menuRef.current && menuButtonRef.current) {
      dismissMenu(menuRef.current, menuButtonRef.current);
    }
  }

  return (
    <header
      ref={headerRef}
      className={`site-header no-print fixed inset-x-0 top-0 z-50 border-b transition-colors ${
        scrolled ? "border-[#334155]/50 bg-[#0f172a]/90" : "border-transparent bg-transparent"
      }`}
    >
      <a
        href="#main-content"
        className="skip-link fixed left-4 top-4 z-10 rounded-md bg-cyan-400 px-4 py-2 font-semibold text-[#0a0a0f]"
      >
        Lewati ke konten utama
      </a>
      {scrolled && <div className="pointer-events-none absolute inset-0 -z-10 backdrop-blur-md" aria-hidden="true" />}

      <div ref={rowRef} className="mx-auto flex min-h-16 max-w-6xl gap-[min(1.5rem,5vw)] px-[min(1.5rem,7.5vw)]">
        <Link href="/#hero" className="min-w-0 self-center wrap-anywhere text-xl font-bold text-cyan-400 transition-colors hover:text-cyan-300">
          {"<Shuriza />"}
        </Link>

        <nav
          ref={navRef}
          aria-label="Utama"
          className="flex flex-1 justify-end"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
          }}
        >
          <button
            ref={menuButtonRef}
            type="button"
            popoverTarget={menuId}
            aria-controls={menuId}
            className="site-menu-button my-2 inline-flex min-h-11 shrink-0 items-center gap-2 rounded px-2 text-sm text-slate-300 transition-colors hover:text-cyan-400"
          >
            <HiMenuAlt3 size={24} aria-hidden="true" />
            Menu
          </button>

          <ul ref={menuRef} id={menuId} className="site-menu" popover="auto">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={closeMenu}
                  aria-current={currentPage === link.href ? "page" : undefined}
                  className="site-menu-link text-slate-300 transition-colors hover:text-cyan-400"
                >
                  {link.label}
                </a>
              </li>
            ))}
            {showAdminLink && (
              <li>
                <a
                  href="/admin/login"
                  onClick={closeMenu}
                  className="site-menu-link justify-center rounded-full bg-cyan-500 px-5 py-2 font-semibold text-[#0a0a0f] transition-colors hover:bg-cyan-400"
                >
                  Login
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
