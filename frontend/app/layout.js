import "./style.css";
import "./landing.css";
export const metadata = { title: "Exam Radar · Revision workspace" };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
