import { cookies } from 'next/headers';
import { VIEW_LABEL, viewCookie, type View } from '@/lib/constants';

/** Kiểu xem của một trang: `?xem=` trên URL, không có thì lấy lần chọn trước (cookie), lạ hoặc không hỗ trợ thì `khung`. */
export async function getView(base: string, raw: string | string[] | undefined, options: readonly View[]): Promise<View> {
  const wanted = (Array.isArray(raw) ? raw[0] : raw) ?? (await cookies()).get(viewCookie(base))?.value ?? '';
  return Object.hasOwn(VIEW_LABEL, wanted) && options.includes(wanted as View) ? (wanted as View) : 'khung';
}
