import { siteConfig } from "./config";

export const releaseDownload = `${siteConfig.releases}/latest/download`;

export const desktopDownloads = [
  {
    os: "Windows",
    requirement: "Windows 10 or 11 · x86-64",
    primary: { label: "MSI", file: "bgit-desktop-windows-amd64.msi" },
    alternative: { label: "EXE installer", file: "bgit-desktop-windows-amd64-installer.exe" },
  },
  {
    os: "macOS",
    requirement: "macOS 11+ · Intel and Apple Silicon",
    primary: { label: "DMG", file: "bgit-desktop-darwin-universal.dmg" },
    alternative: null,
  },
  {
    os: "Linux",
    requirement: "Ubuntu 22.04+ / Debian 12+ · x86-64",
    primary: { label: "DEB", file: "bgit-desktop-linux-amd64.deb" },
    alternative: { label: "AppImage", file: "bgit-desktop-linux-amd64.AppImage" },
  },
];
