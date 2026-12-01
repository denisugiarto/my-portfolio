import { T } from "@/lib/v4/i18n";

export default function SkipLink({ target = "isi" }: { target?: string }) {
  return (
    <a className="skip" href={`#${target}`}>
      <T en="Skip to content" id="Lewati ke isi" />
    </a>
  );
}
