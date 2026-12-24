import type { Metadata } from "next";
import Link from "next/link";
import LanguageSwitcher from "../../../components/LanguageSwitcher";
import PDFTools from "../../../components/PDFTools";
import PDFGuide from "../../../components/PDFGuide";

export const metadata: Metadata = {
  title: "Merge PDF Files Online | Combine Multiple PDFs Free - UTILWISE",
  description: "Combine multiple PDF files into one document, arrange their order, and download the merged PDF. Free browser-based PDF merger; files stay on your device.",
  alternates: { canonical: "/en/pdf-merge", languages: { "ko-KR": "/pdf-merge", en: "/en/pdf-merge" } },
  openGraph: { title: "Merge PDF | UTILWISE", description: "Combine multiple PDF files into one document. Files are processed locally in your browser.", url: "https://utilwise.kr/en/pdf-merge", siteName: "UTILWISE", locale: "en_US", type: "website" }
};

export default function Page() {
  return <main lang="en"><header className="wrap header"><Link href="/en" className="logo">UTIL<span>WISE</span>.</Link><nav className="nav"><Link href="/en/online-tools">Online Tools</Link><LanguageSwitcher /></nav></header><section className="wrap section image-tool-page"><div className="eyebrow">UTILWISE PDF TOOLS</div><h1>Merge PDF</h1><p className="sub">Combine multiple PDF files into one document. Files are processed locally in your browser.</p><PDFTools mode="merge" lang="en"/><div className="qr-back"><Link href="/en/online-tools">Explore more online tools →</Link></div><PDFGuide mode="merge" lang="en" /></section></main>;
}
