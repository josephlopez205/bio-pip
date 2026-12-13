import { IconGitHub } from "@/lib/icons";

const GITHUB = "https://github.com/josephlopez205";

/** Who made this, and where the code is. Left-aligned, so Pip's corner stays clear. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <a href={GITHUB} target="_blank" rel="noreferrer" className="site-footer-link">
        <IconGitHub size={22} /> Made by josephlopez205
        <span className="visually-hidden"> on GitHub (opens in a new tab)</span>
      </a>
      <a href={`${GITHUB}/bio-pip`} target="_blank" rel="noreferrer" className="site-footer-link">
        Source code
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    </footer>
  );
}
