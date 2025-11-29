import "./globals.css";

export const metadata = {
  title: "Gym Protein Analytics",
  description: "Full-stack analytics dashboard for a gym protein business",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}


