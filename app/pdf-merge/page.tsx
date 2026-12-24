import type { Metadata } from "next";
import Link from "next/link";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import PDFTools from "../../components/PDFTools";
import PDFGuide from "../../components/PDFGuide";

export const metadata: Metadata = {
  title: "PDF 합치기 | 여러 PDF 파일 하나로 병합·결합 - UTILWISE",
  description: "여러 개의 PDF 파일을 원하는 순서로 정렬해 하나의 PDF 문서로 합치세요. 무료로 이용할 수 있으며 파일은 브라우저에서 처리됩니다.",
  alternates: { canonical: "/pdf-merge", languages: { "ko-KR": "/pdf-merge", en: "/en/pdf-merge" } },
  openGraph: { title: "PDF 합치기 | UTILWISE", description: "여러 PDF 파일을 하나로 합치고 문서 순서를 선택하세요. 브라우저에서 안전하게 처리됩니다.", url: "https://utilwise.kr/pdf-merge", siteName: "UTILWISE", locale: "ko_KR", type: "website" }
};

export default function Page() {
  return <main ><header className="wrap header"><Link href="/" className="logo">UTIL<span>WISE</span>.</Link><nav className="nav"><Link href="/online-tools">온라인 도구</Link><LanguageSwitcher /></nav></header><section className="wrap section image-tool-page"><div className="eyebrow">UTILWISE PDF TOOLS</div><h1>PDF 합치기</h1><p className="sub">여러 PDF 파일을 하나로 합치고 문서 순서를 선택하세요. 브라우저에서 안전하게 처리됩니다.</p><PDFTools mode="merge" lang="ko"/><div className="qr-back"><Link href="/online-tools">다른 온라인 도구 보기 →</Link></div><PDFGuide mode="merge" lang="ko" /></section></main>;
}
