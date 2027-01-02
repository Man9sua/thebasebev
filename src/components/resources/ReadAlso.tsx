import { SiteLink } from "@/components/site/SiteLink";
import { readAlsoPosts } from "@/data/read-also";
import styles from "./ReadAlso.module.css";

export function ReadAlso({ line, title = "Read next", flush = false }: { line: string; title?: string; flush?: boolean }) {
  const posts = readAlsoPosts(line);
  if (!posts.length) return null;
  return (
    <section className={flush ? undefined : styles.section} aria-labelledby={`read-also-${line}`}>
      <h2 id={`read-also-${line}`} className={styles.title}>{title}</h2>
      <ul className={styles.list}>
        {posts.map((post) => (
          <li key={post.path}>
            <SiteLink href={post.path}>
              <span className={styles.name}>{post.title}</span>
              {post.excerpt && <span className={styles.excerpt}>{post.excerpt}</span>}
            </SiteLink>
          </li>
        ))}
      </ul>
      <p className={styles.all}><SiteLink href="/resources/blog">All articles</SiteLink></p>
    </section>
  );
}
