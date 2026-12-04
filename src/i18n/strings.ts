import type { AppLang, ChapterId, ModuleTab } from '../types';

export interface ChapterMeta {
  id: ChapterId;
  shortTh: string;
  shortEn: string;
  titleTh: string;
  titleEn: string;
  clo: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 1,
    shortTh: 'บทที่ 1',
    shortEn: 'Ch. 1',
    titleTh: 'เวกเตอร์ในปริภูมิ 3 มิติ',
    titleEn: 'Vectors in 3D Space',
    clo: 'CLO1',
  },
  {
    id: 2,
    shortTh: 'บทที่ 2',
    shortEn: 'Ch. 2',
    titleTh: 'ฟังก์ชันค่าเวกเตอร์',
    titleEn: 'Vector-Valued Functions',
    clo: 'CLO2',
  },
  {
    id: 3,
    shortTh: 'บทที่ 3',
    shortEn: 'Ch. 3',
    titleTh: 'ระนาบสัมผัส & เกรเดียนต์',
    titleEn: 'Tangent Planes & Gradient',
    clo: 'CLO2',
  },
  {
    id: 4,
    shortTh: 'บทที่ 4',
    shortEn: 'Ch. 4',
    titleTh: 'ปริพันธ์ตามเส้น',
    titleEn: 'Line Integrals',
    clo: 'CLO3',
  },
  {
    id: 5,
    shortTh: 'บทที่ 5',
    shortEn: 'Ch. 5',
    titleTh: 'ปริพันธ์ตามผิว & ทฤษฎีบทใหญ่',
    titleEn: 'Surface Integrals & Theorems',
    clo: 'CLO3',
  },
];

export const TAB_LABELS: Record<ModuleTab, { th: string; en: string }> = {
  // Ch 1
  coords_vec: { th: 'พิกัด 3 มิติ & ขนาด', en: '3D Coords & Norm' },
  arithmetic: { th: 'บวก ลบ คูณสเกลาร์', en: 'Add / Sub / Scale' },
  dot_cosine_proj: { th: 'Dot, Cosine & ภาพฉาย', en: 'Dot, Cosine & Proj' },
  cross_triple: { th: 'Cross & ทรงสี่เหลี่ยม', en: 'Cross & Triple Prod' },
  lines_planes: { th: 'เส้นตรงและระนาบ', en: 'Lines & Planes' },
  // Ch 2
  space_curves: { th: 'เส้นโค้งในปริภูมิ', en: 'Space Curves' },
  deriv_motion: { th: 'อนุพันธ์ & การเคลื่อนที่', en: 'Derivatives & Motion' },
  arc_length: { th: 'ความยาวส่วนโค้ง', en: 'Arc Length' },
  tnb_curvature: { th: 'ความโค้ง & เฟรม TNB', en: 'Curvature & TNB' },
  // Ch 3
  tangent_diff: { th: 'ระนาบสัมผัส & dz', en: 'Tangent Plane & dz' },
  dir_deriv_grad: { th: 'อนุพันธ์ระบุทิศ & ∇f', en: 'Dir. Deriv & Grad' },
  grad_descent: { th: 'Gradient Descent', en: 'Gradient Descent' },
  jacobian_hessian: { th: 'Jacobian & Hessian', en: 'Jacobian & Hessian' },
  // Ch 4
  scalar_ribbon: { th: 'ปริพันธ์ตามเส้น f ds', en: 'Scalar Line ∫ f ds' },
  vector_work: { th: 'งานในสนามเวกเตอร์', en: 'Vector Work ∫ F·dr' },
  path_indep: { th: 'อิสระของวิถี & ศักย์', en: 'Path Independence' },
  greens_thm: { th: 'ทฤษฎีบทของกรีน', en: "Green's Theorem" },
  // Ch 5
  param_surface: { th: 'พื้นผิวอิงตัวแปรเสริม', en: 'Parametric Surface' },
  orientation_flux: { th: 'ทิศทาง & ฟลักซ์', en: 'Orientation & Flux' },
  curl_div_probe: { th: 'หัววัด เคิร์ล & ไดเวอร์เจนซ์', en: 'Curl & Div Probe' },
  stokes_div_thm: { th: 'สโตกส์ & ไดเวอร์เจนซ์', en: 'Stokes & Divergence' },
};

export const UI_TEXT = {
  courseCode: '02731211',
  courseTitle: {
    th: 'แคลคูลัสเชิงเวกเตอร์',
    en: 'Vector Calculus',
  },
  textbookPresets: {
    th: 'ตัวอย่างจากตำรา (Textbook Presets)',
    en: 'Textbook Presets',
  },
  copyLink: {
    th: 'คัดลอกลิงก์บทนี้',
    en: 'Copy Deep Link',
  },
  copied: {
    th: 'คัดลอกลิงก์แล้ว!',
    en: 'Link Copied!',
  },
  snapshot: {
    th: 'บันทึกภาพ 3D (PNG)',
    en: 'Save 3D PNG',
  },
  laser: {
    th: 'เลเซอร์ชี้สอน',
    en: 'Laser Pointer',
  },
  presentation: {
    th: 'โหมดนำเสนอ',
    en: 'Presentation Mode',
  },
  wireframe: {
    th: 'โครงลวด',
    en: 'Wireframe',
  },
  transparent: {
    th: 'โปร่งแสง',
    en: 'Transparent',
  },
  grid: {
    th: 'ตารางแกน',
    en: 'Axes & Grid',
  },
  autoRotate: {
    th: 'หมุนอัตโนมัติ',
    en: 'Auto Rotate',
  },
  exactAnswer: {
    th: 'คำตอบจากตำรา',
    en: 'Textbook Exact',
  },
  numericalApprox: {
    th: 'ค่าคำนวณเชิงตัวเลข',
    en: 'Numerical Value',
  },
  royalTermsNote: {
    th: 'ใช้ศัพท์บัญญัติสำนักงานราชบัณฑิตยสภาตรงตามตำรา 02731211',
    en: 'Aligned with 02731211 Textbook (KU Sriracha)',
  },
};

export function pickLang(obj: { th: string; en: string }, lang: AppLang): string {
  return lang === 'en' ? obj.en : obj.th;
}
