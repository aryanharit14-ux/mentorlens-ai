import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./style.css";
import Nav from "./nav";
export const metadata = {
  title: "MentorLens · Python practice",
  description:
    "Debug Python, one hint at a time. Compare the hints that help you learn.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}
