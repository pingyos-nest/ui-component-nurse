import "./globals.css";
import Shell from "./shell";
import { themeScript } from "./theme";
import { ConfirmProvider } from "./components/Modal";
import { ToastProvider } from "./components/Toast";

export const metadata = {
  title: "Dashboard",
  description: "แดชบอร์ดภาพรวมการให้บริการ",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Sarabun:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body><ToastProvider><ConfirmProvider><Shell>{children}</Shell></ConfirmProvider></ToastProvider></body>
    </html>
  );
}
