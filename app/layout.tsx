import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Syndie Webhook",
  description: "LinkedIn reply notifications to Slack",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
