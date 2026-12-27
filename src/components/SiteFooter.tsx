import { Lock } from 'lucide-react';
import { LogoMark } from './LogoMark';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="footer-brand">
          <LogoMark size={36} />
          <div>
            <p className="footer-title">开口说 · Say It</p>
            <p className="footer-tagline">从四级到复试，再到机器人专业英语。</p>
          </div>
        </div>
        <p className="footer-privacy">
          <Lock size={15} strokeWidth={2.2} aria-hidden="true" />
          你的声音只属于你。录音不上传，进度只保存在这台设备。
        </p>
      </div>
    </footer>
  );
}
