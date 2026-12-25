import { FacebookLogo, InstagramLogo, YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { DEPARTMENTS } from "@/lib/departments";
import { POLICIES } from "@/lib/policies";
import { PAYMENTS, STORE } from "@/lib/store";
import { Logo } from "./Logo";
import { Newsletter } from "./Newsletter";

const SOCIAL = [
  { name: "Instagram", href: STORE.instagram, Icon: InstagramLogo },
  { name: "Facebook", href: STORE.facebook, Icon: FacebookLogo },
  { name: "YouTube", href: STORE.youtube, Icon: YoutubeLogo },
];

export const Footer = () => (
  <footer className="footer">
    <div className="wrap footer-grid">
      <div>
        <Logo />
        <address>
          {STORE.address.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </address>
        <p className="muted">{STORE.hours}</p>
        <Newsletter />
      </div>
      <div>
        <h2>Shop</h2>
        {DEPARTMENTS.map((d) => (
          <Link key={d.id} href={`/shop?dept=${d.id}`}>
            {d.name}
          </Link>
        ))}
        <Link href="/shop?grade=Open+Box">Open Box</Link>
        <Link href="/sell">Sell Your Gear</Link>
      </div>
      <div>
        <h2>Policies</h2>
        {POLICIES.map((p) => (
          <Link key={p.slug} href={`/policies/${p.slug}`}>
            {p.short}
          </Link>
        ))}
      </div>
      <div>
        <h2>Detec</h2>
        <Link href="/can-we-trust-detec">Can We Trust Detec?</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/account">Log in</Link>
        <Link href="/wishlist">Wishlist</Link>
        <a href={STORE.tel}>{STORE.phone}</a>
        <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
        <p className="social">
          {SOCIAL.map(({ name, href, Icon }) => (
            <a key={name} className="icon-btn" href={href} aria-label={`Detec on ${name}`}>
              <Icon size={22} />
            </a>
          ))}
        </p>
      </div>
    </div>
    <div className="wrap">
      <ul className="pays" aria-label="Payment methods">
        {PAYMENTS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <div className="footer-end">
        <span>
          © {new Date().getFullYear()} {STORE.company} GSTIN {STORE.gstin}
        </span>
        <Link href="/credits">Photo credits</Link>
      </div>
    </div>
  </footer>
);
