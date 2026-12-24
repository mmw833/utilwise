import type { Metadata } from "next";
import Link from "next/link";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import PDFTools from "../../components/PDFTools";
import PDFGuide from "../../components/PDFGuide";

export const metadata: Metadata = {
  title: "PDF 회전 | PDF 페이지 90도·180도·270도 돌리기 - UTILWISE",
  description: "PDF 문서의 페이지 방향을 90도, 180도 또는 270도로 회전하고 새 파일로 저장하세요. PDF 페이지 회전은 브라우저에서 처리됩니다.",
  alternates: { canonical: "/pdf-rotate", languages: { "ko-KR": "/pdf-rotate", en: "/en/pdf-rotate" } },
  openGraph: { title: "PDF 회전 | UTILWISE", description: "PDF 페이지를 90도, 180도, 270도로 회전하고 새 파일로 저장하세요.", url: "https://utilwise.kr/pdf-rotate", siteName: "UTILWISE", locale: "ko_KR", type: "website" }
};

export default function Page() {
  return <main ><header className="wrap header"><Link href="/" className="logo">UTIL<span>WISE</span>.</Link><nav className="nav"><Link href="/online-tools">온라인 도구</Link><LanguageSwitcher /></nav></header><section className="wrap section image-tool-page"><div className="eyebrow">UTILWISE PDF TOOLS</div><h1>PDF 회전</h1><p className="sub">PDF 페이지를 90도, 180도, 270도로 회전하고 새 파일로 저장하세요.</p><PDFTools mode="rotate" lang="ko"/><div className="qr-back"><Link href="/online-tools">다른 온라인 도구 보기 →</Link></div><PDFGuide mode="rotate" lang="ko" /></section></main>;
}
