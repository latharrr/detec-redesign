import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POLICIES } from "@/lib/policies";
import { STORE } from "@/lib/store";

export const dynamicParams = false;
export const generateStaticParams = () => POLICIES.map((p) => ({ slug: p.slug }));

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return POLICIES.find((p) => p.slug === slug);
};

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  return { title: (await find(params))?.title };
}

export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  const policy = await find(params);
  if (!policy) notFound();
  return (
    <div className="wrap doc">
      <nav aria-label="Policies">
        {POLICIES.map((p) => (
          <Link key={p.slug} href={`/policies/${p.slug}`} aria-current={p === policy ? "page" : undefined}>
            {p.short}
          </Link>
        ))}
      </nav>
      <article>
        <h1>{policy.title}</h1>
        {policy.sections.map(([heading, body]) => (
          <section key={heading}>
            {heading && <h2>{heading}</h2>}
            {body.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </section>
        ))}
        <p className="doc-end">
          Questions? Email <a href={`mailto:${STORE.salesEmail}`}>{STORE.salesEmail}</a> or <Link href="/contact">contact the store</Link>.
        </p>
      </article>
    </div>
  );
}
