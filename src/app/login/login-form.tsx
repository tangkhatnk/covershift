import { ActionForm, SubmitButton } from '@/components/client';
import { IsoScene } from '@/components/iso';
import { LoginMotion } from './login-motion';
import { demoLogin } from '@/app/actions';

// Ba vai trò ngang hàng, mỗi vai một mảng màu: đúng màu dải tiêu đề của vai đó sau khi vào (`.title-band`).
const ROLES: { who: 'worker' | 'employer' | 'admin'; title: string; label: string; hint: string; panel: string; button: string }[] = [
  { who: 'worker', title: 'Người làm', label: 'Vào vai người làm', hint: 'Tìm ca, nhận ca và xem hồ sơ của mình.', panel: 'surface-dark bg-brand text-white', button: '[&_button]:!bg-white [&_button]:!text-brand' },
  { who: 'employer', title: 'Chủ quán', label: 'Vào vai chủ quán', hint: 'Đăng ca, xong ca thì xác nhận ai đã làm.', panel: 'bg-accent text-ink', button: '[&_button]:!bg-ink [&_button]:!text-white' },
  { who: 'admin', title: 'Nhóm vận hành', label: 'Vào vai nhóm vận hành', hint: 'Duyệt người làm, xác minh quán và điều phối ca.', panel: 'surface-dark bg-brand-deep text-white', button: '[&_button]:!bg-accent [&_button]:!text-ink' },
];

export function LoginForm() {
  return (
    // Từ lg ba cột dùng chung ba hàng (`subgrid`): cảnh và nút thẳng hàng dù tiêu đề dài ngắn khác nhau.
    <LoginMotion className="grid flex-1 lg:grid-cols-3 lg:grid-rows-[auto_minmax(11rem,1fr)_auto]">
      {ROLES.map((r) => (
        <section key={r.who} className={`grid gap-6 overflow-hidden px-4 py-8 lg:row-span-3 lg:grid-rows-subgrid lg:gap-4 lg:px-8 lg:py-8 ${r.panel}`}>
          {/* Chữ nằm trên lớp cảnh: đồ rơi xuống đi sau tiêu đề. */}
          <div className="relative z-10">
            <h2 className="font-display text-[2.5rem] font-extrabold leading-[1.15] lg:text-[min(3.4vw,5rem)]">{r.title}</h2>
            <p className="mt-2 text-lg lg:mt-4 lg:text-xl">{r.hint}</p>
          </div>
          {/* Neo mép trái của ô. Từ lg hình chỉ lấp phần còn trống của cột (h-0 + min-h-full), không đẩy nút xuống dưới màn hình. */}
          <IsoScene role={r.who} bleed className="iso-scene -ml-4 h-56 w-[calc(100%_+_2rem)] lg:-ml-8 lg:h-0 lg:min-h-full lg:w-[calc(100%_+_4rem)]" />
          <ActionForm action={demoLogin} className={`space-y-4 [&_button]:px-4 ${r.button}`}>
            <input type="hidden" name="who" value={r.who} />
            <SubmitButton>{r.label}</SubmitButton>
          </ActionForm>
        </section>
      ))}
    </LoginMotion>
  );
}
