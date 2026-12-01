import Link from "next/link";
import { Layout } from "@/components/Layout/Layout";
import { T } from "@/lib/v4/i18n";

export default function NotFound() {
  return (
    <Layout>
      <div className="v4-page pad" style={{ paddingBottom: 96 }}>
        <div className="label">404</div>
        <h1>
          <T
            en={
              <>
                Page <span className="soft">not</span>{" "}
                <span className="hot">found.</span>
              </>
            }
            id={
              <>
                Halaman <span className="soft">tidak</span>{" "}
                <span className="hot">ada.</span>
              </>
            }
          />
        </h1>
        <p className="lede">
          <T
            en="Sorry, the page you are looking for could not be found."
            id="Maaf, halaman yang Anda cari tidak ditemukan."
          />
        </p>
        <div className="contact-ctas">
          <Link className="btn btn-hot" href="/">
            <T en="Go back home" id="Kembali ke beranda" />
          </Link>
          <Link className="btn btn-line" href="/blog">
            Blog
          </Link>
        </div>
      </div>
    </Layout>
  );
}
